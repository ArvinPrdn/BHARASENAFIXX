UPDATE rundown
SET title = 'Doorprize'
WHERE day = '2026-12-12' AND session_group = '12-1'
  AND start_at = '2026-12-12T07:20:00+07:00' AND title = 'Pembagian hadiah undian';

UPDATE rundown
SET description = REPLACE(description, 'belira dan terompet', 'balyra dan terompet')
WHERE day = '2026-12-12' AND session_group = '12-2'
  AND start_at IN ('2026-12-12T19:00:00+07:00', '2026-12-12T19:15:00+07:00');
