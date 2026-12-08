-- Update the programme and Friday dress code from the latest committee rundown.
DELETE FROM rundown WHERE day IN ('2026-12-11', '2026-12-12');
INSERT INTO rundown (day, start_at, end_at, title, description, is_placeholder, sort_order, session_group) VALUES
  ('2026-12-11', '2026-12-11T06:00:00+07:00', '2026-12-11T06:15:00+07:00', 'Apel pagi', 'Resimen Bharawira', 0, 0, '11-1'),
  ('2026-12-11', '2026-12-11T06:15:00+07:00', '', 'Khotmil Quran', 'Seluruh anggota tahfidz TB 6, 7, 8', 0, 1, '11-1'),
  ('2026-12-11', '2026-12-11T07:00:00+07:00', '', 'Donor Darah', 'Seluruh masyarakat SMADATARA · Ruang PBNK', 0, 2, '11-1'),
  ('2026-12-11', '2026-12-11T17:00:00+07:00', '2026-12-11T17:20:00+07:00', 'Apel makan malam dan makan malam', 'Dilaksanakan per batalyon', 0, 3, '11-2'),
  ('2026-12-11', '2026-12-11T17:20:00+07:00', '2026-12-11T17:35:00+07:00', 'Pergeseran ibadah', 'Islam di Lapangan Tribrata, nonmuslim di tempat ibadah masing-masing', 0, 4, '11-2'),
  ('2026-12-11', '2026-12-11T17:35:00+07:00', '2026-12-11T17:50:00+07:00', 'Ibadah salat Maghrib', 'Lapangan Tribrata', 0, 5, '11-2'),
  ('2026-12-11', '2026-12-11T17:50:00+07:00', '2026-12-11T19:00:00+07:00', 'Doa bersama dan refleksi akhir tahun', 'Tempat ibadah masing-masing', 0, 6, '11-2'),
  ('2026-12-11', '2026-12-11T19:00:00+07:00', '2026-12-11T21:00:00+07:00', 'Kegiatan kepengasuhan', 'Resimen Bharawira', 0, 7, '11-2'),
  ('2026-12-12', '2026-12-12T06:00:00+07:00', '2026-12-12T06:15:00+07:00', 'Apel pagi', 'Lapangan Tribrata', 0, 0, '12-1'),
  ('2026-12-12', '2026-12-12T06:15:00+07:00', '2026-12-12T06:45:00+07:00', 'Senam pagi', 'Dipimpin oleh Bu Ari', 0, 1, '12-1'),
  ('2026-12-12', '2026-12-12T06:45:00+07:00', '2026-12-12T07:15:00+07:00', 'Jalan sehat', 'Seluruh Resimen Bharawira', 0, 2, '12-1'),
  ('2026-12-12', '2026-12-12T07:15:00+07:00', '2026-12-12T07:20:00+07:00', 'Pembukaan', 'MC', 0, 3, '12-1'),
  ('2026-12-12', '2026-12-12T07:20:00+07:00', '2026-12-12T07:50:00+07:00', 'Doorprize', 'MC', 0, 4, '12-1'),
  ('2026-12-12', '2026-12-12T07:50:00+07:00', '2026-12-12T07:55:00+07:00', 'Pembagian warna', 'Panitia', 0, 5, '12-1'),
  ('2026-12-12', '2026-12-12T07:55:00+07:00', '2026-12-12T09:00:00+07:00', 'Colour Festival & DJ', 'DJ Mareth · Lapangan Catur Prasetya', 0, 6, '12-1'),
  ('2026-12-12', '2026-12-12T09:00:00+07:00', '2026-12-12T09:10:00+07:00', 'Penutupan', 'MC', 0, 7, '12-1'),
  ('2026-12-12', '2026-12-12T19:00:00+07:00', '2026-12-12T19:15:00+07:00', 'Prosesi masuk tamu undangan', 'Katga mengambil posisi (Balyra dan terompet), diiringi MC', 0, 8, '12-2'),
  ('2026-12-12', '2026-12-12T19:15:00+07:00', '2026-12-12T19:30:00+07:00', 'Prosesi masuk taruna dan taruni', 'Katga mengambil posisi (Balyra dan terompet), diiringi MC', 0, 9, '12-2'),
  ('2026-12-12', '2026-12-12T19:30:00+07:00', '2026-12-12T19:40:00+07:00', 'Indonesia Raya dan Mars SMADATARA', 'Operator', 0, 10, '12-2'),
  ('2026-12-12', '2026-12-12T19:40:00+07:00', '2026-12-12T19:45:00+07:00', 'Doa', 'Petugas doa', 0, 11, '12-2'),
  ('2026-12-12', '2026-12-12T19:45:00+07:00', '2026-12-12T19:50:00+07:00', 'Pembukaan', 'MC', 0, 12, '12-2'),
  ('2026-12-12', '2026-12-12T19:50:00+07:00', '2026-12-12T19:55:00+07:00', 'Sambutan ketua pelaksana', 'Gilbert Emmanuelle', 0, 13, '12-2'),
  ('2026-12-12', '2026-12-12T19:55:00+07:00', '2026-12-12T20:10:00+07:00', 'Sambutan koordinator pengasuh', 'Kompol Akhmad Ali Masduki, S.H., M.H.', 0, 14, '12-2'),
  ('2026-12-12', '2026-12-12T20:10:00+07:00', '2026-12-12T20:25:00+07:00', 'GWC dan Katga sekaligus penyerahan cenderamata', 'Katga, pasukan lilin, dan penyerahan cenderamata', 0, 15, '12-2'),
  ('2026-12-12', '2026-12-12T20:25:00+07:00', '2026-12-12T20:35:00+07:00', 'Sambutan kepala sekolah', 'Dr. Elis Santi, M.Pd.', 0, 16, '12-2'),
  ('2026-12-12', '2026-12-12T20:35:00+07:00', '2026-12-12T20:40:00+07:00', 'Peluncuran lagu batalyon', 'Perwakilan TB 6', 0, 17, '12-2'),
  ('2026-12-12', '2026-12-12T20:40:00+07:00', '2026-12-12T20:55:00+07:00', 'Selayang pandang', 'Operator', 0, 18, '12-2'),
  ('2026-12-12', '2026-12-12T20:55:00+07:00', '2026-12-12T21:40:00+07:00', 'Makan bersama dan pertunjukan (film dan drama musikal)', 'Seluruh tamu undangan serta perwakilan TB 7 dan 8', 0, 19, '12-2'),
  ('2026-12-12', '2026-12-12T21:40:00+07:00', '2026-12-12T21:45:00+07:00', 'Penutupan', 'MC', 0, 20, '12-2');

UPDATE settings
SET value = REPLACE(value, '11 Des pagi: polo resimen; malam: busana muslim atau pakaian bebas rapi.', '11 Des pagi: polo resimen.'),
    updated_at = CURRENT_TIMESTAMP
WHERE key = 'dress_code' AND value LIKE '%11 Des pagi: polo resimen; malam: busana muslim atau pakaian bebas rapi.%';

UPDATE envelopes
SET body = REPLACE(body, '11 Des pagi: polo resimen; malam: busana muslim atau pakaian bebas rapi.', '11 Des pagi: polo resimen.')
WHERE id = 'dress-code';
