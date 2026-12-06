/* Lapisan API LesGo. Setiap fungsi async dan melempar Error berpesan Indonesia.
 * Padanan endpoint REST untuk backend Express ada di README. */
import { baca, simpan, uid, hash, kodeAcak, sekarang, sesiId, setSesi } from './db.js';
import { ELEMEN, MODUL } from '../data/modules.js';

const gagal = (m) => { throw new Error(m); };
const t = (s) => String(s ?? '').trim();
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const JENJANG = ['sd', 'smp', 'sma'];
const INDIKATOR = Object.keys(ELEMEN);
function cekIndikator(daftar) {
  const ind = [...new Set(Array.isArray(daftar) ? daftar : [])];
  if (!ind.length || !ind.every((x) => INDIKATOR.includes(x))) gagal('Pilih minimal satu indikator kurikulum.');
  return INDIKATOR.filter((x) => ind.includes(x)); // urutan tetap
}
const publik = (u) => { if (!u) return null; const { pw, ...r } = u; return r; };

export function sesiUser() {
  const id = sesiId();
  const u = id ? baca().users.find((x) => x.id === id) : null;
  return u && !u.nonaktif ? publik(u) : null;
}
function butuh(d, role) {
  const u = d.users.find((x) => x.id === sesiId());
  if (!u) gagal('Silakan masuk terlebih dahulu.');
  if (u.nonaktif) gagal('Akun dinonaktifkan. Hubungi admin.');
  if (role && u.role !== role) gagal('Kamu tidak punya akses ke fitur ini.');
  if (role === 'guru' && u.status !== 'disetujui') gagal('Akun guru belum disetujui admin.');
  return u;
}
function notif(d, userId, teks) {
  const u = d.users.find((x) => x.id === userId);
  if (u) u.notif = [...(u.notif || []), { id: uid(), teks, waktu: sekarang() }];
}
function cekKodeKelas(d, kode) {
  if (!/^[A-Z0-9]{4,12}$/.test(kode)) gagal('ID kelas 4–12 karakter, hanya huruf dan angka.');
  if (d.kelas.some((k) => k.kode === kode)) gagal('ID kelas sudah dipakai. Coba ID lain.');
}
function bikinKelas(d, guruId, { nama, jenjang, indikator, kode, pw, pwHash }) {
  nama = t(nama); kode = t(kode).toUpperCase(); pw = t(pw);
  if (!nama) gagal('Nama kelas wajib diisi.');
  if (!JENJANG.includes(jenjang)) gagal('Pilih jenjang kelas: SD, SMP, atau SMA.');
  const ind = cekIndikator(indikator);
  cekKodeKelas(d, kode);
  if (!pwHash && pw.length < 4) gagal('Password kelas minimal 4 karakter.');
  const k = { id: uid(), guruId, nama, jenjang, indikator: ind, kode, pw: pwHash || hash(pw), pwVersi: 1, dibuat: sekarang() };
  d.kelas.push(k);
  return k;
}
const aktifValid = (a, k) => a && a.status === 'aktif' && a.pwVersi === k.pwVersi;

/* ---------------- Autentikasi ---------------- */
export async function daftarSiswa({ nama, email, pw, jenjang }) {
  const d = baca();
  nama = t(nama); email = t(email).toLowerCase(); pw = t(pw);
  if (!nama) gagal('Nama wajib diisi.');
  if (!emailOk(email)) gagal('Format email tidak valid.');
  if (pw.length < 6) gagal('Password minimal 6 karakter.');
  if (!JENJANG.includes(jenjang)) gagal('Pilih satu jenjang: SD, SMP, atau SMA.');
  if (d.users.some((u) => u.email === email)) gagal('Email sudah terdaftar.');
  let kodeSiswa;
  do { kodeSiswa = 'LG-' + kodeAcak(6); } while (d.users.some((u) => u.kodeSiswa === kodeSiswa));
  const u = { id: uid(), role: 'siswa', nama, email, pw: hash(pw), jenjang, kodeSiswa, notif: [], dibuat: sekarang() };
  d.users.push(u); simpan(d); setSesi(u.id);
  return publik(u);
}

