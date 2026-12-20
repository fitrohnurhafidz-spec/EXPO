# Rencana migrasi LesGo ke halaman PHP

## Tujuan dan batas

Halaman biasa akan dirender oleh PHP di server. Navigasi memakai URL seperti
`/siswa/kelas/12`, dan formulir mengirim `POST`, lalu server mengarahkan kembali
ke halaman dengan pola POST/Redirect/GET. Dua halaman yang membutuhkan editor
tetap memakai JavaScript:

- `/modul/:id` — editor kode/blok dan menjalankan kode.
- `/siswa/tugas/:id` — editor jawaban dan pengumpulan tugas.

Dokumen ini mengikuti keputusan teknis terbaru: API tetap berada di
`lesgo/api/lib.php`, halaman PHP memanggil `api_dispatch()` langsung, dan
halaman yang belum dimigrasi tetap tersedia di `/app/`.

## 1. Inventaris rute

`lesgo/api/lib.php` berisi helper, `LesGoApiError`, dan `api_dispatch()`.
`lesgo/api/index.php` hanya menangani permintaan JSON. Halaman PHP memanggil
`api_dispatch('nama.action', $data)` langsung dalam blok `try/catch`; jangan
membuat fungsi `aksi_*` atau menyalin query dan aturan bisnis ke halaman.

`header.php` dipakai oleh hampir semua halaman. Ia perlu membaca sesi, membuat
navigasi sesuai peran, menghapus notifikasi bila diperlukan, dan menyediakan
tombol keluar. Action globalnya `api_dispatch('auth.session', [])`,
`api_dispatch('notifications.delete', $data)` dan
`api_dispatch('auth.logout', [])`.

| Rute sekarang | Berkas PHP tujuan | Action `api_dispatch()` yang dipakai | Risiko |
|---|---|---|---|
| `/` | `pages/beranda.php` | `modules.list`, `progress.publicList` | Rendah — daftar modul dan progres baca saja. |
| `/modul/:id` | `pages/editor/modul.php` (shell PHP, editor tetap JS) | Editor API: `modules.list`, `progress.publicList`, `progress.complete` | Tinggi — jangan pindahkan eksekusi editor; pastikan JS memakai cookie sesi dan CSRF. |
| `/masuk` | `pages/auth/masuk.php` | `auth.login`, `auth.session` | Rendah — perhatian utama pada regenerasi sesi dan pengalihan peran. |
| `/daftar` | `pages/auth/daftar.php` | `auth.registerStudent`, `auth.registerTeacher` | Sedang — validasi dua peran, dan pendaftaran guru dapat menyimpan data kelas awal. |
| `/akun` | `pages/akun.php` | `auth.session`, `account.password`, `student.grade`, `notifications.delete` | Sedang — ganti sandi wajib, jenjang siswa, notifikasi, dan pesan kesalahan. |
| `/siswa` | `pages/siswa/index.php` | `student.classes` | Rendah — daftar kelas dan status keanggotaan. |
| `/siswa/gabung` | `pages/siswa/gabung.php` | `student.joinClass` | Sedang — salah sandi, sudah bergabung, menunggu, dan masuk ulang harus tetap dibedakan. |
| `/siswa/kelas/:id` | `pages/siswa/kelas.php` | `student.class`, `student.rejoinClass`, `student.leaveClass` | Tinggi — tampilan menunggu/aktif/masuk ulang bergantung pada status dan versi sandi kelas. |
| `/siswa/tugas/:id` | `pages/editor/tugas.php` (shell PHP, editor tetap JS) | Editor API: `student.task`, `student.submitTask` | Tinggi — editor, keluaran otomatis, dan pengumpulan tetap berjalan di JS. |
| `/guru` | `pages/guru/index.php` | `teacher.classes`, `teacher.resubmit` | Sedang — tampilan berbeda untuk menunggu, perbaikan, ditolak, dan disetujui. |
| `/guru/buat` | `pages/guru/buat.php` | `teacher.createClass` | Sedang — validasi jenjang, indikator, kode kelas, dan sandi. |
| `/guru/kelas/:id` | `pages/guru/kelas.php` | `teacher.class`, `teacher.approveMember`, `teacher.removeMember`, `teacher.kickMember`, `teacher.renameClass`, `teacher.classIndicators`, `teacher.classPassword`, `teacher.deleteClass`, `teacher.createTask`, `teacher.deleteTask`, `teacher.gradeSubmission` | Sangat tinggi — banyak tab, aksi tulis, dan relasi kelas/tugas/nilai. |
| `/admin` | `pages/admin/index.php` | `admin.summary`, `admin.teachers`, `admin.reviewTeacher`, `admin.users`, `admin.createAdmin`, `admin.userStatus`, `admin.resetPassword`, `admin.deleteUser`, `admin.classes`, `admin.deleteClass`, `admin.audit`, `admin.updateModuleContent`, `admin.resetModuleContent` | Sangat tinggi — banyak formulir, tab, aksi destruktif, audit, dan transaksi. |

