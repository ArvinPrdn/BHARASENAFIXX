-- Match the latest committee schedule for Friday evening and school remarks.
DELETE FROM rundown
WHERE day = '2026-12-11' AND session_group = '11-2'
  AND start_at IN ('2026-12-11T17:50:00+07:00', '2026-12-11T19:00:00+07:00');

INSERT INTO rundown (day, start_at, end_at, title, description, is_placeholder, sort_order, session_group) VALUES
  ('2026-12-11', '2026-12-11T17:55:00+07:00', '2026-12-11T18:55:00+07:00', 'Hadrah dan Istighosah', 'Tim hadrah dan ustaz', 0, 6, '11-2'),
  ('2026-12-11', '2026-12-11T18:55:00+07:00', '2026-12-11T19:10:00+07:00', 'Salat Isya', 'Lapangan Tribrata', 0, 7, '11-2'),
  ('2026-12-11', '2026-12-11T19:10:00+07:00', '2026-12-11T19:30:00+07:00', 'Santunan anak yatim', '', 0, 8, '11-2'),
  ('2026-12-11', '2026-12-11T19:30:00+07:00', '2026-12-11T21:00:00+07:00', 'Ceramah', 'Resimen Bharawira', 0, 9, '11-2');

UPDATE rundown
SET title = 'Sambutan wakil kepala sekolah', description = 'Wakil kepala sekolah'
WHERE title = 'Sambutan kepala sekolah'
  AND ((day = '2026-12-12' AND start_at = '2026-12-12T20:25:00+07:00')
    OR (day = '2026-12-13' AND start_at = '2026-12-13T19:35:00+07:00'));