export async function daftarGuru({ nama, email, pw, sekolah, hp, keterangan, kelasAwal }) {
  const d = baca();
  nama = t(nama); email = t(email).toLowerCase(); pw = t(pw);
  if (!nama || !t(sekolah) || !t(hp)) gagal('Nama, sekolah, dan nomor HP wajib diisi.');
  if (!emailOk(email)) gagal('Format email tidak valid.');
  if (pw.length < 6) gagal('Password minimal 6 karakter.');
  if (d.users.some((u) => u.email === email)) gagal('Email sudah terdaftar.');
  let awal = null;
  if (kelasAwal && (t(kelasAwal.nama) || t(kelasAwal.kode) || t(kelasAwal.pw))) {
    const kd = t(kelasAwal.kode).toUpperCase();
    if (!t(kelasAwal.nama)) gagal('Nama kelas pertama wajib diisi.');
    if (!JENJANG.includes(kelasAwal.jenjang)) gagal('Pilih jenjang untuk kelas pertama.');
    const indAwal = cekIndikator(kelasAwal.indikator);
    cekKodeKelas(d, kd);
    if (t(kelasAwal.pw).length < 4) gagal('Password kelas minimal 4 karakter.');
    awal = { nama: t(kelasAwal.nama), jenjang: kelasAwal.jenjang, indikator: indAwal, kode: kd, pwHash: hash(t(kelasAwal.pw)) };
  }
  const u = { id: uid(), role: 'guru', nama, email, pw: hash(pw), status: 'menunggu', notif: [], dibuat: sekarang(),
    verifikasi: { sekolah: t(sekolah), hp: t(hp), keterangan: t(keterangan) }, kelasAwal: awal };
  d.users.push(u); simpan(d); setSesi(u.id);
  return publik(u);
}

export async function masuk({ email, pw }) {
  const d = baca();
  const u = d.users.find((x) => x.email === t(email).toLowerCase());
  if (!u || u.pw !== hash(t(pw))) gagal('Email atau password salah.');
  if (u.nonaktif) gagal('Akun ini dinonaktifkan' + (u.alasanNonaktif ? ': ' + u.alasanNonaktif : '') + '. Hubungi admin.');
  setSesi(u.id);
  return publik(u);
}
export async function keluar() { setSesi(null); }
export async function hapusNotif(id) {
  const d = baca(); const u = butuh(d);
  u.notif = (u.notif || []).filter((n) => n.id !== id); simpan(d);
}

/* ---------------- Siswa ---------------- */
export async function ubahJenjang(jenjang) {
  const d = baca(); const u = butuh(d, 'siswa');
  if (!JENJANG.includes(jenjang)) gagal('Pilih satu jenjang: SD, SMP, atau SMA.');
  u.jenjang = jenjang; simpan(d);
}

export async function gabungKelas({ kode, pw }) {
  const d = baca(); const u = butuh(d, 'siswa');
  const k = d.kelas.find((x) => x.kode === t(kode).toUpperCase());
  if (!k || k.pw !== hash(t(pw))) gagal('ID kelas atau password salah.');
  const a = d.anggota.find((x) => x.kelasId === k.id && x.siswaId === u.id);
  if (a) {
    if (a.status === 'menunggu') gagal('Permintaanmu sudah dikirim. Tunggu persetujuan guru.');
    if (a.pwVersi === k.pwVersi) gagal('Kamu sudah berada di kelas ini.');
    a.pwVersi = k.pwVersi; simpan(d);
    return { status: 'aktif', pesan: `Berhasil masuk ulang ke kelas ${k.nama}.` };
  }
  d.anggota.push({ id: uid(), kelasId: k.id, siswaId: u.id, status: 'menunggu', pwVersi: k.pwVersi, waktu: sekarang() });
  simpan(d);
  return { status: 'menunggu', pesan: `Permintaan masuk ke kelas ${k.nama} dikirim. Tunggu persetujuan guru.` };
}

