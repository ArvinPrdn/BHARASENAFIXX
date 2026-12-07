-- Restore Friday's full programme with a single Islamic talkshow.
DELETE FROM rundown WHERE day = '2026-12-11';
INSERT INTO rundown (day, start_at, end_at, title, description, is_placeholder, sort_order, session_group) VALUES
  ('2026-12-11', '2026-12-11T06:00:00+07:00', '2026-12-11T06:15:00+07:00', 'Apel pagi', 'Resimen Bharawira', 0, 0, '11-2'),
  ('2026-12-11', '2026-12-11T06:15:00+07:00', '', 'Khotmil Quran', 'Seluruh anggota tahfidz TB 6, 7, 8', 0, 1, '11-2'),
  ('2026-12-11', '2026-12-11T07:00:00+07:00', '', 'Donor Darah', 'Seluruh masyarakat SMADATARA · Ruang PBNK', 0, 2, '11-2'),
  ('2026-12-11', '2026-12-11T12:00:00+07:00', '2026-12-11T12:45:00+07:00', 'Doa bersama', 'Seluruh TB 6 di tempat ibadah masing-masing', 0, 3, '11-2'),
  ('2026-12-11', '2026-12-11T16:50:00+07:00', '2026-12-11T17:00:00+07:00', 'Apel makan malam', 'Pelaksanaan per batalyon TB', 0, 4, '11-2'),
  ('2026-12-11', '2026-12-11T17:00:00+07:00', '2026-12-11T17:20:00+07:00', 'Makan malam', 'Pelaksanaan makan malam di Rukan', 0, 5, '11-2'),
  ('2026-12-11', '2026-12-11T17:20:00+07:00', '2026-12-11T17:25:00+07:00', 'Pergeseran salat Maghrib', 'Pelaksanaan ibadah di masjid bagi Muslim', 0, 6, '11-2'),
  ('2026-12-11', '2026-12-11T17:25:00+07:00', '2026-12-11T17:40:00+07:00', 'Ibadah salat Maghrib', 'Pelaksanaan ibadah di Lapangan Tribrata', 0, 7, '11-2'),
  ('2026-12-11', '2026-12-11T17:40:00+07:00', '2026-12-11T18:50:00+07:00', 'Hadrah dan Istighosah', 'Pelaksanaan hadrah di Lapangan Tribrata', 0, 8, '11-2'),
  ('2026-12-11', '2026-12-11T18:50:00+07:00', '2026-12-11T19:00:00+07:00', 'Ibadah salat Isya', 'Pelaksanaan ibadah di Lapangan Tribrata', 0, 9, '11-2'),
  ('2026-12-11', '2026-12-11T19:00:00+07:00', '2026-12-11T19:05:00+07:00', 'Pergeseran ke Lapangan Tribrata', 'Pergeseran talkshow', 0, 10, '11-2'),
  ('2026-12-11', '2026-12-11T19:05:00+07:00', '2026-12-11T19:10:00+07:00', 'Pembukaan', 'MC dan host', 0, 11, '11-2'),
  ('2026-12-11', '2026-12-11T19:10:00+07:00', '2026-12-11T19:15:00+07:00', 'Sambutan kepala sekolah', 'Dr. Elis Santi, M.Pd.', 0, 12, '11-2'),
  ('2026-12-11', '2026-12-11T19:15:00+07:00', '2026-12-11T19:20:00+07:00', 'Sambutan komite', 'Komite yang mewakili', 0, 13, '11-2'),
  ('2026-12-11', '2026-12-11T19:20:00+07:00', '2026-12-11T19:35:00+07:00', 'Santunan anak yatim', 'Santunan anak yatim', 0, 14, '11-2'),
  ('2026-12-11', '2026-12-11T19:35:00+07:00', '2026-12-11T20:40:00+07:00', 'Talkshow Islam', 'Ust. Zaenul Mustofa', 0, 15, '11-2'),
  ('2026-12-11', '2026-12-11T20:40:00+07:00', '2026-12-11T21:00:00+07:00', 'Doa bersama dan penutupan', 'Doa bersama secara Islam', 0, 16, '11-2');

UPDATE settings
SET value = REPLACE(value, '11 Des pagi: polo resimen.', '11 Des pagi: polo resimen; malam: busana muslim atau pakaian bebas rapi.'),
    updated_at = CURRENT_TIMESTAMP
WHERE key = 'dress_code' AND value LIKE '%11 Des pagi: polo resimen.%';

UPDATE envelopes
SET body = REPLACE(body, '11 Des pagi: polo resimen.', '11 Des pagi: polo resimen; malam: busana muslim atau pakaian bebas rapi.')
WHERE id = 'dress-code';
