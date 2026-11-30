import { describe, expect, it, vi } from 'vitest';
import { createTelegramAdminHandler } from '../../src/lib/telegram-admin.mjs';

const prefix = 'bharasena:wall:v1:gallery:';
const env = {
  UPSTASH_REDIS_REST_URL: 'https://redis.example', UPSTASH_REDIS_REST_TOKEN: 'fake-redis-secret',
  TELEGRAM_BOT_TOKEN: '12345:fake-not-a-real-token', TELEGRAM_CHAT_ID: '-12345678',
  TELEGRAM_ADMIN_IDS: '7666256021', TELEGRAM_WEBHOOK_SECRET: 'test-webhook-secret',
  BLOB_READ_WRITE_TOKEN: 'fake-blob-token',
};
const photos = Array.from({ length: 7 }, (_, index) => ({
  id: `${index}b50062e-82d3-4d7e-a912-1f24c16a72ea`, title: `Foto acara ${index}`, alt: 'Foto Bharasena',
  src: 'https://tykneqjpler2jxqc.public.blob.vercel-storage.com/gallery/example.jpg',
  day: 'day-1', status: index % 2 ? 'draft' : 'published', created_at: '2026-11-30T00:00:00Z',
}));

function harness() {
  const storage = new Map(photos.map((photo) => [prefix + photo.id, JSON.stringify(photo)]));
  const commands: unknown[][] = [];
  const outgoing: { method: string; payload: Record<string, unknown> }[] = [];
  const fetchImpl = vi.fn(async (url: string | URL | Request, options?: RequestInit) => {
    if (String(url).startsWith('https://api.telegram.org/file/')) return new Response(Uint8Array.of(255, 216, 255, 217));
    if (String(url).startsWith('https://blob.vercel-storage.com/')) return Response.json({ url: photos[0]!.src, pathname: 'gallery/example.jpg' });
    const body = JSON.parse(String(options?.body));
    if (String(url).startsWith('https://api.telegram.org/')) {
      outgoing.push({ method: String(url).split('/').at(-1)!, payload: body });
      return Response.json({ ok: true, result: String(url).endsWith('/getFile') ? { file_path: 'photos/fixture.jpg' } : true });
    }
    commands.push(body);
    let result: unknown;
    switch (body[0]) {
      case 'GET': result = storage.get(body[1]) ?? null; break;
      case 'MGET': result = body.slice(1).map((key: string) => storage.get(key) ?? null); break;
      case 'SET': storage.set(body[1], body[2]); result = 'OK'; break;
      case 'HMGET': result = [photos[0]!.id, null, null]; break;
      case 'ZREVRANGE': result = photos.filter((photo) => body[1] === prefix + photo.status).map((photo) => photo.id); break;
      case 'EVAL': result = 1; break;
      case 'DEL': storage.delete(body[1]); result = 1; break;
      case 'ZADD': result = 1; break;
      default: throw new Error(`Unexpected Redis call ${body[0]}`);
    }
    return Response.json({ result });
  });
  const logError = vi.fn();
  const handle = createTelegramAdminHandler({ env, fetchImpl, logError });
  const post = (update: unknown) => handle(new Request('https://bharasena.example/api/telegram', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Telegram-Bot-Api-Secret-Token': env.TELEGRAM_WEBHOOK_SECRET }, body: JSON.stringify(update),
  }));
  const command = (text: string) => post({ message: { chat: { id: -12345678 }, from: { id: 7666256021 }, text } });
  const click = (data: string, userId = 7666256021, chatId = -12345678) => post({ callback_query: {
    id: 'callback-1', from: { id: userId }, data, message: { chat: { id: chatId }, message_id: 44 },
  } });
  return { storage, commands, outgoing, logError, command, click };
}

function buttons(payload: Record<string, unknown>) {
  return (payload.reply_markup as { inline_keyboard: { text: string; callback_data?: string }[][] }).inline_keyboard.flat();
}