export async function masukUlang({ kelasId, pw }) {
  const d = baca(); const u = butuh(d, 'siswa');
  const k = d.kelas.find((x) => x.id === kelasId);
  const a = k && d.anggota.find((x) => x.kelasId === k.id && x.siswaId === u.id);
  if (!a) gagal('Kelas tidak ditemukan.');
  if (k.pw !== hash(t(pw))) gagal('Password kelas salah.');
  a.pwVersi = k.pwVersi; simpan(d);
}

export async function keluarKelas(kelasId) {
  const d = baca(); const u = butuh(d, 'siswa');
  d.anggota = d.anggota.filter((a) => !(a.kelasId === kelasId && a.siswaId === u.id));
  simpan(d);
}

export async function kelasSiswa() {
  const d = baca(); const u = butuh(d, 'siswa');
  return d.anggota.filter((a) => a.siswaId === u.id).map((a) => {
    const k = d.kelas.find((x) => x.id === a.kelasId);
    if (!k) return null;
    return { kelasId: k.id, nama: k.nama, jenjang: k.jenjang, indikator: k.indikator, guru: d.users.find((x) => x.id === k.guruId)?.nama || '-',
      status: a.status, masukUlang: a.status === 'aktif' && a.pwVersi !== k.pwVersi };
  }).filter(Boolean);
}

export async function detailKelasSiswa(kelasId) {
  const d = baca(); const u = butuh(d, 'siswa');
  const k = d.kelas.find((x) => x.id === kelasId);
  const a = k && d.anggota.find((x) => x.kelasId === k.id && x.siswaId === u.id);
  if (!a) return null;
  const info = { id: k.id, nama: k.nama, jenjang: k.jenjang, indikator: k.indikator, guru: d.users.find((x) => x.id === k.guruId)?.nama || '-' };
  if (a.status === 'menunggu') return { kelas: info, status: 'menunggu', tugas: [] };
  if (!aktifValid(a, k)) return { kelas: info, status: 'masukUlang', tugas: [] };
  const tugas = d.tugas.filter((x) => x.kelasId === k.id).map((x) => ({
    ...x, kumpul: d.kumpul.find((c) => c.tugasId === x.id && c.siswaId === u.id) || null }));
  return { kelas: info, status: 'aktif', tugas };
}

export async function detailTugasSiswa(tugasId) {
  const d = baca(); const u = butuh(d, 'siswa');
  const tg = d.tugas.find((x) => x.id === tugasId);
  const k = tg && d.kelas.find((x) => x.id === tg.kelasId);
  if (!k || !aktifValid(d.anggota.find((x) => x.kelasId === k.id && x.siswaId === u.id), k)) return null;
  const { expected, ...aman } = tg; // kunci jawaban tidak dikirim ke siswa
  return { tugas: { ...aman, adaKunci: !!(expected && expected.length) }, kelasNama: k.nama,
    kumpul: d.kumpul.find((c) => c.tugasId === tg.id && c.siswaId === u.id) || null };
}

export async function kumpulkan({ tugasId, kode, blok, output }) {
  const d = baca(); const u = butuh(d, 'siswa');
  const tg = d.tugas.find((x) => x.id === tugasId);
  const k = tg && d.kelas.find((x) => x.id === tg.kelasId);
  if (!k || !aktifValid(d.anggota.find((x) => x.kelasId === k.id && x.siswaId === u.id), k)) gagal('Kamu tidak punya akses ke tugas ini.');
  let c = d.kumpul.find((x) => x.tugasId === tugasId && x.siswaId === u.id);
  if (c && c.nilai != null) gagal('Tugas sudah dinilai guru dan tidak bisa diubah lagi.');
  if (tg.bahasa === 'blok' && !(blok && blok.blocks)) gagal('Susun minimal satu blok sebelum mengumpulkan.');
  const keluaran = Array.isArray(output) ? output.map(String) : [];
  const otomatis = tg.expected && tg.expected.length
    ? keluaran.length === tg.expected.length && keluaran.every((b, i) => b.trim() === tg.expected[i]) : null;
  const baru = { id: c?.id || uid(), tugasId, siswaId: u.id, kode: String(kode), blok: tg.bahasa === 'blok' ? blok : null, output: keluaran, otomatis,
    nilai: null, komentar: '', waktu: sekarang() };
  d.kumpul = d.kumpul.filter((x) => x.id !== baru.id); d.kumpul.push(baru); simpan(d);
  return baru;
}

