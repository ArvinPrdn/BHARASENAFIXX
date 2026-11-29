-- Official replacement from RUNDOWN FIX BEGETE.docx.
DELETE FROM rundown WHERE day IN ('2026-12-11', '2026-12-12', '2026-12-13');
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
  ('2026-12-11', '2026-12-11T19:35:00+07:00', '2026-12-11T20:40:00+07:00', 'Talkshow Tiga Agama', 'Ustaz, pendeta, dan pemangku', 0, 15, '11-2'),
  ('2026-12-11', '2026-12-11T20:40:00+07:00', '2026-12-11T21:00:00+07:00', 'Doa bersama tiga agama dan penutupan', 'Dipimpin oleh pemuka agama masing-masing', 0, 16, '11-2'),
  ('2026-12-12', '2026-12-12T06:00:00+07:00', '2026-12-12T06:15:00+07:00', 'Apel pagi', 'Lapangan Tribrata', 0, 17, '12-1'),
  ('2026-12-12', '2026-12-12T06:15:00+07:00', '2026-12-12T06:45:00+07:00', 'Senam pagi', 'Dipimpin oleh Bu Ari', 0, 18, '12-1'),
  ('2026-12-12', '2026-12-12T06:45:00+07:00', '2026-12-12T07:15:00+07:00', 'Jalan sehat', 'Seluruh Resimen Bharawira', 0, 19, '12-1'),
  ('2026-12-12', '2026-12-12T07:15:00+07:00', '2026-12-12T07:20:00+07:00', 'Pembukaan', 'Dibuka oleh MC', 0, 20, '12-1'),
  ('2026-12-12', '2026-12-12T07:20:00+07:00', '2026-12-12T07:50:00+07:00', 'Doorprize', 'MC', 0, 21, '12-1'),
  ('2026-12-12', '2026-12-12T07:50:00+07:00', '2026-12-12T07:55:00+07:00', 'Pembagian warna', 'Panitia', 0, 22, '12-1'),
  ('2026-12-12', '2026-12-12T07:55:00+07:00', '2026-12-12T09:00:00+07:00', 'Colour Festival dan DJ', 'DJ Mareth · Lapangan Catur Prasetya', 0, 23, '12-1'),
  ('2026-12-12', '2026-12-12T09:00:00+07:00', '2026-12-12T09:10:00+07:00', 'Penutupan', 'MC', 0, 24, '12-1'),
  ('2026-12-12', '2026-12-12T19:00:00+07:00', '2026-12-12T19:15:00+07:00', 'Prosesi masuk tamu undangan', 'Katga mengambil posisi (balyra dan terompet), diiringi MC', 0, 25, '12-2'),
  ('2026-12-12', '2026-12-12T19:15:00+07:00', '2026-12-12T19:30:00+07:00', 'Prosesi masuk taruna dan taruni', 'Katga mengambil posisi (balyra dan terompet) serta MC', 0, 26, '12-2'),
  ('2026-12-12', '2026-12-12T19:30:00+07:00', '2026-12-12T19:35:00+07:00', 'Indonesia Raya', 'Operator', 0, 27, '12-2'),
  ('2026-12-12', '2026-12-12T19:35:00+07:00', '2026-12-12T19:40:00+07:00', 'Doa', 'Petugas doa', 0, 28, '12-2'),
  ('2026-12-12', '2026-12-12T19:40:00+07:00', '2026-12-12T19:45:00+07:00', 'Pembukaan', 'MC', 0, 29, '12-2'),
  ('2026-12-12', '2026-12-12T19:45:00+07:00', '2026-12-12T19:50:00+07:00', 'Sambutan ketua pelaksana', 'Gilbert Emmanuelle', 0, 30, '12-2'),
  ('2026-12-12', '2026-12-12T19:50:00+07:00', '2026-12-12T20:00:00+07:00', 'Sambutan koordinator pengasuh', 'Kompol Akhmad Ali Masduki, S.H., M.H.', 0, 31, '12-2'),
  ('2026-12-12', '2026-12-12T20:00:00+07:00', '2026-12-12T20:15:00+07:00', 'GWC dan Katga sekaligus penyerahan cinderamata', 'Katga, pasukan lilin, dan penyerahan cinderamata', 0, 32, '12-2'),
  ('2026-12-12', '2026-12-12T20:15:00+07:00', '2026-12-12T20:25:00+07:00', 'Sambutan kepala sekolah', 'Dr. Elis Santi, M.Pd.', 0, 33, '12-2'),
  ('2026-12-12', '2026-12-12T20:25:00+07:00', '2026-12-12T20:30:00+07:00', 'Peluncuran lagu batalyon', 'Perwakilan TB 6', 0, 34, '12-2'),
  ('2026-12-12', '2026-12-12T20:30:00+07:00', '2026-12-12T20:45:00+07:00', 'Selayang pandang', 'Operator', 0, 35, '12-2'),
  ('2026-12-12', '2026-12-12T20:45:00+07:00', '2026-12-12T21:30:00+07:00', 'Makan bersama dan pertunjukan (film dan drama musikal)', 'Seluruh tamu undangan serta perwakilan TB 7 dan 8', 0, 36, '12-2'),
  ('2026-12-12', '2026-12-12T21:30:00+07:00', '2026-12-12T21:35:00+07:00', 'Penutupan', 'MC', 0, 37, '12-2'),
  ('2026-12-13', '2026-12-13T19:15:00+07:00', '2026-12-13T19:30:00+07:00', 'Apel malam', 'Seluruh Resimen Bharawira', 0, 38, '13-1'),
  ('2026-12-13', '2026-12-13T19:30:00+07:00', '2026-12-13T19:35:00+07:00', 'Pembukaan', 'MC', 0, 39, '13-1'),
  ('2026-12-13', '2026-12-13T19:35:00+07:00', '2026-12-13T19:40:00+07:00', 'Sambutan kepala sekolah', 'Dr. Elis Santi, M.Pd.', 0, 40, '13-1'),
  ('2026-12-13', '2026-12-13T19:40:00+07:00', '2026-12-13T19:55:00+07:00', 'Penampilan band pengasuh dan TB 7', 'Pengasuh dan band TB 7', 0, 41, '13-1'),
  ('2026-12-13', '2026-12-13T19:55:00+07:00', '2026-12-13T20:00:00+07:00', 'Promosi sponsor', 'MC dan sponsor paket tertentu', 0, 42, '13-1'),
  ('2026-12-13', '2026-12-13T20:00:00+07:00', '2026-12-13T20:15:00+07:00', 'Penampilan band TB 6', 'Band TB 6', 0, 43, '13-1'),
  ('2026-12-13', '2026-12-13T20:15:00+07:00', '2026-12-13T20:20:00+07:00', 'Promosi sponsor', 'MC dan sponsor paket tertentu', 0, 44, '13-1'),
  ('2026-12-13', '2026-12-13T20:20:00+07:00', '2026-12-13T20:35:00+07:00', 'Penampilan dance TB 6', 'Dance TB 6', 0, 45, '13-1'),
  ('2026-12-13', '2026-12-13T20:35:00+07:00', '2026-12-13T20:40:00+07:00', 'Promosi sponsor', 'MC dan sponsor paket tertentu', 0, 46, '13-1'),
  ('2026-12-13', '2026-12-13T20:40:00+07:00', '2026-12-13T22:10:00+07:00', 'Konser', 'Budi Doremi', 0, 47, '13-1'),
  ('2026-12-13', '2026-12-13T22:10:00+07:00', '2026-12-13T22:15:00+07:00', 'Penutupan', 'MC', 0, 48, '13-1');