Nama action di tabel adalah nilai string yang dikirim ke `api_dispatch()`, bukan
nama fungsi baru. Gunakan array `$data` yang sesuai dengan action dan metode HTTP
yang sudah dipakai klien API.

## 2. Satu sesi PHP untuk situs dan editor

### Hasil fondasi Tahap A

`api/lib.php` menyediakan `lesgo_start_session()` dan seluruh fungsi API.
Identitas pengguna tunggal disimpan di `$_SESSION['user_id']`. Login dan daftar
memanggil `session_regenerate_id(true)`; logout menghapus `user_id`.

Cookie `lesgo_session` memakai `HttpOnly`, `SameSite=Lax`, jalur aplikasi, dan
`Secure` saat HTTPS. `api/index.php`, halaman PHP, serta shell lama di `/app/`
memanggil `lesgo_start_session()` yang sama. Tidak ada lagi `api_session_key()`,
`$_SESSION['user_ids']`, `sessionToken()`, atau header `X-LesGo-Session`.

Token CSRF disimpan di `$_SESSION['csrf']`. Halaman menampilkan token pada meta
`csrf-token`; klien JavaScript mengirimkannya melalui `X-CSRF-Token`. Form PHP
mengirim token melalui `csrf_field()` sebagai input tersembunyi. Semua metode
selain `GET`, `HEAD`, dan `OPTIONS` wajib membawa token valid; jika tidak, server
mengembalikan 403 dengan pesan `Sesi formulir kedaluwarsa. Muat ulang halaman.`
Pemeriksaan Origin API yang sudah ada tetap dipakai.

Editor JS mengirim permintaan ke API pada origin yang sama dengan
`credentials: 'same-origin'`; browser mengirim cookie sesi secara otomatis.
Sesi tunggal berarti semua tab dalam satu browser memakai akun yang sama. Tes
harus menggunakan satu Playwright `BrowserContext` per peran (admin, guru,
siswa), bukan satu context untuk tiga akun.

## 3. Layout bersama dan CSS

Buat:

- `includes/header.php`: dokumen awal, meta tag, pemanggilan
  `assets/css/style.css`, logo, menu, status sesi/peran, dan pembuka `<main>`.
- `includes/footer.php`: penutup `<main>`, teks footer, pemuatan JavaScript yang
  memang diperlukan, dan penutup dokumen HTML.

Setiap halaman merender isi di antara kedua include tersebut. Menu halaman yang
sudah dimigrasi memakai tautan path, misalnya `/siswa`. Menu halaman yang belum
dimigrasi mengarah ke `/app/#/siswa` atau rute hash lama yang sesuai. Status
sukses/gagal setelah POST disimpan sebagai flash di sesi lalu ditampilkan di
halaman tujuan.

Pakai ulang `assets/css/style.css` tanpa mengubah nama kelas HTML. Salin kelas
yang sudah digunakan komponen saat ini, seperti `wrap`, `panel`, `btn`,
`btn-primary`, `text-muted`, `grid`, dan kelas header/footer. Hindari membuat
nama kelas baru bila kelas lama sudah memberi tampilan yang sama. Gunakan
helper URL aset dengan versi `filemtime()` seperti pola yang ada, dan escape
teks dinamis dengan `htmlspecialchars()`.

Semua form POST harus memvalidasi CSRF, memvalidasi ulang masukan di server, dan
memanggil `api_dispatch()` dalam `try/catch (LesGoApiError $e)`. Semua query
tetap memakai prepared statement PDO; jangan mengubah skema database. Setelah
berhasil, simpan pesan flash dan redirect ke URL GET agar refresh tidak
mengirim ulang formulir.

## 4. E2E setelah migrasi

Pertahankan teks label, tombol, pesan validasi, dan penanda halaman agar selector
berbasis aksesibilitas/teks tetap berguna, misalnya label `Email`, tombol `Masuk`,
serta judul `Halo, Budi`. Pilih penanda yang unik pada halaman tujuan; jangan
menunggu teks bantuan yang kebetulan sama.

