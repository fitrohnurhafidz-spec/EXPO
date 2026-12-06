# LesGo (HTML + CSS + JavaScript murni + PHP)

Konversi dari versi React/Vite/Tailwind. Tampilan dan alur sistem sama; hanya bahasanya yang diganti.
Tidak ada build: tanpa Node, npm, Vite, atau React.

## Menjalankan
- `php -S localhost:8000` di folder ini, lalu buka http://localhost:8000  (atau taruh folder di `htdocs` XAMPP).
- Butuh internet untuk: font Plus Jakarta Sans, editor kode (CodeMirror 5), editor blok SD (Blockly), dan Python (Pyodide).
  Alamat pustaka ada di `assets/js/config.js`; ganti ke salinan lokal untuk mode offline.

## Struktur
- `index.php` — shell HTML (memuat CSS dan `assets/js/app.js`).
- `assets/css/style.css` — CSS biasa (hasil kompilasi Tailwind versi lama, nama kelas sama) + gaya editor.
- `assets/js/app.js` — router hash (#/siswa/kelas/...) dan aturan akses per peran.
- `assets/js/lib/vdom.js` — mesin tampilan mini pengganti React (fokus dan isi input tidak hilang saat data berubah).
- `assets/js/pages/`, `components/`, `lib/` — halaman, komponen, utilitas (nama berkas mengikuti versi React).
- `assets/js/api/` dan `data/` — lapisan data demo (localStorage) dan modul belajar; isinya sama dengan versi React.
- `api/koneksi.php` — kerangka koneksi MySQL (PDO) untuk tahap berikutnya; belum dipakai.

## Mode demo dan rencana MySQL
Data akun/kelas/tugas masih disimpan di localStorage (`assets/js/api/db.js`), persis seperti sebelumnya.
Admin demo: admin@lesgo.id / admin123 (wajib diganti saat pertama masuk). Hash password demo BUKAN pengaman.

Saat pindah ke MySQL: buat endpoint PHP (mis. `api/masuk.php`) memakai `pdo()` dari `api/koneksi.php`,
lalu ganti isi `assets/js/api/index.js` dengan `fetch()` ke endpoint itu. Nama fungsi dan pesan galat dipertahankan,
jadi halaman tidak perlu diubah. Daftar endpoint yang disarankan sama dengan README versi React
(POST /auth/login, GET /classes, PATCH /memberships/:id, dst.). Di sisi server wajib: password di-hash (`password_hash`),
sesi/token, pembatasan akses per peran, dan kunci jawaban tidak dikirim ke siswa.

## Catatan teknis
- Editor kode memakai CodeMirror 5 (CodeMirror 6 tidak punya build skrip biasa); gayanya disesuaikan di `style.css`.
  Bila pustaka gagal dimuat, editor berubah menjadi kotak teks biasa dan editor blok menampilkan pesan.
- Cache-busting `?v=` hanya untuk berkas yang ditautkan di `index.php`; setelah mengubah modul JS lain, muat ulang paksa (Ctrl+F5).

## Catatan perubahan terbaru
- "Kode kelas" kini bernama **ID kelas**. Di penyimpanan data tetap bernama `kode` agar data demo lama tetap terbaca.
- ID kelas tidak tampil di akun siswa maupun di daftar kelas guru; guru melihatnya hanya di tab **Pengaturan** kelas. API siswa tidak lagi mengirim ID kelas.
- Pendaftaran guru tidak lagi meminta NIP/NUPTK (data lama yang sudah berisi NIP tetap tampil di verifikasi admin).
- Guru dapat mengubah nama kelas (tab Pengaturan). Nama dan isi soal/materi tidak bisa diubah setelah dibuat (hanya dihapus).
- Dashboard siswa dan guru kini punya kartu **+**: siswa menuju halaman `#/siswa/gabung` (masuk kelas), guru menuju `#/guru/buat` (buat kelas). Kode identitas dan jenjang siswa dipindah ke halaman **Akun**.
- Editor blok (SD): scrollbar utama dimatikan (area kerja digeser dengan drag), gambar Blockly diambil dari paket yang sama (`media/`), dan CSS menghormati atribut `display="none"` Blockly agar scrollbar flyout tidak tertinggal.
- Tampilan responsif untuk HP dan tablet: menu hamburger di bawah 1024px (`components/layout.js`), tab yang bisa digeser, tabel yang menggulir ke samping, dan grid yang menyesuaikan lebar layar. Aturannya ada di bagian **RESPONSIF** paling bawah `assets/css/style.css`.
- Responsif tahap 2 (laptop, tablet, HP; semua halaman siswa, guru, admin, dan publik): tabel (log audit, pengguna, kelas admin, siswa dan penilaian guru) tampil sebagai **kartu** di bawah 768px sehingga tidak perlu digeser ke samping. Label tiap sel diisi otomatis dari judul kolom oleh `assets/js/lib/tabel.js` (dipasang di `app.js`), jadi tabel baru ikut tanpa perubahan di halaman. Aturan CSS ada di bagian **RESPONSIF TAHAP 2** paling bawah `style.css`. Tautan kembali dan logo juga diperbesar untuk layar sentuh.
