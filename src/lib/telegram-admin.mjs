import { randomUUID } from 'node:crypto';
import { escapeHtml } from './security.mjs';
import { messageWallConfig, redis } from './message-wall.mjs';
import { handleGalleryUpdate } from './gallery-admin.mjs';

const MAX_BODY_BYTES = 32_768;
const PAGE_SIZE = 5;
const VALID_ID = /^[a-zA-Z0-9_-]{16,80}$/u;
const DELETE_MESSAGE_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
redis.call('ZREM', KEYS[2], ARGV[1])
redis.call('ZREM', KEYS[3], ARGV[1])
if not raw then return 0 end
redis.call('DEL', KEYS[1])
return 1
`;
const MODERATE_MESSAGE_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return 0 end
local current = cjson.decode(raw)
if current.status ~= 'pending' then return 2 end
redis.call('SET', KEYS[1], ARGV[1])
redis.call('ZREM', KEYS[2], ARGV[2])
if ARGV[3] == 'approved' then redis.call('ZADD', KEYS[3], ARGV[4], ARGV[2]) end
return 1
`;

function json(status, payload) {
  return Response.json(payload, { status, headers: { 'Cache-Control': 'no-store' } });
}

async function readJson(request) {
  if (Number(request.headers.get('content-length') || 0) > MAX_BODY_BYTES) throw new Error('Payload too large');
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) throw new Error('Payload too large');
  return JSON.parse(text);
}