describe('Telegram photo management', () => {
  it('lists published and draft photos in pages without losing the remainder', async () => {
    const h = harness();
    await h.command('/photos@PesanBharasenaBot');
    const page = h.outgoing.at(-1)!.payload;
    expect(page.text).toContain('Frame 1');
    expect(buttons(page).filter((button) => button.text.startsWith('Buka foto'))).toHaveLength(5);
    await h.click(buttons(page).find((button) => button.text === 'Berikutnya')!.callback_data!);
    const last = h.outgoing.at(-1)!.payload;
    expect(buttons(last).filter((button) => button.text.startsWith('Buka foto'))).toHaveLength(2);
    expect(buttons(last).some((button) => button.text === 'Berikutnya')).toBe(false);
    expect(h.logError).not.toHaveBeenCalled();
  });

  it('opens old photos with frame choices, removal, and a preview link', async () => {
    const h = harness();
    await h.click(`gallery:view:${photos[0]!.id}`);
    const controls = buttons(h.outgoing.at(-1)!.payload);
    expect(controls.map((button) => button.text)).toEqual(['Frame 1', 'Frame 2', 'Frame 3', 'Lepas dari beranda', '🗑 Hapus foto', 'Daftar foto', 'Lihat foto']);
    expect(controls.every((button) => !button.callback_data || Buffer.byteLength(button.callback_data) <= 64)).toBe(true);
    expect(h.outgoing.at(-1)!.payload.text).toContain('Beranda: frame 1');
  });

  it.each([1, 2, 3])('assigns a draft to frame %s and publishes it in one atomic change', async (slot) => {
    const h = harness();
    const id = photos[1]!.id;
    await h.click(`gallery:slot${slot}:${id}`);
    const mutation = h.commands.find((command) => command[0] === 'EVAL')!;
    expect(mutation.slice(2, 11)).toEqual([4, prefix + id, prefix + 'published', prefix + 'draft', prefix + 'home', prefix + 'trash', id, 'home', String(slot)]);
    expect(h.outgoing.at(-1)!.payload.text).toContain(`dipasang di Frame ${slot}`);
    expect(h.storage.get(prefix + 'session:7666256021')).toBeUndefined();
  });

  it('requires confirmation for deletion and cancellation does not mutate data', async () => {
    const h = harness();
    const id = photos[0]!.id;
    await h.click(`gallery:delete:${id}`);
    expect(h.outgoing.at(-1)!.payload.text).toContain('Hapus foto ini dari web?');
    expect(buttons(h.outgoing.at(-1)!.payload).map((button) => button.callback_data))
      .toEqual([`gallery:remove:${id}`, `gallery:back:${id}`]);
    await h.click(`gallery:back:${id}`);
    expect(h.outgoing.at(-1)!.method).toBe('editMessageText');
    expect(buttons(h.outgoing.at(-1)!.payload).some((button) => button.text === 'Ya, hapus dari web')).toBe(false);
    expect(h.commands.some((command) => ['EVAL', 'DEL', 'HDEL', 'ZREM'].includes(String(command[0])))).toBe(false);
    await h.click(`gallery:remove:${id}`);
    expect(h.commands.find((command) => command[0] === 'EVAL')!.slice(2, 11))
      .toEqual([4, prefix + id, prefix + 'published', prefix + 'draft', prefix + 'home', prefix + 'trash', id, 'remove', '']);
    expect(h.outgoing.at(-1)!.payload.text).toContain('dipindahkan ke trash');
  });

  it('can remove a homepage placement without deleting the gallery record', async () => {
    const h = harness();
    await h.click(`gallery:unhome:${photos[0]!.id}`);
    expect(h.commands.find((command) => command[0] === 'EVAL')![9]).toBe('unhome');
    expect(h.outgoing.at(-1)!.payload.text).toContain('Foto tetap ada di galeri');
  });

  it('does not restore deleted records from stale frame or publish buttons', async () => {
    const h = harness();
    const id = photos[0]!.id;
    h.storage.delete(prefix + id);
    await h.click(`gallery:slot1:${id}`);
    await h.click(`gallery:publish:${id}`);
    expect(h.outgoing.at(-1)!.payload.text).toContain('dihapus atau tidak ditemukan');
    expect(h.commands.some((command) => ['EVAL', 'SET', 'ZADD'].includes(String(command[0])))).toBe(false);
  });

  it.each([[111, -12345678], [7666256021, -999]])('blocks unauthorized photo operations (%s, %s)', async (userId, chatId) => {
    const h = harness();
    await h.click(`gallery:remove:${photos[0]!.id}`, userId, chatId);
    await h.click(`gallery:slot1:${photos[0]!.id}`, userId, chatId);
    expect(h.commands).toHaveLength(0);
    expect(h.outgoing).toHaveLength(0);
  });

  it('keeps the gallery list available while an upload is in progress', async () => {
    const h = harness();
    h.storage.set(prefix + 'session:7666256021', JSON.stringify({ step: 'title' }));
    await h.command('/photos');
    expect(h.outgoing.at(-1)!.payload.text).toContain('Foto BHARASENA');
    expect(h.storage.get(prefix + 'session:7666256021')).toBe(JSON.stringify({ step: 'title' }));
  });

  it('offers homepage and delete controls after a new upload and clears the upload session', async () => {
    const h = harness();
    const sessionKey = prefix + 'session:7666256021';
    h.storage.set(sessionKey, JSON.stringify({ step: 'review', fileId: 'fixture', userId: 7666256021, chatId: -12345678, day: 'day-2', title: 'Foto baru' }));
    await h.click('gallery:publish');
    expect(h.storage.has(sessionKey)).toBe(false);
    expect(h.outgoing.at(-1)!.payload.text).toContain('Foto sudah terbit');
    expect(buttons(h.outgoing.at(-1)!.payload).slice(0, 3).map((button) => button.text)).toEqual(['Frame 1', 'Frame 2', 'Frame 3']);
    expect(h.logError).not.toHaveBeenCalled();
  });
});
