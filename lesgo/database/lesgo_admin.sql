-- Akun admin awal LesGo. Jalankan SESUDAH lesgo_final.sql dan lesgo_data_modul.sql, pada database kosong.
-- Email : admin@lesgo.id
-- Sandi : admin123   (wajib_ganti_sandi = 1, jadi frontend memaksa ganti sandi saat pertama masuk)
--
-- PENTING: file ini ikut ke GitHub, jadi sandi bawaan ini diketahui publik. SEBELUM situs dibuka lewat
-- Cloudflare Tunnel, ganti sandinya: masuk sebagai admin lalu ubah, atau buat hash baru dan ganti nilai di bawah:
--   php -r "echo password_hash('SANDI_BARU_KAMU', PASSWORD_DEFAULT);"
SET NAMES utf8mb4;
USE lesgo;
INSERT INTO pengguna (id_pengguna, nama, email, kata_sandi, peran, status_akun, wajib_ganti_sandi, tanggal_daftar)
VALUES (1, 'Admin LesGo', 'admin@lesgo.id', '$2y$10$KZ4iw24qGozKfExwLohew.OUWufJGcF0V.ID5bE41p5ChczKX/hJC', 'admin', 'aktif', 1, '2026-12-01 08:00:00');
