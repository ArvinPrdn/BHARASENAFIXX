import { describe, expect, it, vi } from 'vitest';
import { createTelegramAdminHandler } from '../../src/lib/telegram-admin.mjs';

const prefix = 'bharasena:wall:v1';
const env = {
  NODE_ENV: 'production', PUBLIC_ORIGIN: 'https://bharasena.example',
  UPSTASH_REDIS_REST_URL: 'https://redis.example', UPSTASH_REDIS_REST_TOKEN: 'fake-redis-secret',
  TELEGRAM_BOT_TOKEN: '12345:fake-not-a-real-token', TELEGRAM_CHAT_ID: '-12345678',
  TELEGRAM_ADMIN_IDS: '7666256021', TELEGRAM_WEBHOOK_SECRET: 'test-webhook-secret',
};
const messages = Array.from({ length: 18 }, (_, i) => ({
  id: `message-${String(i).padStart(16, '0')}`, nickname: `Tamu ${i}`, body: `Pesan untuk angkatan ${i}`,
  status: ['approved', 'pending', 'rejected'][i % 3]!, created_at: '2026-11-29T00:00:00.000Z',
}));

function harness() {
  const storage = new Map(messages.map((message) => [`${prefix}:message:${message.id}`, JSON.stringify(message)]));
  const commands: unknown[][] = [];
  const outgoing: { method: string; payload: Record<string, unknown> }[] = [];
  const fetchImpl = vi.fn(async (url: string | URL | Request, options?: RequestInit) => {
    const body = JSON.parse(String(options?.body));
    if (String(url).startsWith('https://api.telegram.org/')) {
      outgoing.push({ method: String(url).split('/').at(-1)!, payload: body });
      return Response.json({ ok: true, result: true });
    }
    commands.push(body);
    let result: unknown;
    switch (body[0]) {
      case 'GET': result = storage.get(body[1]) ?? null; break;
      case 'SCAN': result = ['0', messages.map((item) => `${prefix}:message:${item.id}`)]; break;
      case 'MGET': result = body.slice(1).map((key: string) => storage.get(key) ?? null); break;
      case 'SET': storage.set(body[1], body[2]); result = 'OK'; break;
      case 'ZREVRANGE': {
        const status = body[1].split(':').at(-1);
        result = messages.filter((item) => item.status === status && storage.has(`${prefix}:message:${item.id}`))
          .map((item) => item.id).slice(body[2], body[3] === -1 ? undefined : body[3] + 1);
        break;
      }
      case 'EVAL': result = 1; break;
      default: throw new Error(`Unexpected Redis command: ${body[0]}`);
    }
    return Response.json({ result });
  });
  const logError = vi.fn();
  const handle = createTelegramAdminHandler({ env, fetchImpl, logError });
  const post = async (update: unknown) => handle(new Request('https://bharasena.example/api/telegram', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Telegram-Bot-Api-Secret-Token': env.TELEGRAM_WEBHOOK_SECRET },
    body: JSON.stringify(update),
  }));
  const command = (text: string) => post({ message: { chat: { id: -12345678 }, from: { id: 7666256021 }, text } });
  const click = (data: string, userId = 7666256021, chatId = -12345678) => post({ callback_query: {
    id: 'callback-1', from: { id: userId }, data, message: { chat: { id: chatId }, message_id: 44 },
  } });
  return { storage, commands, outgoing, logError, command, click };
}

function buttons(payload: Record<string, unknown>) {
  return (payload.reply_markup as { inline_keyboard: { text: string; callback_data: string }[][] }).inline_keyboard.flat();
}

