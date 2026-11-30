import { randomUUID } from 'node:crypto';
import { escapeHtml } from './security.mjs';
import { redis } from './message-wall.mjs';
import { CHANGE_PHOTO_SCRIPT, photoIdPattern, photoSource } from './gallery-store.mjs';

const parse = (raw) => { try { return typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { return null; } };
const key = (config, id) => `${config.prefix}:gallery:${id}`;
const galleryKeyboard = { inline_keyboard: [[{ text: 'Kelola foto', callback_data: 'gallery:list:start' }]] };

export function photoKeyboard(record) {
  const rows = [
    [1, 2, 3].map((slot) => ({ text: `Frame ${slot}`, callback_data: `gallery:slot${slot}:${record.id}` })),
    [{ text: 'Lepas dari beranda', callback_data: `gallery:unhome:${record.id}` }],
    [{ text: '🗑 Hapus foto', callback_data: `gallery:delete:${record.id}` }],
    [{ text: 'Daftar foto', callback_data: 'gallery:list:start' }],
  ];
  if (record.status === 'draft') rows.unshift([{ text: 'Terbitkan di galeri', callback_data: `gallery:publish:${record.id}` }]);
  const source = photoSource({ ...record, status: 'published' });
  if (source) rows.push([{ text: 'Lihat foto', url: source.href }]);
  return { inline_keyboard: rows };
}

async function telegram(config, method, payload, fetchImpl) {
  const response = await fetchImpl(`https://api.telegram.org/bot${config.botToken}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(5000),
  });
  if (!response.ok || !(await response.json()).ok) throw new Error('Telegram unavailable');
}

async function readPhoto(config, id, fetchImpl) {
  if (!photoIdPattern.test(id)) return null;
  const photo = parse(await redis(config, ['GET', key(config, id)], fetchImpl));
  return photo?.id === id && ['published', 'draft'].includes(photo.status) ? photo : null;
}

async function detail(config, photo, fetchImpl) {
  const slots = await redis(config, ['HMGET', key(config, 'home'), '1', '2', '3'], fetchImpl);
  const frames = slots.flatMap((id, index) => id === photo.id ? [index + 1] : []);
  return `<b>${escapeHtml(photo.title || 'Foto BHARASENA')}</b>\n${escapeHtml(photo.day || '')} · ${photo.status === 'published' ? 'Tampil di galeri' : 'Draft'}\n\n${escapeHtml(photo.description || photo.alt || '')}\n\n` +
    (photo.credit ? `Kredit: ${escapeHtml(photo.credit)}\n` : '') +
    `Beranda: ${frames.length ? `frame ${frames.join(', ')}` : 'belum dipasang'}\n\nPilih Frame 1, 2, atau 3 untuk memasang foto di beranda. Pilihan ini juga menerbitkan foto draft.`;
}

export async function sendPhotoList(config, chatId, fetchImpl, state = null) {
  let ids = state?.ids;
  if (!ids) {
    const [published, draft] = await Promise.all(['published', 'draft'].map((status) =>
      redis(config, ['ZREVRANGE', key(config, status), 0, -1], fetchImpl)));
    ids = [...new Set([...published, ...draft])].filter((id) => photoIdPattern.test(id));
  }
  const pageIds = ids.slice(0, 5);
  const photos = (pageIds.length ? await redis(config, ['MGET', ...pageIds.map((id) => key(config, id))], fetchImpl) : [])
    .map(parse).filter((photo) => photo && photoIdPattern.test(photo.id) && ['published', 'draft'].includes(photo.status));
  const slots = await redis(config, ['HMGET', key(config, 'home'), '1', '2', '3'], fetchImpl);
  let text = '<b>Foto BHARASENA</b>\n\n';
  const rows = [];
  photos.forEach((photo, index) => {
    const frames = slots.flatMap((id, slot) => id === photo.id ? [slot + 1] : []);
    text += `<b>${index + 1}. ${escapeHtml(photo.title || 'Foto BHARASENA')}</b>\n${escapeHtml(photo.day || '')} · ${photo.status === 'published' ? 'Terbit' : 'Draft'}${frames.length ? ` · Frame ${frames.join(', ')}` : ''}\n\n`;
    rows.push([{ text: `Buka foto ${index + 1}`, callback_data: `gallery:view:${photo.id}` }]);
  });
  if (!photos.length) text += 'Belum ada foto pada halaman ini. Kirim foto ke bot untuk menambahkan.';
  if (ids.length > 5) {
    const token = randomUUID();
    await redis(config, ['SET', key(config, `page:${token}`), JSON.stringify({ ids: ids.slice(5) }), 'EX', 3600], fetchImpl);
    rows.push([{ text: 'Berikutnya', callback_data: `gallery:page:${token}` }]);
  }
  rows.push([{ text: 'Muat ulang daftar', callback_data: 'gallery:list:start' }]);
  await telegram(config, 'sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', reply_markup: { inline_keyboard: rows } }, fetchImpl);
}

// Authorization is enforced by gallery-admin before entering this handler.
export async function managePhoto(config, callback, fetchImpl) {
  const match = /^gallery:(list|page|view|back|delete|remove|publish|unhome|slot[123]):([a-zA-Z0-9-]+)$/u.exec(String(callback.data || ''));
  if (!match) return false;
  const [, action, id] = match;
  const chatId = callback.message?.chat?.id;
  const edit = (text, reply_markup = galleryKeyboard) => telegram(config, 'editMessageText', {
    chat_id: chatId, message_id: callback.message?.message_id, text, parse_mode: 'HTML', reply_markup,
  }, fetchImpl);
  if (action === 'list') { await sendPhotoList(config, chatId, fetchImpl); return true; }
  if (action === 'page') {
    const state = photoIdPattern.test(id) ? parse(await redis(config, ['GET', key(config, `page:${id}`)], fetchImpl)) : null;
    if (state?.ids) await sendPhotoList(config, chatId, fetchImpl, state);
    else await edit('Halaman sudah kedaluwarsa. Ketik /photos untuk membuka daftar lagi.');
    return true;
  }
  const photo = await readPhoto(config, id, fetchImpl);
  if (!photo) { await edit('Foto sudah dihapus atau tidak ditemukan.'); return true; }
  if (action === 'back') {
    await edit(await detail(config, photo, fetchImpl), photoKeyboard(photo));
  } else if (action === 'view') {
    await telegram(config, 'sendMessage', { chat_id: chatId, text: await detail(config, photo, fetchImpl), parse_mode: 'HTML', reply_markup: photoKeyboard(photo) }, fetchImpl);
  } else if (action === 'delete') {
    await edit(`<b>Hapus foto ini dari web?</b>\n\n${escapeHtml(photo.title || photo.alt || 'Foto BHARASENA')}\n\nFoto dihapus dari galeri dan seluruh frame beranda yang memakainya.`, {
      inline_keyboard: [[{ text: 'Ya, hapus dari web', callback_data: `gallery:remove:${id}` }, { text: 'Batal', callback_data: `gallery:back:${id}` }]],
    });
  } else {
    const slot = action.startsWith('slot') ? action.at(-1) : '';
    const operation = slot ? 'home' : action;
    const result = await redis(config, ['EVAL', CHANGE_PHOTO_SCRIPT, 4,
      key(config, id), key(config, 'published'), key(config, 'draft'), key(config, 'home'),
      id, operation, slot, Date.parse(photo.created_at) || Date.now(),
    ], fetchImpl);
    if (Number(result) !== 1) await edit('Foto sudah dihapus atau tidak ditemukan.');
    else if (action === 'remove') await edit('Foto sudah dihapus dari galeri dan beranda. Tampilan web diperbarui otomatis dalam sekitar satu menit.');
    else {
      const next = { ...photo, status: operation === 'unhome' ? photo.status : 'published' };
      const note = slot ? `Foto dipasang di Frame ${slot} beranda.` : operation === 'unhome' ? 'Foto dilepas dari beranda. Foto tetap ada di galeri jika sudah terbit.' : 'Foto sudah terbit di galeri.';
      await edit(`${note}\n\n${await detail(config, next, fetchImpl)}`, photoKeyboard(next));
    }
  }
  return true;
}
