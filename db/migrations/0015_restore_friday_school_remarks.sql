UPDATE rundown
SET sort_order = sort_order + 1
WHERE day = '2026-12-11' AND session_group = '11-2'
  AND start_at >= '2026-12-11T17:55:00+07:00';

INSERT INTO rundown (day, start_at, end_at, title, description, is_placeholder, sort_order, session_group)
SELECT day, start_at, '2026-12-11T18:00:00+07:00', 'Sambutan wakil kepala sekolah',
       'Wakil kepala sekolah', 0, sort_order - 1, session_group
FROM rundown
WHERE day = '2026-12-11' AND session_group = '11-2'
  AND start_at = '2026-12-11T17:55:00+07:00' AND title = 'Hadrah dan Istighosah';

UPDATE rundown
SET start_at = '2026-12-11T18:00:00+07:00', title = 'Hadrah dan istigasah'
WHERE day = '2026-12-11' AND session_group = '11-2'
  AND start_at = '2026-12-11T17:55:00+07:00' AND title = 'Hadrah dan Istighosah';

-- Align the published rundown wording with the committee document.
UPDATE rundown SET title = 'Khatam Al-Qur''an', description = 'Seluruh anggota tahfiz TB 6, 7, dan 8'
WHERE day = '2026-12-11' AND session_group = '11-1' AND start_at = '2026-12-11T06:15:00+07:00';
UPDATE rundown SET title = 'Donor darah', description = 'Seluruh masyarakat SMADATARA'
WHERE day = '2026-12-11' AND session_group = '11-1' AND start_at = '2026-12-11T07:00:00+07:00';
UPDATE rundown SET title = 'Apel dan makan malam', description = 'Dilaksanakan per batalyon'
WHERE day = '2026-12-11' AND session_group = '11-2' AND start_at = '2026-12-11T17:00:00+07:00';
UPDATE rundown SET title = 'Perpindahan ke tempat ibadah', description = 'Muslim di Lapangan Tribrata. Nonmuslim di tempat ibadah masing-masing.'
WHERE day = '2026-12-11' AND session_group = '11-2' AND start_at = '2026-12-11T17:20:00+07:00';
UPDATE rundown SET title = 'Salat Magrib', description = 'Lapangan Tribrata'
WHERE day = '2026-12-11' AND session_group = '11-2' AND start_at = '2026-12-11T17:35:00+07:00';
UPDATE rundown SET title = 'Santunan untuk anak yatim', description = ''
WHERE day = '2026-12-11' AND session_group = '11-2' AND start_at = '2026-12-11T19:10:00+07:00';
UPDATE rundown SET title = 'Apel pagi', description = 'Lapangan Catur'
WHERE day = '2026-12-12' AND session_group = '12-1' AND start_at = '2026-12-12T06:00:00+07:00';
UPDATE rundown SET title = 'Senam pagi', description = 'Dipimpin oleh Ibu Ari'
WHERE day = '2026-12-12' AND session_group = '12-1' AND start_at = '2026-12-12T06:15:00+07:00';
UPDATE rundown SET title = 'Jalan sehat', description = 'Seluruh anggota Resimen Bharawira'
WHERE day = '2026-12-12' AND session_group = '12-1' AND start_at = '2026-12-12T06:45:00+07:00';
UPDATE rundown SET title = 'Pembukaan', description = 'Pembawa acara'
WHERE day = '2026-12-12' AND session_group = '12-1' AND start_at = '2026-12-12T07:15:00+07:00';
UPDATE rundown SET title = 'Pembagian hadiah undian', description = 'Pembawa acara'
WHERE day = '2026-12-12' AND session_group = '12-1' AND start_at = '2026-12-12T07:20:00+07:00';
UPDATE rundown SET title = 'Colour Festival dan penampilan DJ', description = 'DJ Mareth'
WHERE day = '2026-12-12' AND session_group = '12-1' AND start_at = '2026-12-12T07:55:00+07:00';
UPDATE rundown SET title = 'Penutupan', description = 'Pembawa acara'
WHERE day = '2026-12-12' AND session_group = '12-1' AND start_at = '2026-12-12T09:00:00+07:00';
UPDATE rundown SET title = 'Prosesi masuk tamu undangan', description = 'Katga bersiap dengan belira dan terompet. Pembawa acara memandu prosesi.'
WHERE day = '2026-12-12' AND session_group = '12-2' AND start_at = '2026-12-12T19:00:00+07:00';
UPDATE rundown SET title = 'Prosesi masuk taruna dan taruni', description = 'Katga bersiap dengan belira dan terompet. Pembawa acara memandu prosesi.'
WHERE day = '2026-12-12' AND session_group = '12-2' AND start_at = '2026-12-12T19:15:00+07:00';
UPDATE rundown SET title = 'Lagu “Indonesia Raya” dan Mars SMADATARA', description = 'Operator'
WHERE day = '2026-12-12' AND session_group = '12-2' AND start_at = '2026-12-12T19:30:00+07:00';
UPDATE rundown SET title = 'Pembukaan', description = 'Pembawa acara'
WHERE day = '2026-12-12' AND session_group = '12-2' AND start_at = '2026-12-12T19:45:00+07:00';
UPDATE rundown SET title = 'GWC, Katga, dan penyerahan cendera mata', description = 'Katga, pasukan lilin, dan penyerahan cendera mata'
WHERE day = '2026-12-12' AND session_group = '12-2' AND start_at = '2026-12-12T20:10:00+07:00';
UPDATE rundown SET title = 'Makan bersama dan pertunjukan film serta drama musikal', description = 'Seluruh tamu undangan serta perwakilan TB 7 dan 8'
WHERE day = '2026-12-12' AND session_group = '12-2' AND start_at = '2026-12-12T20:55:00+07:00';
UPDATE rundown SET title = 'Penutupan', description = 'Pembawa acara'
WHERE day = '2026-12-12' AND session_group = '12-2' AND start_at = '2026-12-12T21:40:00+07:00';
UPDATE rundown SET title = 'Apel malam', description = 'Seluruh anggota Resimen Bharawira'
WHERE day = '2026-12-13' AND session_group = '13-1' AND start_at = '2026-12-13T19:15:00+07:00';
UPDATE rundown SET title = 'Pembukaan', description = 'Pembawa acara'
WHERE day = '2026-12-13' AND session_group = '13-1' AND start_at = '2026-12-13T19:30:00+07:00';
UPDATE rundown SET title = 'Promosi sponsor', description = 'Pembawa acara dan sponsor paket tertentu'
WHERE day = '2026-12-13' AND session_group = '13-1' AND start_at = '2026-12-13T19:55:00+07:00';
UPDATE rundown SET title = 'Promosi sponsor', description = 'Pembawa acara dan sponsor paket tertentu'
WHERE day = '2026-12-13' AND session_group = '13-1' AND start_at = '2026-12-13T20:15:00+07:00';
UPDATE rundown SET title = 'Penampilan tari TB 6', description = 'Tari TB 6'
WHERE day = '2026-12-13' AND session_group = '13-1' AND start_at = '2026-12-13T20:20:00+07:00';
UPDATE rundown SET title = 'Promosi sponsor', description = 'Pembawa acara dan sponsor paket tertentu'
WHERE day = '2026-12-13' AND session_group = '13-1' AND start_at = '2026-12-13T20:35:00+07:00';
UPDATE rundown SET title = 'Penutupan', description = 'Pembawa acara'
WHERE day = '2026-12-13' AND session_group = '13-1' AND start_at = '2026-12-13T22:10:00+07:00';