Ganti pola URL hash:

- `**#/siswa` menjadi `**/siswa`
- `**#/akun` menjadi `**/akun`
- `**/siswa/kelas/*` tetap path, tanpa tanda `#`

Setelah submit, tunggu URL tujuan dan penanda unik, contohnya:
`wait_for_url("**/siswa")`, lalu `wait_for_selector("h1:has-text('Halo, Budi')")`.
Untuk respons validasi, tunggu pesan kesalahan yang spesifik. Untuk aksi dari
peran lain, reload atau buka ulang halaman agar data server-rendered dimuat
kembali; jangan mengandalkan `BroadcastChannel` untuk memperbarui HTML di tab
lain.

Pisahkan context Playwright per peran agar cookie sesi tunggal tidak saling
mengganti. Gunakan halaman/context yang sama untuk beberapa tab admin, beberapa
tab guru, atau beberapa tab siswa. Pertahankan skenario E2E untuk pendaftaran,
persetujuan, keanggotaan, tugas, penilaian, akun admin, dan audit. Untuk dua
halaman editor, terus uji bahwa editor JS mengirim cookie sesi ke API dan bahwa
hasil API serta bentuk JSON tetap sesuai.

## 5. Urutan kerja, risiko, dan pembagian tim

Urutan yang disarankan dari sederhana ke kompleks:

1. **Fondasi bersama (Tahap A)** — `api/lib.php`, penangan JSON tipis,
   `api_dispatch()`, sesi tunggal, CSRF, front controller, rewrite URL,
   `router.php`, layout bersama, flash, dan jalur legacy `/app/`. Uji satu GET,
   POST dengan/tanpa CSRF, login, logout, dan shell lama terlebih dahulu.
2. **Beranda `/`** — render daftar modul dan progres; risiko rendah.
3. **Masuk `/masuk`** — form login, sesi, redirect; risiko rendah.
4. **Daftar `/daftar`** — siswa dan guru; risiko sedang.
5. **Dashboard siswa `/siswa`** dan **gabung `/siswa/gabung`** — risiko rendah
   sampai sedang.
6. **Akun `/akun`** — ganti sandi, jenjang, notifikasi; risiko sedang.
7. **Dashboard guru `/guru`** dan **buat kelas `/guru/buat`** — risiko sedang.
8. **Kelas siswa `/siswa/kelas/:id`** — risiko tinggi.
9. **Kelas guru `/guru/kelas/:id`** — risiko sangat tinggi.
10. **Admin `/admin`** — risiko sangat tinggi; migrasikan per tab dan uji
    transaksi, audit, serta aksi hapus/reset satu per satu.
11. **Editor `/modul/:id` dan `/siswa/tugas/:id`** — tetap JS. Kerjakan hanya
    penyesuaian URL/shell dan autentikasi cookie, bukan penulisan ulang editor.

### Pembagian untuk tiga orang

- **Orang 1 — fondasi dan autentikasi:** front controller/rute, rewrite,
  sesi-cookie, CSRF, layout bersama, masuk, daftar, akun. Menetapkan action
  `api_dispatch()` dan bentuk data yang diperlukan untuk tiap halaman.
- **Orang 2 — belajar dan siswa:** beranda, dashboard siswa, gabung kelas,
  detail kelas siswa, serta penyesuaian shell/API cookie pada dua editor JS.
- **Orang 3 — guru dan admin:** dashboard guru, buat kelas, detail kelas guru,
  dan panel admin; pecah admin per tab agar mudah ditinjau.

Kerjakan fondasi lebih dahulu. Setelah kontrak sesi, layout, dan pemakaian
`api_dispatch()` disepakati, Orang 2 dan Orang 3 dapat bekerja paralel pada halaman masing-masing.
Sediakan satu tahap integrasi bersama untuk konflik rute, form POST, pesan flash,
dan E2E lintas peran.

### Bila waktu presentasi/pengerjaan sempit

Tunda migrasi `/admin`, `/guru/kelas/:id`, dan `/siswa/kelas/:id` terlebih
dahulu: semuanya memiliki banyak aksi dan peluang mengubah perilaku. Biarkan
sementara tetap melalui shell JavaScript sampai tersedia waktu untuk migrasi
dan E2E penuh. Jangan migrasikan `/modul/:id` atau `/siswa/tugas/:id` sebagai
halaman tanpa JavaScript; editor di kedua rute tersebut memang tetap JS.