async function telegram(config, method, payload, fetchImpl) {
  const response = await fetchImpl(`https://api.telegram.org/bot${config.botToken}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(5000), body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error('Telegram unavailable');
  const result = await response.json();
  if (!result.ok) throw new Error('Telegram unavailable');
  return result.result;
}
async function audit(config, action, subject, fetchImpl) {
  const entry = JSON.stringify({ action, subject: String(subject || ''), at: new Date().toISOString() });
  await redis(config, ['LPUSH', `${config.prefix}:admin:audit`, entry], fetchImpl).catch(() => {});
  await redis(config, ['LTRIM', `${config.prefix}:admin:audit`, 0, 99], fetchImpl).catch(() => {});
}
async function sendAuditLog(config, chatId, fetchImpl) {
  const entries = await redis(config, ['LRANGE', `${config.prefix}:admin:audit`, 0, 19], fetchImpl);
  const text = entries.length ? entries.map((entry) => {
    const item = parseStored(entry);
    return `${escapeHtml(item?.at || '')} · <b>${escapeHtml(item?.action || 'aktivitas')}</b> · ${escapeHtml(item?.subject || '')}`;
  }).join('\n') : 'Belum ada aktivitas admin.';
  await telegram(config, 'sendMessage', { chat_id: chatId, text: `<b>Aktivitas admin</b>\n\n${text}`.slice(0, 4000), parse_mode: 'HTML' }, fetchImpl);
}
async function sendHealth(config, chatId, fetchImpl) {
  const checks = [];
  try { checks.push(`Redis: ${await redis(config, ['PING'], fetchImpl) === 'PONG' ? 'OK' : 'Gagal'}`); } catch { checks.push('Redis: Gagal'); }
  if (config.blobToken) {
    try {
      // Same read-only list endpoint used by @vercel/blob.list({ limit: 1 }).
      const response = await fetchImpl('https://vercel.com/api/blob?limit=1', {
        method: 'GET', headers: { Authorization: `Bearer ${config.blobToken}`, 'x-api-version': '13' },
        redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(7000),
      });
      if ([401, 403].includes(response.status)) checks.push(`Blob: Akses ditolak (${response.status}); periksa token dan koneksi store.`);
      else if (response.status === 429) checks.push('Blob: Batas permintaan tercapai (429). Coba lagi sebentar.');
      else if (!response.ok) checks.push(`Blob: Gagal (${response.status})`);
      else {
        const result = await response.json();
        checks.push(Array.isArray(result?.blobs) ? 'Blob: OK' : 'Blob: Respons tidak valid.');
      }
    } catch { checks.push('Blob: Tidak dapat dihubungi (timeout/error).'); }
  } else checks.push('Blob: Token belum diatur');
  try { await telegram(config, 'getMe', {}, fetchImpl); checks.push('Telegram: OK'); } catch { checks.push('Telegram: Gagal'); }
  await telegram(config, 'sendMessage', { chat_id: chatId, text: `<b>Health BHARASENA</b>\n\n${checks.join('\n')}` , parse_mode: 'HTML' }, fetchImpl);
}
async function sendBackup(config, chatId, fetchImpl) {
  const ids = await redis(config, ['SCAN', '0', 'MATCH', `${config.prefix}:gallery:*`, 'COUNT', 200], fetchImpl).then((result) => result[1].filter((key) => /:gallery:[0-9a-f-]{36}$/u.test(key))).catch(() => []);
  const values = ids.length ? await redis(config, ['MGET', ...ids], fetchImpl).catch(() => []) : [];
  const payload = JSON.stringify({ exportedAt: new Date().toISOString(), gallery: values.map(parseStored).filter(Boolean) }, null, 2);
  await telegram(config, 'sendMessage', { chat_id: chatId, text: `<pre>${escapeHtml(payload.slice(0, 3800))}</pre>`, parse_mode: 'HTML' }, fetchImpl);
}

function isAdmin(config, userId, chatId) {
  return config.adminIds.has(String(userId || '')) && (!config.adminChatId || String(config.adminChatId) === String(chatId || ''));
}

function parseStored(raw) {
  try { return typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { return null; }
}

function keyboard(id, status = 'pending') {
  if (status !== 'pending') return { inline_keyboard: [[{ text: '🗑 Hapus pesan', callback_data: `wall:delete:${id}` }]] };
  return { inline_keyboard: [[
    { text: '✅ Setujui', callback_data: `wall:approve:${id}` },
    { text: '❌ Tolak', callback_data: `wall:reject:${id}` },
  ], [{ text: '🗑 Hapus pesan', callback_data: `wall:delete:${id}` }]] };
}

function messageText(message, status = 'pending') {
  const label = status === 'approved' ? 'Disetujui dan ditampilkan di web.' : status === 'rejected' ? 'Ditolak dan tidak ditampilkan.' : 'Menunggu persetujuan admin.';
  return `<b>Dinding Pesan BHARASENA</b>\n\n<b>${escapeHtml(message.nickname || 'Tamu BHARASENA')}</b>\n${escapeHtml(message.body)}\n\n<i>${label}</i>`;
}

function menuText() {
  return `<b>🎛 PANEL ADMIN BHARASENA</b>\n\n` +
    `<b>💬 Dinding pesan</b>\n` +
    `Pesan baru akan masuk ke grup ini. Tekan <b>✅ Setujui</b> atau <b>❌ Tolak</b>.\n\n` +
    `<b>🖼 Galeri foto</b>\n` +
    `1. Kirim foto ke grup.\n` +
    `2. Pilih Day 1, Day 2, atau Day 3.\n` +
    `3. Isi judul, keterangan, dan kredit foto.\n` +
    `4. Tekan <b>Terbitkan</b> atau <b>Simpan draft</b>.\n` +
    `5. Pilih <b>Frame 1, 2, atau 3</b> untuk memasang foto di beranda.\n` +
    `Gunakan /photos untuk memilih foto lama, melepas foto beranda, atau menghapus foto dari web.\n\n` +
    `<b>📋 Perintah</b>\n` +
    `/menu — tampilkan menu ini\n` +
    `/messages — lihat semua pesan (termasuk yang ditolak)\n` +
    `/approved — lihat pesan yang tampil di web\n` +
    `/pending — lihat pesan yang menunggu\n` +
    `/stats — lihat jumlah pesan\n\n` +
    `/photos — kelola foto galeri dan beranda\n` +
    `/trash — pulihkan foto yang dihapus\n` +
    `/search kata — cari foto berdasarkan judul/hari/kredit\n` +
    `/health — cek Redis, Blob, dan bot\n` +
    `/log — lihat aktivitas admin terbaru\n` +
    `/backup — kirim backup metadata\n\n` +
    `Untuk menghapus: buka pesan, tekan <b>Hapus pesan</b>, lalu konfirmasi. Pesan akan hilang dari web setelah pembaruan otomatis, biasanya maksimal satu menit.\n\n` +
    `<b>🌐 Galeri publik</b>\nhttps://www.bharasena.com/galeri`;
}

async function getMessage(config, id, fetchImpl) {
  const message = parseStored(await redis(config, ['GET', `${config.prefix}:message:${id}`], fetchImpl));
  return message && message.id === id && ['pending', 'approved', 'rejected'].includes(message.status) ? message : null;
}

async function sendList(config, chatId, kind, state, fetchImpl) {
  let keys = [];
  let nextState = null;
  if (kind === 'all') {
    let { cursor = '0', remaining = [] } = state;
    keys = [...remaining];
    // SCAN also finds old rejected messages, which have no sorted-set index.
    // Bound work per webhook, and retain overflow because COUNT is only a hint.
    for (let attempt = 0; keys.length < PAGE_SIZE && attempt < 3; attempt++) {
      if (attempt === 0 && keys.length && cursor === '0') break;
      const result = await redis(config, ['SCAN', cursor, 'MATCH', `${config.prefix}:message:*`, 'COUNT', 30], fetchImpl);
      cursor = String(result[0]);
      keys.push(...result[1]);
      if (cursor === '0') break;
    }
    if (keys.length > PAGE_SIZE || cursor !== '0') nextState = { kind, cursor, remaining: keys.slice(PAGE_SIZE) };
    keys = keys.slice(0, PAGE_SIZE);
  } else {
    // Snapshot IDs so deleting a message on one page cannot skip an item on
    // the next page as it would with shifting sorted-set offsets.
    const remaining = state.remaining || (await redis(config, ['ZREVRANGE', `${config.prefix}:${kind}`, 0, -1], fetchImpl))
      .map((id) => `${config.prefix}:message:${id}`);
    keys = remaining.slice(0, PAGE_SIZE);
    if (remaining.length > PAGE_SIZE) nextState = { kind, remaining: remaining.slice(PAGE_SIZE) };
  }
  const values = keys.length ? await redis(config, ['MGET', ...keys], fetchImpl) : [];
  const messages = values.map(parseStored).filter((item) => item && VALID_ID.test(item.id) && typeof item.body === 'string' &&
    ['pending', 'approved', 'rejected'].includes(item.status) && (kind === 'all' || item.status === kind));
  const labels = { pending: 'Menunggu', approved: 'Tampil di web', rejected: 'Ditolak' };
  const titles = { all: 'Semua pesan', approved: 'Pesan yang tampil di web', pending: 'Pesan yang menunggu' };
  let text = `<b>${titles[kind]}</b>\n\n`;
  const rows = [];
  messages.forEach((message, index) => {
    text += `<b>${index + 1}. ${escapeHtml(message.nickname || 'Tamu BHARASENA')}</b> · ${labels[message.status]}\n${escapeHtml(message.body)}\n\n`;
    rows.push([{ text: `Buka pesan ${index + 1}`, callback_data: `wall:open:${message.id}` }]);
  });
  if (!messages.length) text += nextState ? 'Tidak ada pesan di bagian arsip ini. Lanjutkan ke halaman berikutnya.' : 'Tidak ada pesan lagi.';
  if (nextState) {
    const token = randomUUID();
    await redis(config, ['SET', `${config.prefix}:admin-page:${token}`, JSON.stringify(nextState), 'EX', 3600], fetchImpl);
    rows.push([{ text: 'Berikutnya', callback_data: `wall:page:${token}` }]);
  }
  rows.push([{ text: 'Semua pesan', callback_data: 'wall:list:all' }, { text: 'Tampil di web', callback_data: 'wall:list:approved' }]);
  await telegram(config, 'sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', reply_markup: { inline_keyboard: rows } }, fetchImpl);
}

