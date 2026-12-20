/* Titik masuk LesGo: kerangka halaman + router berbasis hash (setara App.jsx + HashRouter). */
import { h } from './lib/vdom.js';
import { lokasi, pasangUlang, ambilState, ganti } from './lib/nav.js';
import { mulaiAuth, ambilUser, rumahPeran, langganUser } from './lib/auth.js';
import { tutupHalaman } from './lib/siklus.js';
import { muatEditor } from './lib/muat.js';
import { cariModulGabung, muatKonten } from './lib/konten.js';
import { muatSelesai } from './lib/store.js';
import { buatLayout } from './components/layout.js';
import { pasangTabelResponsif } from './lib/tabel.js';
import { render } from './lib/vdom.js';
import Home from './pages/home.js';
import Masuk from './pages/masuk.js';
import Daftar from './pages/daftar.js';
import Akun from './pages/akun.js';

/* Halaman dengan editor kode dimuat saat dibuka agar beranda ringan di jaringan sekolah. */
const RUTE = [
  { pola: '/', halaman: Home },
  { pola: '/modul/:id', muat: () => import('./pages/modul.js'), editor: true },
  { pola: '/masuk', halaman: Masuk, tamu: true },
  { pola: '/daftar', halaman: Daftar, tamu: true },
  { pola: '/akun', halaman: Akun, perluMasuk: true },
  { pola: '/siswa', muat: () => import('./pages/siswa/dashboard.js'), peran: 'siswa' },
  { pola: '/siswa/gabung', muat: () => import('./pages/siswa/gabung.js'), peran: 'siswa' },
  { pola: '/siswa/kelas/:id', muat: () => import('./pages/siswa/kelas.js'), peran: 'siswa' },
  { pola: '/siswa/tugas/:id', muat: () => import('./pages/siswa/tugas.js'), peran: 'siswa', editor: true },
  { pola: '/guru', muat: () => import('./pages/guru/dashboard.js'), peran: 'guru' },
  { pola: '/guru/buat', muat: () => import('./pages/guru/buat.js'), peran: 'guru' },
  { pola: '/guru/kelas/:id', muat: () => import('./pages/guru/kelas.js'), peran: 'guru', editor: true },
  { pola: '/admin', muat: () => import('./pages/admin/admin.js'), peran: 'admin' },
];

const JUDUL = [[/^\/masuk/, 'Masuk'], [/^\/daftar/, 'Daftar'], [/^\/siswa\/tugas/, 'Tugas'], [/^\/siswa\/gabung/, 'Masuk ke kelas'], [/^\/siswa\/kelas/, 'Kelas'],
  [/^\/siswa/, 'Dashboard siswa'], [/^\/guru\/buat/, 'Buat kelas'], [/^\/guru\/kelas/, 'Kelola kelas'], [/^\/guru/, 'Dashboard guru'], [/^\/admin/, 'Verifikasi guru'], [/^\/$/, 'Belajar Coding dan AI']];

function cocokkan(path) {
  const seg = path.split('/').filter(Boolean);
  for (const rute of RUTE) {
    const p = rute.pola.split('/').filter(Boolean);
    if (p.length !== seg.length) continue;
    const params = {};
    if (p.every((x, i) => (x.startsWith(':') ? ((params[x.slice(1)] = decodeURIComponent(seg[i])), true) : x === seg[i]))) return { rute, params };
  }
  return { rute: RUTE[0], params: {} }; // alamat tak dikenal: tampilkan beranda
}

/* Aturan akses (setara <Wajib> dan pengalihan di halaman masuk/daftar). Mengembalikan alamat tujuan bila harus dialihkan. */
function jaga(rute) {
  const user = ambilUser();
  if (rute.tamu) return user ? rumahPeran(user) : null;
  if (rute.perluMasuk) return user ? null : '/masuk';
  if (rute.peran) {
    if (!user) return '/masuk';
    if (user.wajibGantiPw) return '/akun';
    if (user.role !== rute.peran) return rumahPeran(user);
  }
  return null;
}

function judulHalaman(path) {
  const modul = /^\/modul\/(.+)$/.exec(path);
  const j = modul ? (cariModulGabung(decodeURIComponent(modul[1])) || {}).judul : (JUDUL.find(([re]) => re.test(path)) || [])[1];
  return (j ? j + ' — ' : '') + 'LesGo';
}

const main = document.createElement('main');
main.id = 'utama';
main.tabIndex = -1;
main.className = 'outline-none';

let versi = 0;
let aktif = null;       // { path, ruteObj, hook }
let pertama = true;
const sudahDimuat = new Set();

const fallback = () => render(main, h('p', { class: 'wrap py-10 text-muted', role: 'status' }, 'Memuat…'));

async function proses() {
  const lok = lokasi();
  const state = ambilState();
  const { rute, params } = cocokkan(lok.path);

  const alih = jaga(rute);
  if (alih && alih !== lok.path) { ganti(alih); return; }

  // Alamat sama (mis. hanya ?peran= atau state berganti): halaman tidak dibuat ulang.
  if (aktif && aktif.path === lok.path) {
    if (aktif.hook && aktif.hook.onLokasi) aktif.hook.onLokasi({ query: lok.query, state });
    return;
  }

  const token = ++versi;
  tutupHalaman();
  aktif = null;
  main.replaceChildren();
  main._anak = [];

  let halaman = rute.halaman;
  if (!halaman) {
    if (!sudahDimuat.has(rute.pola)) fallback();
    const [mod] = await Promise.all([rute.muat(), rute.editor ? muatEditor() : null]);
    if (token !== versi) return;
    sudahDimuat.add(rute.pola);
    halaman = mod.default;
    main.replaceChildren(); main._anak = [];
  }

  aktif = { path: lok.path, rute };
  try {
    aktif.hook = halaman(main, { params, query: lok.query, state }) || {};
  } catch (e) {
    console.error(e);
    render(main, h('p', { class: 'wrap py-10 text-red-700', role: 'alert' }, 'Terjadi kesalahan saat membuka halaman: ' + e.message));
  }

  // Efek perpindahan halaman: gulir ke atas, judul tab, pindahkan fokus ke konten (pembaca layar tahu halaman berganti).
  window.scrollTo(0, 0);
  document.title = judulHalaman(lok.path);
  if (pertama) pertama = false; else main.focus({ preventScroll: true });
}

async function mulai() {
  try {
    await muatKonten();
    await mulaiAuth();
    await muatSelesai();
  } catch (error) {
    render(main, h('section', { class: 'wrap py-10', role: 'alert' },
      h('h1', { class: 'text-2xl font-bold' }, 'LesGo tidak dapat terhubung ke server'),
      h('p', { class: 'text-muted' }, error.message)));
    return;
  }
  buatLayout(document.getElementById('root'), main);
  pasangTabelResponsif(main); // tabel jadi kartu di layar sempit
  pasangUlang(proses);
  window.addEventListener('hashchange', proses);
  // Sesi berakhir / peran berubah: periksa ulang aturan akses halaman yang sedang dibuka.
  langganUser(() => {
    if (!aktif) return;
    const alih = jaga(aktif.rute);
    if (alih) ganti(alih);
  });
  proses();
}
mulai();