/* ---------------- Guru ---------------- */
export async function buatKelas(data) {
  const d = baca(); const u = butuh(d, 'guru');
  const k = bikinKelas(d, u.id, data); simpan(d);
  return k.id;
}

export async function kelasGuru() {
  const d = baca(); const u = butuh(d, 'guru');
  return d.kelas.filter((k) => k.guruId === u.id).map((k) => {
    const ag = d.anggota.filter((a) => a.kelasId === k.id);
    return { id: k.id, nama: k.nama, jenjang: k.jenjang, indikator: k.indikator, aktif: ag.filter((a) => a.status === 'aktif').length,
      menunggu: ag.filter((a) => a.status === 'menunggu').length, tugas: d.tugas.filter((x) => x.kelasId === k.id).length };
  });
}

export async function kelasLengkap(kelasId) {
  const d = baca(); const u = butuh(d, 'guru');
  const k = d.kelas.find((x) => x.id === kelasId && x.guruId === u.id);
  if (!k) return null;
  const siswa = (a) => { const s = d.users.find((x) => x.id === a.siswaId) || {};
    return { anggotaId: a.id, siswaId: a.siswaId, nama: s.nama, email: s.email, jenjang: s.jenjang, kodeSiswa: s.kodeSiswa,
      waktu: a.waktu, masukUlang: a.status === 'aktif' && a.pwVersi !== k.pwVersi }; };
  const ag = d.anggota.filter((a) => a.kelasId === k.id);
  const tugas = d.tugas.filter((x) => x.kelasId === k.id);
  return { kelas: { id: k.id, nama: k.nama, jenjang: k.jenjang, indikator: k.indikator, kode: k.kode },
    aktif: ag.filter((a) => a.status === 'aktif').map(siswa),
    menunggu: ag.filter((a) => a.status === 'menunggu').map(siswa),
    tugas, kumpul: d.kumpul.filter((c) => tugas.some((x) => x.id === c.tugasId)) };
}

function milikGuru(d, u, anggotaId) {
  const a = d.anggota.find((x) => x.id === anggotaId);
  const k = a && d.kelas.find((x) => x.id === a.kelasId && x.guruId === u.id);
  if (!k) gagal('Data tidak ditemukan.');
  return { a, k };
}
export async function setujuiSiswa(anggotaId) {
  const d = baca(); const u = butuh(d, 'guru'); const { a, k } = milikGuru(d, u, anggotaId);
  a.status = 'aktif'; a.pwVersi = k.pwVersi; notif(d, a.siswaId, `Kamu disetujui masuk ke kelas ${k.nama}.`); simpan(d);
}
export async function tolakSiswa(anggotaId) {
  const d = baca(); const u = butuh(d, 'guru'); const { a, k } = milikGuru(d, u, anggotaId);
  d.anggota = d.anggota.filter((x) => x.id !== a.id); notif(d, a.siswaId, `Permintaan masuk ke kelas ${k.nama} tidak disetujui.`); simpan(d);
}
export async function keluarkanSiswa(anggotaId) {
  const d = baca(); const u = butuh(d, 'guru'); const { a, k } = milikGuru(d, u, anggotaId);
  d.anggota = d.anggota.filter((x) => x.id !== a.id); notif(d, a.siswaId, `Kamu dikeluarkan dari kelas ${k.nama}.`); simpan(d);
}