describe('Telegram message archive', () => {
  it('includes legacy approved, pending, and rejected messages and paginates every SCAN result', async () => {
    const h = harness();
    await h.command('/messages@PesanBharasenaBot');
    const listed: string[] = [];
    for (let page = 0; page < 4; page++) {
      const payload = h.outgoing.filter((call) => call.method === 'sendMessage').at(-1)!.payload;
      expect(String(payload.text).length).toBeLessThan(4096);
      const controls = buttons(payload);
      listed.push(...controls.filter((button) => button.text.startsWith('Buka pesan')).map((button) => button.callback_data));
      const next = controls.find((button) => button.text === 'Berikutnya');
      if (next) await h.click(next.callback_data);
      else expect(page).toBe(3);
    }
    expect(listed).toEqual(messages.map((message) => `wall:open:${message.id}`));
    expect(h.commands.filter((command) => command[0] === 'SCAN')).toHaveLength(1);
    expect(h.commands.filter((command) => command[0] === 'SET').every((command) => command[3] === 'EX' && command[4] === 3600)).toBe(true);
    expect(h.logError).not.toHaveBeenCalled();
  });

  it('only lists published messages with /approved', async () => {
    const h = harness();
    await h.command('/approved');
    const payload = h.outgoing.at(-1)!.payload;
    expect(payload.text).toContain('Tampil di web');
    expect(buttons(payload).filter((button) => button.text.startsWith('Buka pesan')).map((button) => button.callback_data))
      .toEqual(messages.filter((message) => message.status === 'approved').slice(0, 5).map((message) => `wall:open:${message.id}`));
    expect(h.commands).toContainEqual(['ZREVRANGE', `${prefix}:approved`, 0, -1]);
    h.storage.delete(`${prefix}:message:${messages[0]!.id}`);
    await h.click(buttons(payload).find((button) => button.text === 'Berikutnya')!.callback_data);
    const lastPage = h.outgoing.at(-1)!.payload;
    expect(buttons(lastPage).filter((button) => button.text.startsWith('Buka pesan')).map((button) => button.callback_data))
      .toEqual([`wall:open:${messages[15]!.id}`]);
    expect(buttons(lastPage).some((button) => button.text === 'Berikutnya')).toBe(false);
    expect(h.commands.filter((command) => command[0] === 'ZREVRANGE')).toHaveLength(1);
  });

  it('opens a message separately so the archive pagination remains available', async () => {
    const h = harness();
    await h.click(`wall:open:${messages[0]!.id}`);
    expect(h.outgoing.at(-1)!.method).toBe('sendMessage');
    expect(buttons(h.outgoing.at(-1)!.payload)).toContainEqual({ text: '🗑 Hapus pesan', callback_data: `wall:delete:${messages[0]!.id}` });
    expect(h.commands.some((command) => command[0] === 'EVAL')).toBe(false);
  });

  it('asks for confirmation and allows cancellation without changing storage', async () => {
    const h = harness();
    const id = messages[0]!.id;
    await h.click(`wall:delete:${id}`);
    expect(h.outgoing.at(-1)!.payload.text).toContain('Hapus pesan ini?');
    expect(buttons(h.outgoing.at(-1)!.payload)).toEqual([
      { text: 'Ya, hapus', callback_data: `wall:remove:${id}` }, { text: 'Batal', callback_data: `wall:view:${id}` },
    ]);
    await h.click(`wall:view:${id}`);
    expect(h.outgoing.at(-1)!.payload.text).toContain('Disetujui dan ditampilkan di web.');
    expect(h.commands.some((command) => ['EVAL', 'DEL', 'ZREM', 'SET'].includes(String(command[0])))).toBe(false);
  });

  it('removes the record and both public/pending indexes in one atomic operation', async () => {
    const h = harness();
    const id = messages[0]!.id;
    await h.click(`wall:remove:${id}`);
    const mutation = h.commands.find((command) => command[0] === 'EVAL')!;
    expect(mutation.slice(2)).toEqual([3, `${prefix}:message:${id}`, `${prefix}:pending`, `${prefix}:approved`, id]);
    expect(h.commands.some((command) => ['DEL', 'ZREM', 'SET'].includes(String(command[0])))).toBe(false);
    expect(h.outgoing.at(-1)!.payload.text).toContain('Pesan sudah dihapus');
    expect(buttons(h.outgoing.at(-1)!.payload)).toEqual([]);
  });

  it.each([[123, -12345678], [7666256021, -999]])('blocks non-admins and other chats (%s, %s)', async (userId, chatId) => {
    const h = harness();
    await h.click(`wall:remove:${messages[0]!.id}`, userId, chatId);
    await h.click('wall:list:all', userId, chatId);
    expect(h.commands).toHaveLength(0);
    expect(h.outgoing).toHaveLength(0);
  });

  it('handles expired pagination and already deleted message buttons', async () => {
    const h = harness();
    await h.click('wall:page:expired-page-token');
    expect(h.outgoing.at(-1)!.payload.text).toContain('kedaluwarsa');
    await h.click('wall:view:nonexistent-message-id');
    expect(h.outgoing.at(-1)!.payload.text).toContain('dihapus atau tidak ditemukan');
    expect(buttons(h.outgoing.at(-1)!.payload)).toEqual([]);
  });

  it('does not recreate deleted messages when an old approval button is pressed', async () => {
    const h = harness();
    h.storage.delete(`${prefix}:message:${messages[1]!.id}`);
    await h.click(`wall:approve:${messages[1]!.id}`);
    expect(h.outgoing.at(-1)!.payload.text).toContain('dihapus atau tidak ditemukan');
    expect(h.commands.some((command) => ['EVAL', 'SET', 'ZADD'].includes(String(command[0])))).toBe(false);
    expect(buttons(h.outgoing.at(-1)!.payload)).toEqual([]);
  });

  it('shows the menu buttons for all, published, and pending messages', async () => {
    const h = harness();
    await h.command('/menu');
    const menu = h.outgoing.at(-1)!.payload;
    expect(menu.text).toContain('/messages');
    expect(menu.text).toContain('/approved');
    expect(buttons(menu).map((button) => button.callback_data)).toEqual(['wall:list:all', 'wall:list:approved', 'wall:list:pending', 'gallery:list:start']);
  });

  it('keeps commands available while an admin is uploading a gallery photo', async () => {
    const h = harness();
    h.storage.set(`${prefix}:gallery:session:7666256021`, JSON.stringify({ step: 'title' }));
    await h.command('/messages');
    expect(h.outgoing.at(-1)!.payload.text).toContain('Semua pesan');
    expect(h.storage.get(`${prefix}:gallery:session:7666256021`)).toBe(JSON.stringify({ step: 'title' }));
  });
});