UPDATE performers SET scheduled_at = '13 Desember 2026 · 20.40–22.10 WIB' WHERE LOWER(name) = 'budi doremi';
UPDATE performers
SET name = 'DJ Mareth', photo_path = '/assets/dj-mareth.webp'
WHERE LOWER(name) = 'dj gemoy'
  AND NOT EXISTS (SELECT 1 FROM performers WHERE LOWER(name) = 'dj mareth');
UPDATE performers SET is_announced = 0 WHERE LOWER(name) = 'dj gemoy';
UPDATE performers SET scheduled_at = '12 Desember 2026 · 07.55–09.00 WIB', is_announced = 1 WHERE LOWER(name) = 'dj mareth';
UPDATE settings SET value = '2026-12-13T22:15:00+07:00', updated_at = CURRENT_TIMESTAMP WHERE key = 'event_end_at';
UPDATE settings SET value = '11 Des pagi: polo resimen; malam: busana muslim atau pakaian bebas rapi. 12 Des pagi: atasan putih polos; malam: seragam PDSUS berjas. 13 Des: baju Prom Night dan semi PDL.', updated_at = CURRENT_TIMESTAMP WHERE key = 'dress_code';
UPDATE envelopes SET body = '11 Des pagi: polo resimen; malam: busana muslim atau pakaian bebas rapi. 12 Des pagi: atasan putih polos; malam: seragam PDSUS berjas. 13 Des: baju Prom Night dan semi PDL.' WHERE id = 'dress-code';