export async function resetPasswordKelas({ kelasId, pw }) {
  const d = baca(); const u = butuh(d, 'guru');
  const k = d.kelas.find((x) => x.id === kelasId && x.guruId === u.id);
  if (!k) gagal('Kelas tidak ditemukan.');
  if (t(pw).length < 4) gagal('Password kelas minimal 4 karakter.');
  k.pw = hash(t(pw)); k.pwVersi += 1;
  d.anggota.filter((a) => a.kelasId === k.id && a.status === 'aktif')
    .forEach((a) => notif(d, a.siswaId, `Password kelas ${k.nama} diganti guru. Masuk ulang dengan password baru; datamu tetap aman.`));
  simpan(d);
}

export async function ubahNamaKelas({ kelasId, nama }) {
  const d = baca(); const u = butuh(d, 'guru');
  const k = d.kelas.find((x) => x.id === kelasId && x.guruId === u.id);
  if (!k) gagal('Kelas tidak ditemukan.');
  if (!t(nama)) gagal('Nama kelas wajib diisi.');
  k.nama = t(nama); simpan(d);
}

export async function ubahIndikatorKelas({ kelasId, indikator }) {
  const d = baca(); const u = butuh(d, 'guru');
  const k = d.kelas.find((x) => x.id === kelasId && x.guruId === u.id);
  if (!k) gagal('Kelas tidak ditemukan.');
  k.indikator = cekIndikator(indikator); simpan(d);
}

export async function hapusKelas(kelasId) {
  const d = baca(); const u = butuh(d, 'guru');
  const k = d.kelas.find((x) => x.id === kelasId && x.guruId === u.id);
  if (!k) gagal('Kelas tidak ditemukan.');
  hapusKelasData(d, k, 'dihapus oleh guru');
  simpan(d);
}

export async function buatTugas({ kelasId, judul, deskripsi, bahasa, starter, starterBlok, expected }) {
  const d = baca(); const u = butuh(d, 'guru');
  const k = d.kelas.find((x) => x.id === kelasId && x.guruId === u.id);
  if (!k) gagal('Kelas tidak ditemukan.');
  if (!t(judul)) gagal('Judul soal wajib diisi.');
  const sd = k.jenjang === 'sd';
  if (!sd && !['js', 'python'].includes(bahasa)) gagal('Pilih bahasa: JavaScript atau Python.');
  const kunci = String(expected || '').split('\n').map((s) => s.trim()).filter(Boolean);
  d.tugas.push({ id: uid(), kelasId, judul: t(judul), deskripsi: t(deskripsi), bahasa: sd ? 'blok' : bahasa,
    starter: sd ? '' : String(starter || ''), starterBlok: sd && starterBlok && starterBlok.blocks ? starterBlok : null,
    expected: kunci, dibuat: sekarang() });
  simpan(d);
}
export async function hapusTugas(tugasId) {
  const d = baca(); const u = butuh(d, 'guru');
  const tg = d.tugas.find((x) => x.id === tugasId);
  if (!tg || !d.kelas.some((k) => k.id === tg.kelasId && k.guruId === u.id)) gagal('Soal tidak ditemukan.');
  d.kumpul = d.kumpul.filter((c) => c.tugasId !== tugasId); d.tugas = d.tugas.filter((x) => x.id !== tugasId); simpan(d);
}
export async function beriNilai({ kumpulId, nilai, komentar }) {
  const d = baca(); const u = butuh(d, 'guru');
  const c = d.kumpul.find((x) => x.id === kumpulId);
  const tg = c && d.tugas.find((x) => x.id === c.tugasId);
  if (!tg || !d.kelas.some((k) => k.id === tg.kelasId && k.guruId === u.id)) gagal('Pengumpulan tidak ditemukan.');
  const n = Number(nilai);
  if (nilai === '' || !Number.isFinite(n) || n < 0 || n > 100) gagal('Nilai harus berupa angka 0–100.');
  c.nilai = n; c.komentar = t(komentar); c.dinilaiPada = sekarang(); simpan(d);
}

