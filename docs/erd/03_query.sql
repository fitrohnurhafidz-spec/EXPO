-- 03_query.sql  LesGo, query yang dipakai halaman aplikasi
-- Jalankan setelah 01_skema.sql dan 02_data.sql.
USE lesgo;

-- Q1
-- Pertanyaan: modul apa saja di jenjang SMP, berurutan?
-- Halaman: daftar modul per jenjang (beranda)
-- Jumlah baris hasil: 3
SELECT m.id_modul, m.judul, m.urutan
FROM modul m
JOIN jenjang j ON m.id_jenjang = j.id_jenjang
WHERE j.nama_jenjang = 'SMP'
ORDER BY m.urutan;

-- Q2
-- Pertanyaan: apa judul, jenjang, dan indikator kurikulum untuk modul 4?
-- Halaman: detail modul
-- Jumlah baris hasil: 2
SELECT m.judul, j.nama_jenjang, i.deskripsi, i.referensi_dokumen
FROM modul m
JOIN jenjang j ON m.id_jenjang = j.id_jenjang
JOIN indikator_kurikulum i ON i.id_modul = m.id_modul
WHERE m.id_modul = 4;

-- Q3
-- Pertanyaan: modul mana yang belum punya kuis?
-- Halaman: dasbor guru (modul yang perlu dilengkapi)
-- Jumlah baris hasil: 3
SELECT m.id_modul, m.judul
FROM modul m
LEFT JOIN kuis k ON k.id_modul = m.id_modul
WHERE k.id_kuis IS NULL;

-- Q4
-- Pertanyaan: jenjang mana yang belum punya modul?
-- Halaman: dasbor admin (kelengkapan konten)
-- Jumlah baris hasil: 2
SELECT j.nama_jenjang
FROM jenjang j
LEFT JOIN modul m ON m.id_jenjang = j.id_jenjang
WHERE m.id_modul IS NULL;

-- Q5
-- Pertanyaan: siswa mana yang sudah menyelesaikan minimal 2 modul?
-- Halaman: dasbor siswa (progres belajar)
-- Jumlah baris hasil: 2
SELECT p.nama, COUNT(pb.tanggal_selesai) AS modul_selesai
FROM pengguna p
JOIN progres_belajar pb ON pb.id_pengguna = p.id_pengguna
GROUP BY p.id_pengguna, p.nama
HAVING COUNT(pb.tanggal_selesai) >= 2;

-- Q6
-- Pertanyaan: berapa rata-rata skor setiap kuis beserta modulnya?
-- Halaman: dasbor guru (rekap nilai)
-- Jumlah baris hasil: 5
SELECT k.judul_kuis, m.judul AS modul, ROUND(AVG(h.skor), 2) AS rata_skor
FROM hasil_kuis h
JOIN kuis k ON h.id_kuis = k.id_kuis
JOIN modul m ON k.id_modul = m.id_modul
GROUP BY k.id_kuis, k.judul_kuis, m.judul;

-- Q7
-- Pertanyaan: siswa mana yang pernah mendapat skor di atas rata-rata seluruh hasil kuis?
-- Halaman: dasbor guru (siswa berprestasi)
-- Jumlah baris hasil: 3
SELECT DISTINCT p.nama
FROM pengguna p
JOIN hasil_kuis h ON h.id_pengguna = p.id_pengguna
WHERE h.skor > (SELECT AVG(skor) FROM hasil_kuis);

-- Q8
-- Pertanyaan: berapa persen modul yang sudah diselesaikan tiap siswa?
-- (persentase tidak disimpan, dihitung dari progres_belajar)
-- Halaman: dasbor siswa
-- Jumlah baris hasil: 4
SELECT p.nama,
       ROUND(COUNT(pb.tanggal_selesai) * 100.0 / (SELECT COUNT(*) FROM modul), 2) AS persen_selesai
FROM pengguna p
JOIN progres_belajar pb ON pb.id_pengguna = p.id_pengguna
GROUP BY p.id_pengguna, p.nama;

-- Q9
-- Pertanyaan: soal apa saja pada kuis untuk modul 3?
-- Halaman: tampilan kuis
-- Jumlah baris hasil: 2
SELECT s.id_soal, s.pertanyaan, s.pilihan_a, s.pilihan_b, s.pilihan_c, s.pilihan_d
FROM soal s
JOIN kuis k ON s.id_kuis = k.id_kuis
WHERE k.id_modul = 3;
