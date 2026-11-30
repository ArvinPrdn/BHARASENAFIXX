export const photoIdPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/u;
const blobOrigin = 'https://tykneqjpler2jxqc.public.blob.vercel-storage.com';

export function photoSource(record) {
  if (record?.status !== 'published' || typeof record.src !== 'string') return null;
  try {
    const url = new URL(record.src);
    if (url.origin === blobOrigin && !url.username && !url.password && url.pathname.startsWith('/gallery/')) return url;
  } catch { /* Invalid records have no public image. */ }
  return null;
}

// Always read the latest record inside Redis so a concurrent delete cannot
// be undone by a delayed publish or homepage request.
export const CHANGE_PHOTO_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return 0 end
local photo = cjson.decode(raw)
local action = ARGV[2]
if action == 'restore' then
  if photo.status ~= 'trash' then return 0 end
elseif photo.status ~= 'published' and photo.status ~= 'draft' then return 0 end
if action == 'remove' or action == 'unhome' then
  for slot = 1, 3 do
    if redis.call('HGET', KEYS[4], tostring(slot)) == ARGV[1] then
      redis.call('HDEL', KEYS[4], tostring(slot))
    end
  end
end
if action == 'remove' then
  photo.status = 'trash'
  photo.deleted_at = ARGV[5]
  redis.call('SET', KEYS[1], cjson.encode(photo))
  redis.call('ZREM', KEYS[2], ARGV[1])
  redis.call('ZREM', KEYS[3], ARGV[1])
  redis.call('ZADD', KEYS[5], tonumber(ARGV[4]), ARGV[1])
elseif action == 'publish' or action == 'home' then
  photo.status = 'published'
  redis.call('SET', KEYS[1], cjson.encode(photo))
  redis.call('ZREM', KEYS[3], ARGV[1])
  redis.call('ZADD', KEYS[2], ARGV[4], ARGV[1])
  if action == 'home' then
    for slot = 1, 3 do
      if redis.call('HGET', KEYS[4], tostring(slot)) == ARGV[1] then
        redis.call('HDEL', KEYS[4], tostring(slot))
      end
    end
    redis.call('HSET', KEYS[4], ARGV[3], ARGV[1])
  end
elseif action == 'restore' then
  photo.status = 'published'
  photo.deleted_at = nil
  redis.call('SET', KEYS[1], cjson.encode(photo))
  redis.call('ZREM', KEYS[5], ARGV[1])
  redis.call('ZADD', KEYS[2], ARGV[4], ARGV[1])
end
return 1
`;