/* ---------------- Akun (semua peran) ---------------- */
export async function ubahPassword({ lama, baru, ulang }) {
  const d = baca(); const u = butuh(d);
  if (u.pw !== hash(t(lama))) gagal('Password saat ini salah.');
  if (t(baru).length < 6) gagal('Password baru minimal 6 karakter.');
  if (t(baru) === t(lama)) gagal('Password baru harus berbeda dari yang lama.');
  if (t(baru) !== t(ulang)) gagal('Ulangi password baru dengan tepat sama.');
  u.pw = hash(t(baru)); u.wajibGantiPw = false; simpan(d);
}

export async function ajukanUlangGuru({ sekolah, hp, keterangan }) {
  const d = baca(); const u = d.users.find((x) => x.id === sesiId());
  if (!u || u.role !== 'guru' || u.status !== 'perbaikan') gagal('Pengajuan ulang hanya untuk akun yang diminta memperbaiki data.');
  if (!t(sekolah) || !t(hp)) gagal('Sekolah dan nomor HP wajib diisi.');
  u.verifikasi = { sekolah: t(sekolah), hp: t(hp), keterangan: t(keterangan) };
  u.status = 'menunggu'; simpan(d);
}

/* ---------------- Admin ---------------- */
function catat(d, admin, aksi, target, rincian = '') {
  d.audit.unshift({ id: uid(), waktu: sekarang(), admin: admin.nama, aksi, target, rincian });
  d.audit = d.audit.slice(0, 500);
}
function hapusKelasData(d, k, alasan) {
  const idTugas = d.tugas.filter((x) => x.kelasId === k.id).map((x) => x.id);
  d.anggota.filter((a) => a.kelasId === k.id).forEach((a) => notif(d, a.siswaId, `Kelas ${k.nama} ${alasan}. Kamu otomatis keluar dari kelas.`));
  d.anggota = d.anggota.filter((a) => a.kelasId !== k.id);
  d.kumpul = d.kumpul.filter((c) => !idTugas.includes(c.tugasId));
  d.tugas = d.tugas.filter((x) => x.kelasId !== k.id);
  d.kelas = d.kelas.filter((x) => x.id !== k.id);
}
function targetUser(d, admin, id, bolehDiri = false) {
  const u = d.users.find((x) => x.id === id);
  if (!u) gagal('Akun tidak ditemukan.');
  if (!bolehDiri && u.id === admin.id) gagal('Kamu tidak bisa melakukan ini pada akunmu sendiri.');
  return u;
}

export async function ringkasanAdmin() {
  const d = baca(); butuh(d, 'admin');
  const guru = d.users.filter((u) => u.role === 'guru');
  return { guruMenunggu: guru.filter((g) => g.status === 'menunggu').length, guruDisetujui: guru.filter((g) => g.status === 'disetujui').length,
    guruPerbaikan: guru.filter((g) => g.status === 'perbaikan').length, guruDitolak: guru.filter((g) => g.status === 'ditolak').length,
    siswa: d.users.filter((u) => u.role === 'siswa').length, admin: d.users.filter((u) => u.role === 'admin').length,
    nonaktif: d.users.filter((u) => u.nonaktif).length, kelas: d.kelas.length, tugas: d.tugas.length, kumpul: d.kumpul.length };
}

export async function daftarGuruAdmin() {
  const d = baca(); butuh(d, 'admin');
  return d.users.filter((u) => u.role === 'guru').map(publik).sort((a, b) => b.dibuat.localeCompare(a.dibuat));
}

export async function daftarPengguna() {
  const d = baca(); butuh(d, 'admin');
  return d.users.map((u) => ({ ...publik(u), jmlKelas: u.role === 'guru' ? d.kelas.filter((k) => k.guruId === u.id).length
    : u.role === 'siswa' ? d.anggota.filter((a) => a.siswaId === u.id).length : 0 })).sort((a, b) => b.dibuat.localeCompare(a.dibuat));
}

