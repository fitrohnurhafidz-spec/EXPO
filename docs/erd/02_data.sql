-- 02_data.sql  LesGo, data contoh untuk P21
-- Jalankan setelah 01_skema.sql pada basis data yang masih kosong.
-- Kata sandi di bawah adalah teks pengganti, bukan hash asli.
USE lesgo;

INSERT INTO jenjang (id_jenjang, nama_jenjang, rentang_kelas) VALUES
 (1, 'SD Kelas Awal', 'Kelas 1-3'),
 (2, 'SD Kelas Atas', 'Kelas 4-6'),
 (3, 'SMP', 'Kelas 7-9'),
 (4, 'SMA', 'Kelas 10-12'),
 (5, 'SMK', 'Kelas 10-12');   -- sengaja belum punya modul

INSERT INTO pengguna (id_pengguna, nama, email, kata_sandi, peran, status_akun, tanggal_daftar) VALUES
 (1, 'Admin LesGo',  'admin@lesgo.id',  'hash-contoh-1', 'admin', 'aktif',    '2026-10-01'),
 (2, 'Bu Sinta',     'sinta@lesgo.id',  'hash-contoh-2', 'guru',  'aktif',    '2026-10-02'),
 (3, 'Pak Hendra',   'hendra@lesgo.id', 'hash-contoh-3', 'guru',  'aktif',    '2026-10-02'),
 (4, 'Alya',         'alya@lesgo.id',   'hash-contoh-4', 'siswa', 'aktif',    '2026-10-10'),
 (5, 'Bima',         'bima@lesgo.id',   'hash-contoh-5', 'siswa', 'aktif',    '2026-10-11'),
 (6, 'Citra',        'citra@lesgo.id',  'hash-contoh-6', 'siswa', 'aktif',    '2026-10-12'),
 (7, 'Dimas',        'dimas@lesgo.id',  'hash-contoh-7', 'siswa', 'aktif',    '2026-10-15'),
 (8, 'Eka',          'eka@lesgo.id',    'hash-contoh-8', 'siswa', 'nonaktif', '2026-10-20');  -- belum punya progres

INSERT INTO modul (id_modul, id_jenjang, judul, tujuan, materi, kode_contoh, urutan) VALUES
 (1, 2, 'Berpikir Komputasional', 'Siswa mengenal urutan langkah dan pola.',        'Materi pengantar berpikir komputasional.', NULL, 1),
 (2, 2, 'Algoritma Sederhana',    'Siswa menyusun algoritma sehari-hari.',          'Materi algoritma dan diagram alir.',       NULL, 2),
 (3, 3, 'Dasar Pemrograman Blok', 'Siswa membuat program dengan blok visual.',      'Materi pemrograman blok.',                 'when flag clicked', 1),
 (4, 3, 'Variabel dan Kondisi',   'Siswa memakai variabel dan percabangan.',        'Materi variabel dan if-else.',             'if x > 5 then', 2),
 (5, 3, 'Pengenalan AI',          'Siswa memahami cara kerja AI sederhana.',        'Materi pengenalan kecerdasan artifisial.', NULL, 3),
 (6, 4, 'Dasar Python',           'Siswa menulis program Python dasar.',            'Materi sintaks Python.',                   'print("Halo")', 1),
 (7, 4, 'Struktur Data',          'Siswa memakai list dan dictionary.',             'Materi list dan dictionary.',              'data = [1, 2, 3]', 2),
 (8, 4, 'Dasar Machine Learning', 'Siswa memahami alur melatih model sederhana.',   'Materi machine learning dasar.',           NULL, 3);

