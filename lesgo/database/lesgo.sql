-- LesGo: skema FINAL, dicocokkan baris demi baris dengan frontend (assets/js/api/index.js, data/modules.js, pages/*).
-- Dasar: 01_skema teman + perubahan: kolom modul.ada_blok, jenjang.ikon, tabel konten_modul*, kolom teks bebas jadi TEXT.
-- Isi jenjang/elemen/modul/latihan/indikator dibuat otomatis dari modules.js oleh buat_seed.py (file lesgo_data_modul.sql).
-- Kelompok 9 "Agak laen" | PABW P20
-- Dasar: ERD P19. Disesuaikan dengan data yang dipakai kode (assets/js/api, data/modules.js).
-- Dijalankan dari basis data kosong. MySQL 8.0.16+ (CHECK ditegakkan).
--
-- PERINGATAN: skrip ini menjalankan DROP TABLE, sehingga SEMUA DATA TABEL LESGO TERHAPUS
-- bila dijalankan ulang. Di Docker, skrip hanya jalan otomatis saat volume masih baru.

SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS lesgo DEFAULT CHARACTER SET utf8mb4;
USE lesgo;

-- Hapus dulu dari anak ke induk agar skrip bisa dijalankan ulang
DROP TABLE IF EXISTS rekomendasi_jenjang;
DROP TABLE IF EXISTS konten_modul_indikator;
DROP TABLE IF EXISTS konten_modul;
DROP TABLE IF EXISTS log_audit;
DROP TABLE IF EXISTS notifikasi;
DROP TABLE IF EXISTS pengumpulan_tugas;
DROP TABLE IF EXISTS tugas;
DROP TABLE IF EXISTS anggota_kelas;
DROP TABLE IF EXISTS kelas_elemen;
DROP TABLE IF EXISTS kelas;
DROP TABLE IF EXISTS progres_belajar;
DROP TABLE IF EXISTS latihan_modul;
DROP TABLE IF EXISTS indikator_kurikulum;
DROP TABLE IF EXISTS modul;
DROP TABLE IF EXISTS data_guru;
DROP TABLE IF EXISTS pengguna;
DROP TABLE IF EXISTS elemen;
DROP TABLE IF EXISTS jenjang;

-- ============================================================
-- Urutan buat 1: tabel tanpa FK
-- ============================================================
CREATE TABLE jenjang (
  id_jenjang    INT UNSIGNED NOT NULL AUTO_INCREMENT,
  kode_jenjang  VARCHAR(10)  NOT NULL,              -- sd / smp / sma (dipakai kode aplikasi)
  nama_jenjang  VARCHAR(50)  NOT NULL,              -- SD, SMP, SMA
  rentang_kelas VARCHAR(30)  NOT NULL,              -- Kelas 5-6, Kelas 7-9, Kelas 10-12
  fase          VARCHAR(20)  NOT NULL,              -- Fase C / D / E
  metode        VARCHAR(255) NOT NULL,              -- ringkasan metode belajar
  ikon          CHAR(1)      NOT NULL DEFAULT '',   -- huruf ikon jenjang di tampilan (S / M / A)
  PRIMARY KEY (id_jenjang),
  UNIQUE KEY uk_jenjang_kode (kode_jenjang),
  UNIQUE KEY uk_jenjang_nama (nama_jenjang)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tiga elemen kurikulum: BK, LE, PP
CREATE TABLE elemen (
  kode_elemen CHAR(2)      NOT NULL,
  nama_elemen VARCHAR(100) NOT NULL,
  deskripsi   VARCHAR(255) NULL,
  PRIMARY KEY (kode_elemen),
  UNIQUE KEY uk_elemen_nama (nama_elemen)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Urutan buat 2: pengguna (siswa, guru, admin)
-- ============================================================
CREATE TABLE pengguna (
  id_pengguna       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama              VARCHAR(100) NOT NULL,
  email             VARCHAR(150) NOT NULL,
  kata_sandi        VARCHAR(255) NOT NULL,           -- hasil password_hash() PHP, bukan sandi asli
  peran             ENUM('siswa','guru','admin') NOT NULL DEFAULT 'siswa',
  id_jenjang        INT UNSIGNED NULL,               -- khusus siswa
  kode_siswa        VARCHAR(12)  NULL,               -- khusus siswa, contoh LG-AB12CD
  status_akun       ENUM('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  alasan_nonaktif   TEXT NULL,
  status_verifikasi ENUM('menunggu','disetujui','perbaikan','ditolak') NULL,  -- khusus guru
  alasan_verifikasi TEXT NULL,                       -- alasan perbaikan / penolakan dari admin
  wajib_ganti_sandi TINYINT(1)   NOT NULL DEFAULT 0,
  tanggal_daftar    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_pengguna),
  UNIQUE KEY uk_pengguna_email (email),
  UNIQUE KEY uk_pengguna_kode_siswa (kode_siswa),
  KEY idx_pengguna_peran (peran),
  CONSTRAINT fk_pengguna_jenjang
    FOREIGN KEY (id_jenjang) REFERENCES jenjang(id_jenjang)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Data pendaftaran guru yang diperiksa admin
CREATE TABLE data_guru (
  id_pengguna   INT UNSIGNED NOT NULL,
  sekolah       VARCHAR(150) NOT NULL,
  no_hp         VARCHAR(30)  NOT NULL,
  keterangan    TEXT NULL,
  cek_identitas TINYINT(1) NOT NULL DEFAULT 0,
  cek_sekolah   TINYINT(1) NOT NULL DEFAULT 0,
  cek_kontak    TINYINT(1) NOT NULL DEFAULT 0,
  kelas_awal    JSON NULL,                           -- kelas pertama yang dibuat otomatis saat guru disetujui
  PRIMARY KEY (id_pengguna),
  CONSTRAINT fk_data_guru_pengguna
    FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Urutan buat 3: materi belajar (bergantung pada jenjang / elemen)
-- ============================================================
CREATE TABLE modul (
  id_modul    INT UNSIGNED NOT NULL AUTO_INCREMENT,
  kode_modul  VARCHAR(20)  NOT NULL,                 -- sd-1, smp-2, ... (id yang dipakai kode aplikasi)
  id_jenjang  INT UNSIGNED NOT NULL,
  judul       VARCHAR(150) NOT NULL,
  ringkasan   TEXT NOT NULL,                         -- menggantikan kolom "tujuan" pada ERD
  durasi      VARCHAR(30)  NOT NULL,                 -- contoh: 15 menit
  level       VARCHAR(30)  NOT NULL,                 -- Pemula / Dasar / Menengah
  ada_blok    TINYINT(1)   NOT NULL DEFAULT 0,       -- 1 = modul punya mode editor blok (modules.js: blok: true)
  trial       TINYINT(1)   NOT NULL DEFAULT 0,       -- 1 = modul percobaan yang boleh dibuka tamu (belum login)
  trial_unik  TINYINT(1)   GENERATED ALWAYS AS (IF(trial = 1, 1, NULL)) STORED,  -- NULL bila bukan trial
  materi      JSON NOT NULL,                         -- daftar paragraf (boleh berisi tag HTML dasar)
  kunci_keluaran JSON NOT NULL,                      -- baris keluaran yang diharapkan dari kode siswa
  urutan      INT UNSIGNED NOT NULL,
  PRIMARY KEY (id_modul),
  UNIQUE KEY uk_modul_kode (kode_modul),
  UNIQUE KEY uk_modul_urutan (id_jenjang, urutan),
  UNIQUE KEY uk_modul_trial (id_jenjang, trial_unik),   -- NULL boleh banyak, jadi hanya 1 trial per jenjang
  CHECK (urutan >= 1),
  CONSTRAINT fk_modul_jenjang
    FOREIGN KEY (id_jenjang) REFERENCES jenjang(id_jenjang)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Kode awal, solusi, dan petunjuk tiap bahasa pada sebuah modul
-- (menggantikan kolom kode_contoh pada ERD)
CREATE TABLE latihan_modul (
  id_modul    INT UNSIGNED NOT NULL,
  bahasa      ENUM('js','python') NOT NULL,          -- mode blok memakai kode js yang sama (tidak ada data blok per modul)
  kode_awal   MEDIUMTEXT NOT NULL,                   -- starter di modules.js
  kode_solusi MEDIUMTEXT NOT NULL,
  petunjuk    TEXT NULL,
  PRIMARY KEY (id_modul, bahasa),
  CONSTRAINT fk_latihan_modul
    FOREIGN KEY (id_modul) REFERENCES modul(id_modul)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE indikator_kurikulum (
  id_indikator      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_modul          INT UNSIGNED NOT NULL,
  kode_elemen       CHAR(2)      NOT NULL,           -- BK / LE / PP
  fase              VARCHAR(20)  NOT NULL,           -- Fase C / D / E
  deskripsi         TEXT NOT NULL,
  referensi_dokumen VARCHAR(255) NULL,               -- belum ada pada data aplikasi; boleh diisi kemudian
  PRIMARY KEY (id_indikator),
  KEY idx_indikator_modul (id_modul),
  CONSTRAINT fk_indikator_modul
    FOREIGN KEY (id_modul) REFERENCES modul(id_modul)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_indikator_elemen
    FOREIGN KEY (kode_elemen) REFERENCES elemen(kode_elemen)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Modul yang sudah diselesaikan siswa (lulus saat keluaran cocok dengan kunci)
CREATE TABLE progres_belajar (
  id_pengguna     INT UNSIGNED NOT NULL,
  id_modul        INT UNSIGNED NOT NULL,
  tanggal_selesai DATE NULL,
  PRIMARY KEY (id_pengguna, id_modul),
  CONSTRAINT fk_progres_pengguna
    FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_progres_modul
    FOREIGN KEY (id_modul) REFERENCES modul(id_modul)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Pengaturan konten oleh admin (padanan d.konten di frontend: ubahKonten / resetKonten).
-- Baris ada = konten diubah admin; hapus baris = "kembalikan ke bawaan" (nilai asli tetap di modul/indikator_kurikulum).
CREATE TABLE konten_modul (
  id_modul   INT UNSIGNED NOT NULL,
  id_admin   INT UNSIGNED NULL,
  judul      VARCHAR(150) NOT NULL,
  ringkasan  TEXT NOT NULL,
  durasi     VARCHAR(30)  NOT NULL,
  level      VARCHAR(30)  NOT NULL,
  diubah_pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_modul),
  CONSTRAINT fk_konten_modul_modul
    FOREIGN KEY (id_modul) REFERENCES modul(id_modul)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_konten_modul_admin
    FOREIGN KEY (id_admin) REFERENCES pengguna(id_pengguna)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE konten_modul_indikator (
  id_konten_indikator INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_modul    INT UNSIGNED NOT NULL,
  kode_elemen CHAR(2)      NOT NULL,
  fase        VARCHAR(20)  NOT NULL,
  deskripsi   TEXT NOT NULL,
  PRIMARY KEY (id_konten_indikator),
  KEY idx_konten_ind_modul (id_modul),
  CONSTRAINT fk_konten_ind_konten
    FOREIGN KEY (id_modul) REFERENCES konten_modul(id_modul)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_konten_ind_elemen
    FOREIGN KEY (kode_elemen) REFERENCES elemen(kode_elemen)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Urutan buat 4: kelas (bergantung pada pengguna / jenjang / elemen)
-- ============================================================
CREATE TABLE kelas (
  id_kelas       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_guru        INT UNSIGNED NOT NULL,
  nama_kelas     VARCHAR(100) NOT NULL,
  id_jenjang     INT UNSIGNED NOT NULL,
  kode_kelas     VARCHAR(12)  NOT NULL,              -- tampil sebagai "ID kelas"; 4-12 huruf/angka kapital
  kata_sandi_kelas VARCHAR(255) NOT NULL,            -- hash sandi kelas
  versi_sandi    INT UNSIGNED NOT NULL DEFAULT 1,    -- naik saat guru mengganti sandi kelas
  diarsipkan     TINYINT(1)   NOT NULL DEFAULT 0,    -- 1 = diarsipkan GURU: kelas hanya bisa dibaca semua orang
  tanggal_arsip  DATETIME NULL,
  tanggal_dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_kelas),
  UNIQUE KEY uk_kelas_kode (kode_kelas),
  KEY idx_kelas_guru (id_guru),
  CONSTRAINT fk_kelas_guru
    FOREIGN KEY (id_guru) REFERENCES pengguna(id_pengguna)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_kelas_jenjang
    FOREIGN KEY (id_jenjang) REFERENCES jenjang(id_jenjang)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Elemen kurikulum yang dipilih tiap kelas (minimal satu, dijaga oleh aplikasi)
CREATE TABLE kelas_elemen (
  id_kelas    INT UNSIGNED NOT NULL,
  kode_elemen CHAR(2)      NOT NULL,
  PRIMARY KEY (id_kelas, kode_elemen),
  CONSTRAINT fk_kelas_elemen_kelas
    FOREIGN KEY (id_kelas) REFERENCES kelas(id_kelas)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_kelas_elemen_elemen
    FOREIGN KEY (kode_elemen) REFERENCES elemen(kode_elemen)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE anggota_kelas (
  id_anggota     INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_kelas       INT UNSIGNED NOT NULL,
  id_siswa       INT UNSIGNED NOT NULL,
  status         ENUM('menunggu','aktif') NOT NULL DEFAULT 'menunggu',
  versi_sandi    INT UNSIGNED NOT NULL DEFAULT 1,    -- dibandingkan dengan kelas.versi_sandi untuk "masuk ulang"
  arsip_siswa    TINYINT(1)   NOT NULL DEFAULT 0,    -- 1 = siswa ini sudah naik jenjang; kelas jadi arsip UNTUK DIA saja
  tanggal_gabung DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_anggota),
  UNIQUE KEY uk_anggota (id_kelas, id_siswa),
  KEY idx_anggota_siswa (id_siswa),
  CONSTRAINT fk_anggota_kelas
    FOREIGN KEY (id_kelas) REFERENCES kelas(id_kelas)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_anggota_siswa
    FOREIGN KEY (id_siswa) REFERENCES pengguna(id_pengguna)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Urutan buat 5: tugas dan pengumpulan
-- ============================================================
CREATE TABLE tugas (
  id_tugas       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_kelas       INT UNSIGNED NOT NULL,
  judul          VARCHAR(200) NOT NULL,
  deskripsi      TEXT NULL,
  bahasa         ENUM('blok','js','python') NOT NULL,   -- SD = blok; SMP/SMA = js atau python
  kode_awal      MEDIUMTEXT NULL,                       -- kode awal (js/python)
  blok_awal      JSON NULL,                             -- susunan blok awal (SD)
  kunci_keluaran JSON NULL,                             -- keluaran yang diharapkan; TIDAK dikirim ke siswa
  tanggal_dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_tugas),
  KEY idx_tugas_kelas (id_kelas),
  CONSTRAINT fk_tugas_kelas
    FOREIGN KEY (id_kelas) REFERENCES kelas(id_kelas)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE pengumpulan_tugas (
  id_pengumpulan  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_tugas        INT UNSIGNED NOT NULL,
  id_siswa        INT UNSIGNED NOT NULL,
  kode            MEDIUMTEXT NOT NULL,                  -- kode jawaban siswa
  blok            JSON NULL,                            -- susunan blok jawaban (SD)
  keluaran        JSON NULL,                            -- hasil menjalankan kode
  lulus_otomatis  TINYINT(1) NULL,                      -- cocok dengan kunci? NULL = tugas tanpa kunci
  nilai           DECIMAL(5,2) NULL,                    -- diisi guru
  komentar        TEXT NULL,
  tanggal_kirim   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tanggal_dinilai DATETIME NULL,
  PRIMARY KEY (id_pengumpulan),
  UNIQUE KEY uk_pengumpulan (id_tugas, id_siswa),
  KEY idx_pengumpulan_siswa (id_siswa),
  CHECK (nilai IS NULL OR nilai BETWEEN 0 AND 100),
  CONSTRAINT fk_pengumpulan_tugas
    FOREIGN KEY (id_tugas) REFERENCES tugas(id_tugas)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_pengumpulan_siswa
    FOREIGN KEY (id_siswa) REFERENCES pengguna(id_pengguna)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Urutan buat 6: notifikasi dan log audit
-- ============================================================
-- Rekomendasi guru agar siswa naik jenjang; admin yang memutuskan
CREATE TABLE rekomendasi_jenjang (
  id_rekomendasi INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_siswa       INT UNSIGNED NOT NULL,
  id_guru        INT UNSIGNED NOT NULL,
  status         ENUM('menunggu','disetujui','ditolak') NOT NULL DEFAULT 'menunggu',
  catatan        TEXT NULL,
  tanggal_dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tanggal_putus  DATETIME NULL,
  PRIMARY KEY (id_rekomendasi),
  KEY idx_rekomendasi_status (status),
  CONSTRAINT fk_rekomendasi_siswa
    FOREIGN KEY (id_siswa) REFERENCES pengguna(id_pengguna)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_rekomendasi_guru
    FOREIGN KEY (id_guru) REFERENCES pengguna(id_pengguna)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE notifikasi (
  id_notifikasi INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_pengguna   INT UNSIGNED NOT NULL,
  teks          TEXT NOT NULL,
  waktu         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_notifikasi),
  KEY idx_notifikasi_pengguna (id_pengguna, waktu),
  CONSTRAINT fk_notifikasi_pengguna
    FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE log_audit (
  id_log     INT UNSIGNED NOT NULL AUTO_INCREMENT,
  waktu      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  id_admin   INT UNSIGNED NULL,                         -- NULL bila akun admin sudah dihapus
  nama_admin VARCHAR(100) NOT NULL,                     -- disalin agar riwayat tetap terbaca
  aksi       VARCHAR(100) NOT NULL,
  target     TEXT NULL,
  rincian    TEXT NULL,
  PRIMARY KEY (id_log),
  KEY idx_log_waktu (waktu),
  CONSTRAINT fk_log_admin
    FOREIGN KEY (id_admin) REFERENCES pengguna(id_pengguna)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SHOW TABLES;