export async function daftarKelasAdmin() {
  const d = baca(); butuh(d, 'admin');
  return d.kelas.map((k) => ({ id: k.id, nama: k.nama, kode: k.kode, jenjang: k.jenjang, indikator: k.indikator,
    guru: d.users.find((u) => u.id === k.guruId)?.nama || '-', dibuat: k.dibuat,
    aktif: d.anggota.filter((a) => a.kelasId === k.id && a.status === 'aktif').length,
    menunggu: d.anggota.filter((a) => a.kelasId === k.id && a.status === 'menunggu').length,
    tugas: d.tugas.filter((x) => x.kelasId === k.id).length }));
}

/* aksi: setuju | perbaikan | tolak | buka (buka kembali pengajuan yang ditolak) */
export async function putuskanGuru({ id, aksi, cek, alasan }) {
  const d = baca(); const adm = butuh(d, 'admin');
  const g = d.users.find((u) => u.id === id && u.role === 'guru');
  if (!g) gagal('Akun guru tidak ditemukan.');
  if (aksi === 'setuju') {
    if (!cek || !cek.identitas || !cek.sekolah || !cek.kontak) gagal('Centang ketiga verifikasi sebelum menyetujui.');
    g.status = 'disetujui'; g.alasan = ''; g.cek = cek;
    if (g.kelasAwal) { try { bikinKelas(d, g.id, g.kelasAwal); } catch { notif(d, g.id, 'Kelas pertama tidak dibuat karena ID kelas sudah dipakai. Buat kelas dari dashboard.'); } g.kelasAwal = null; }
    notif(d, g.id, 'Akun gurumu disetujui. Selamat mengajar!');
    catat(d, adm, 'Setujui guru', g.nama, `Verifikasi: identitas, sekolah, kontak (${g.verifikasi.sekolah})`);
  } else if (aksi === 'perbaikan') {
    if (!t(alasan)) gagal('Tulis data apa yang perlu diperbaiki.');
    g.status = 'perbaikan'; g.alasan = t(alasan); notif(d, g.id, 'Admin meminta perbaikan data pendaftaranmu: ' + t(alasan));
    catat(d, adm, 'Minta perbaikan data guru', g.nama, t(alasan));
  } else if (aksi === 'tolak') {
    if (!t(alasan)) gagal('Tulis alasan penolakan.');
    g.status = 'ditolak'; g.alasan = t(alasan); notif(d, g.id, 'Pendaftaran gurumu ditolak: ' + t(alasan));
    catat(d, adm, 'Tolak guru', g.nama, t(alasan));
  } else if (aksi === 'buka') {
    if (g.status !== 'ditolak') gagal('Hanya pengajuan yang ditolak yang bisa dibuka kembali.');
    g.status = 'menunggu'; notif(d, g.id, 'Pengajuanmu dibuka kembali dan menunggu verifikasi.');
    catat(d, adm, 'Buka kembali pengajuan guru', g.nama);
  } else gagal('Aksi tidak dikenal.');
  simpan(d);
}

export async function nonaktifkanUser({ id, alasan }) {
  const d = baca(); const adm = butuh(d, 'admin'); const u = targetUser(d, adm, id);
  if (!t(alasan)) gagal('Tulis alasan penonaktifan.');
  u.nonaktif = true; u.alasanNonaktif = t(alasan);
  catat(d, adm, 'Nonaktifkan akun', `${u.nama} (${u.role})`, t(alasan)); simpan(d);
}
export async function aktifkanUser(id) {
  const d = baca(); const adm = butuh(d, 'admin'); const u = targetUser(d, adm, id);
  u.nonaktif = false; u.alasanNonaktif = '';
  catat(d, adm, 'Aktifkan akun', `${u.nama} (${u.role})`); simpan(d);
}