INSERT INTO indikator_kurikulum (id_indikator, id_modul, deskripsi, referensi_dokumen) VALUES
 (1, 1, 'Mengurutkan langkah penyelesaian masalah.',     'Permendikdasmen No. 13/2025, Fase B'),
 (2, 2, 'Menyusun algoritma dengan diagram alir.',       'Permendikdasmen No. 13/2025, Fase B'),
 (3, 3, 'Membuat program sederhana dengan blok visual.', 'Permendikdasmen No. 13/2025, Fase D'),
 (4, 4, 'Menggunakan variabel dalam program.',           'Permendikdasmen No. 13/2025, Fase D'),
 (5, 4, 'Menggunakan percabangan if-else.',              'Permendikdasmen No. 13/2025, Fase D'),
 (6, 5, 'Menjelaskan cara kerja AI secara sederhana.',   'Permendikdasmen No. 13/2025, Fase D'),
 (7, 6, 'Menulis program Python dengan input dan output.','Permendikdasmen No. 13/2025, Fase E'),
 (8, 7, 'Mengolah data dengan list dan dictionary.',     'Permendikdasmen No. 13/2025, Fase E'),
 (9, 8, 'Menjelaskan alur melatih model sederhana.',     'Permendikdasmen No. 13/2025, Fase E');

-- Modul 2, 5, dan 8 sengaja belum punya kuis
INSERT INTO kuis (id_kuis, id_modul, judul_kuis) VALUES
 (1, 1, 'Kuis Berpikir Komputasional'),
 (2, 3, 'Kuis Pemrograman Blok'),
 (3, 4, 'Kuis Variabel dan Kondisi'),
 (4, 6, 'Kuis Dasar Python'),
 (5, 7, 'Kuis Struktur Data');

INSERT INTO soal (id_soal, id_kuis, pertanyaan, pilihan_a, pilihan_b, pilihan_c, pilihan_d, kunci_jawaban) VALUES
 (1,  1, 'Apa itu algoritma?',                'Urutan langkah menyelesaikan masalah', 'Jenis komputer', 'Bahasa asing', 'Alat gambar', 'A'),
 (2,  1, 'Memecah masalah besar disebut?',    'Pola', 'Dekomposisi', 'Abstraksi', 'Evaluasi', 'B'),
 (3,  2, 'Blok yang memulai program adalah?', 'when flag clicked', 'forever', 'stop all', 'say', 'A'),
 (4,  2, 'Blok untuk mengulang tanpa henti?', 'if', 'say', 'forever', 'wait', 'C'),
 (5,  3, 'Variabel dipakai untuk?',           'Menyimpan nilai', 'Mencetak kertas', 'Menghapus file', 'Mematikan program', 'A'),
 (6,  3, 'Percabangan memakai kata kunci?',   'for', 'if', 'print', 'def', 'B'),
 (7,  4, 'Fungsi untuk menampilkan teks?',    'input()', 'len()', 'print()', 'type()', 'C'),
 (8,  4, 'Tipe data untuk angka bulat?',      'str', 'int', 'bool', 'list', 'B'),
 (9,  5, 'Struktur data berurutan di Python?','list', 'if', 'print', 'import', 'A'),
 (10, 5, 'Dictionary menyimpan pasangan?',    'Kunci dan nilai', 'Hanya angka', 'Hanya teks', 'Gambar', 'A');

INSERT INTO progres_belajar (id_pengguna, id_modul, tanggal_selesai) VALUES
 (4, 1, '2026-10-20'),
 (4, 2, '2026-10-25'),
 (4, 3, NULL),
 (5, 3, '2026-10-22'),
 (5, 4, '2026-10-28'),
 (5, 5, NULL),
 (6, 6, '2026-11-02'),
 (6, 7, NULL),
 (7, 1, '2026-11-05'),
 (7, 6, NULL);

INSERT INTO hasil_kuis (id_hasil, id_pengguna, id_kuis, skor, tanggal_kirim) VALUES
 (1,  4, 1, 90.00, '2026-10-20 10:00:00'),
 (2,  4, 2, 70.00, '2026-10-26 09:30:00'),
 (3,  5, 2, 85.00, '2026-10-22 14:00:00'),
 (4,  5, 3, 60.00, '2026-10-28 13:15:00'),
 (5,  6, 4, 95.00, '2026-11-02 08:45:00'),
 (6,  6, 5, 80.00, '2026-11-03 11:20:00'),
 (7,  7, 1, 75.00, '2026-11-05 10:10:00'),
 (8,  7, 4, 55.00, '2026-11-06 15:00:00'),
 (9,  4, 3, 100.00,'2026-11-07 09:00:00'),
 (10, 5, 1, 65.00, '2026-11-08 16:30:00');