async function moderate(config, id, status, fetchImpl) {
  if (!/^[a-zA-Z0-9_-]{16,80}$/u.test(id) || !['approved', 'rejected'].includes(status)) return { ok: false };
  const raw = await redis(config, ['GET', `${config.prefix}:message:${id}`], fetchImpl);
  const current = parseStored(raw);
  if (!current || current.status !== 'pending') return { ok: false };
  const next = { ...current, status };
  const result = await redis(config, ['EVAL', MODERATE_MESSAGE_SCRIPT, 3,
    `${config.prefix}:message:${id}`, `${config.prefix}:pending`, `${config.prefix}:approved`, JSON.stringify(next), id, status, Date.parse(current.created_at) || Date.now(),
  ], fetchImpl);
  return { ok: Number(result) === 1, message: next };
}

export function createTelegramAdminHandler({ env = process.env, fetchImpl = globalThis.fetch, logError = console.error } = {}) {
  return async function handleTelegramAdmin(request) {
    const config = messageWallConfig(env);
    if (request.method !== 'POST') return json(405, { error: 'Metode tidak didukung.' });
    if (!config.adminReady || request.headers.get('x-telegram-bot-api-secret-token') !== config.webhookSecret) return json(403, { error: 'Webhook tidak sah.' });
    let update;
    try { update = await readJson(request); } catch { return json(400, { error: 'Update tidak valid.' }); }

    if (await handleGalleryUpdate({ config, update, fetchImpl, logError })) return json(200, { ok: true });

    const callback = update?.callback_query;
    if (callback) {
      const chatId = callback.message?.chat?.id;
      if (!isAdmin(config, callback.from?.id, chatId)) return json(200, { ok: true });
      const match = /^wall:(approve|reject|open|view|delete|remove|list|page):([a-zA-Z0-9_-]{1,80})$/u.exec(String(callback.data || ''));
      if (!match) return json(200, { ok: true });
      await telegram(config, 'answerCallbackQuery', { callback_query_id: callback.id, text: 'Memproses...' }, fetchImpl).catch(() => {});
      try {
        const [, action, id] = match;
        const edit = (text, reply_markup = { inline_keyboard: [] }) => telegram(config, 'editMessageText', {
          chat_id: chatId, message_id: callback.message?.message_id, text, parse_mode: 'HTML', reply_markup,
        }, fetchImpl);
        if (action === 'list') {
          if (['all', 'approved', 'pending'].includes(id)) await sendList(config, chatId, id, {}, fetchImpl);
        } else if (action === 'page' && VALID_ID.test(id)) {
          const state = parseStored(await redis(config, ['GET', `${config.prefix}:admin-page:${id}`], fetchImpl));
          if (state && ['all', 'approved', 'pending'].includes(state.kind)) await sendList(config, chatId, state.kind, state, fetchImpl);
          else await telegram(config, 'sendMessage', { chat_id: chatId, text: 'Halaman sudah kedaluwarsa. Ketik /messages untuk membuka daftar lagi.' }, fetchImpl);
        } else if (VALID_ID.test(id)) {
          if (action === 'remove') {
            const result = await redis(config, ['EVAL', DELETE_MESSAGE_SCRIPT, 3,
              `${config.prefix}:message:${id}`, `${config.prefix}:pending`, `${config.prefix}:approved`, id,
            ], fetchImpl);
            await audit(config, 'message.delete', id, fetchImpl);
            await edit(Number(result) === 1 ? 'Pesan sudah dihapus. Pesan ini tidak lagi masuk daftar publik web.' : 'Pesan ini sudah dihapus sebelumnya.');
          } else if (action === 'open' || action === 'view' || action === 'delete') {
            const message = await getMessage(config, id, fetchImpl);
            if (!message) await edit('Pesan ini sudah dihapus atau tidak ditemukan.');
            else if (action === 'open') await telegram(config, 'sendMessage', {
              chat_id: chatId, text: messageText(message, message.status), parse_mode: 'HTML', reply_markup: keyboard(id, message.status),
            }, fetchImpl);
            else if (action === 'delete') await edit(`${messageText(message, message.status)}\n\n<b>Hapus pesan ini?</b>\nPesan akan dihapus dari arsip dan web.`, {
              inline_keyboard: [[{ text: 'Ya, hapus', callback_data: `wall:remove:${id}` }, { text: 'Batal', callback_data: `wall:view:${id}` }]],
            });
            else await edit(messageText(message, message.status), keyboard(id, message.status));
          } else {
            const status = action === 'approve' ? 'approved' : 'rejected';
            const result = await moderate(config, id, status, fetchImpl);
            if (result.ok) { await audit(config, `message.${status}`, id, fetchImpl); await edit(messageText(result.message, status), keyboard(id, status)); }
            else {
              const current = await getMessage(config, id, fetchImpl);
              await edit(current ? messageText(current, current.status) : 'Pesan ini sudah dihapus atau tidak ditemukan.', current ? keyboard(id, current.status) : { inline_keyboard: [] });
            }
          }
        }
      } catch {
        logError({ event: 'telegram_admin_moderation_failed' });
        await telegram(config, 'sendMessage', { chat_id: chatId, text: 'Permintaan belum berhasil diproses. Coba lagi atau ketik /messages.' }, fetchImpl).catch(() => {});
      }
      return json(200, { ok: true });
    }

    const incoming = update?.message;
    const chatId = incoming?.chat?.id;
    if (!isAdmin(config, incoming?.from?.id, chatId)) return json(200, { ok: true });
    const command = /^\/(menu|messages|approved|pending|stats|health|log|backup)(?:@[^\s]+)?(?:\s|$)/iu.exec(String(incoming?.text || ''));
    if (!command) return json(200, { ok: true });
    try {
      if (command[1].toLowerCase() === 'menu') {
        await telegram(config, 'sendMessage', {
          chat_id: chatId, text: menuText(), parse_mode: 'HTML', disable_web_page_preview: true,
          reply_markup: { inline_keyboard: [
            [{ text: 'Semua pesan', callback_data: 'wall:list:all' }, { text: 'Tampil di web', callback_data: 'wall:list:approved' }],
            [{ text: 'Menunggu persetujuan', callback_data: 'wall:list:pending' }],
            [{ text: 'Kelola foto & beranda', callback_data: 'gallery:list:start' }],
          ] },
        }, fetchImpl);
      } else if (command[1].toLowerCase() === 'stats') {
        const [pending, approved] = await Promise.all([redis(config, ['ZCARD', `${config.prefix}:pending`], fetchImpl), redis(config, ['ZCARD', `${config.prefix}:approved`], fetchImpl)]);
        await telegram(config, 'sendMessage', { chat_id: chatId, text: `<b>BHARASENA Admin</b>\nPending: ${pending}\nTampil: ${approved}`, parse_mode: 'HTML' }, fetchImpl);
      } else if (command[1].toLowerCase() === 'health') {
        await sendHealth(config, chatId, fetchImpl);
      } else if (command[1].toLowerCase() === 'log') {
        await sendAuditLog(config, chatId, fetchImpl);
      } else if (command[1].toLowerCase() === 'backup') {
        await sendBackup(config, chatId, fetchImpl);
      } else {
        const kind = command[1].toLowerCase() === 'messages' ? 'all' : command[1].toLowerCase();
        await sendList(config, chatId, kind, {}, fetchImpl);
      }
    } catch {
      logError({ event: 'telegram_admin_command_failed' });
      await telegram(config, 'sendMessage', { chat_id: chatId, text: 'Daftar belum dapat dimuat. Coba lagi sebentar.' }, fetchImpl).catch(() => {});
    }
    return json(200, { ok: true });
  };
}