export async function hapusUser(id) {
  const d = baca(); const adm = butuh(d, 'admin'); const u = targetUser(d, adm, id);
  if (u.role === 'guru') d.kelas.filter((k) => k.guruId === u.id).forEach((k) => hapusKelasData(d, k, 'dihapus karena akun guru dihapus admin'));
  if (u.role === 'siswa') {
    d.anggota = d.anggota.filter((a) => a.siswaId !== u.id);
    d.kumpul = d.kumpul.filter((c) => c.siswaId !== u.id);
  }
  d.users = d.users.filter((x) => x.id !== u.id);
  catat(d, adm, 'Hapus akun', `${u.nama} (${u.role})`, u.email); simpan(d);
}

/* Demo: admin menetapkan password sementara. Produksi: kirim tautan reset lewat email. */
export async function resetPasswordUser({ id, pwBaru }) {
  const d = baca(); const adm = butuh(d, 'admin'); const u = targetUser(d, adm, id);
  if (t(pwBaru).length < 6) gagal('Password sementara minimal 6 karakter.');
  u.pw = hash(t(pwBaru)); u.wajibGantiPw = true;
  catat(d, adm, 'Reset password akun', `${u.nama} (${u.role})`, 'Pengguna wajib menggantinya saat masuk'); simpan(d);
}

export async function tambahAdmin({ nama, email, pw }) {
  const d = baca(); const adm = butuh(d, 'admin');
  nama = t(nama); email = t(email).toLowerCase();
  if (!nama) gagal('Nama wajib diisi.');
  if (!emailOk(email)) gagal('Format email tidak valid.');
  if (t(pw).length < 6) gagal('Password sementara minimal 6 karakter.');
  if (d.users.some((u) => u.email === email)) gagal('Email sudah terdaftar.');
  d.users.push({ id: uid(), role: 'admin', nama, email, pw: hash(t(pw)), wajibGantiPw: true, notif: [], dibuat: sekarang() });
  catat(d, adm, 'Tambah admin', nama, email); simpan(d);
}

export async function hapusKelasAdmin(kelasId) {
  const d = baca(); const adm = butuh(d, 'admin');
  const k = d.kelas.find((x) => x.id === kelasId);
  if (!k) gagal('Kelas tidak ditemukan.');
  hapusKelasData(d, k, 'dihapus oleh admin');
  catat(d, adm, 'Hapus kelas', `${k.nama} (${k.kode})`); simpan(d);
}

export async function logAudit() {
  const d = baca(); butuh(d, 'admin');
  return d.audit;
}

/* Konten yang bisa diatur admin: judul, ringkasan, durasi, level, dan pemetaan indikator tiap modul.
 * Isi materi dan kode tetap di kode program (menghindari HTML bebas dari input). */
export async function ubahKonten({ modulId, judul, ringkasan, durasi, level, indikator }) {
  const d = baca(); const adm = butuh(d, 'admin');
  if (!MODUL.some((m) => m.id === modulId)) gagal('Modul tidak ditemukan.');
  if (!t(judul) || !t(ringkasan)) gagal('Judul dan ringkasan wajib diisi.');
  const nama = Object.values(ELEMEN);
  const ind = (indikator || []).map((i) => ({ elemen: i.elemen, fase: t(i.fase), deskripsi: t(i.deskripsi) }));
  if (!ind.length) gagal('Modul wajib punya minimal satu indikator.');
  if (ind.some((i) => !nama.includes(i.elemen) || !i.fase || !i.deskripsi)) gagal('Setiap indikator wajib punya elemen, fase, dan deskripsi.');
  d.konten[modulId] = { judul: t(judul), ringkasan: t(ringkasan), durasi: t(durasi), level: t(level), indikator: ind };
  catat(d, adm, 'Ubah konten modul', modulId, t(judul)); simpan(d);
}
export async function resetKonten(modulId) {
  const d = baca(); const adm = butuh(d, 'admin');
  delete d.konten[modulId]; catat(d, adm, 'Kembalikan konten modul ke bawaan', modulId); simpan(d);
}
