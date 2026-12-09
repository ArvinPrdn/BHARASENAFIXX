UPDATE settings
SET value = REPLACE(value, '11 Des pagi: polo resimen.', '11 Des pagi: polo resimen; malam: busana muslim bernuansa putih (sementara).'),
    updated_at = CURRENT_TIMESTAMP
WHERE key = 'dress_code' AND value LIKE '%11 Des pagi: polo resimen.%';

UPDATE envelopes
SET body = REPLACE(body, '11 Des pagi: polo resimen.', '11 Des pagi: polo resimen; malam: busana muslim bernuansa putih (sementara).')
WHERE id = 'dress-code' AND body LIKE '%11 Des pagi: polo resimen.%';
