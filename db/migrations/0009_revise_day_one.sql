-- Replace Friday only with the revised Taruna Bakti and religious programme.
DELETE FROM rundown WHERE day = '2026-12-11';
INSERT INTO rundown (day, start_at, end_at, title, description, is_placeholder, sort_order, session_group) VALUES
  ('2026-12-11', '2026-12-11T06:00:00+07:00', '2026-12-11T06:15:00+07:00', 'Apel pagi', 'Resimen Bharawira', 0, 0, '11-2'),
  ('2026-12-11', '2026-12-11T06:15:00+07:00', '', 'Khotmil Quran', 'Seluruh anggota tahfidz TB 6, 7, 8', 0, 1, '11-2'),
  ('2026-12-11', '2026-12-11T07:00:00+07:00', '', 'Donor Darah', 'Seluruh masyarakat SMADATARA · Ruang PBNK', 0, 2, '11-2'),
  ('2026-12-11', '2026-12-11T12:00:00+07:00', '2026-12-11T12:45:00+07:00', 'Doa bersama', 'Seluruh TB 6 di tempat ibadah masing-masing', 0, 3, '11-2');

UPDATE settings
SET value = REPLACE(value, '11 Des pagi: polo resimen; malam: busana muslim atau pakaian bebas rapi.', '11 Des pagi: polo resimen.'),
    updated_at = CURRENT_TIMESTAMP
WHERE key = 'dress_code' AND value LIKE '%11 Des pagi: polo resimen; malam: busana muslim atau pakaian bebas rapi.%';

UPDATE envelopes
SET body = REPLACE(body, '11 Des pagi: polo resimen; malam: busana muslim atau pakaian bebas rapi.', '11 Des pagi: polo resimen.')
WHERE id = 'dress-code';
