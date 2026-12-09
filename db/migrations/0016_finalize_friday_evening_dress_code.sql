UPDATE settings
SET value = REPLACE(value, 'busana muslim bernuansa putih (sementara)', 'busana muslim bernuansa putih'),
    updated_at = CURRENT_TIMESTAMP
WHERE key = 'dress_code' AND value LIKE '%busana muslim bernuansa putih (sementara)%';

UPDATE envelopes
SET body = REPLACE(body, 'busana muslim bernuansa putih (sementara)', 'busana muslim bernuansa putih')
WHERE id = 'dress-code' AND body LIKE '%busana muslim bernuansa putih (sementara)%';
