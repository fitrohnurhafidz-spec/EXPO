/* Navigasi berbasis hash (#/siswa/kelas/abc), setara HashRouter. */
import { h } from './vdom.js';

let ulangi = () => {};
let navState = null;

export const pasangUlang = (f) => { ulangi = f; };
export const ambilState = () => { const s = navState; navState = null; return s; };

export function urai(raw) {
  raw = (raw || '').replace(/^#/, '') || '/';
  const i = raw.indexOf('?');
  let path = i < 0 ? raw : raw.slice(0, i);
  const query = new URLSearchParams(i < 0 ? '' : raw.slice(i + 1));
  path = '/' + path.replace(/^\/+/, '');
  if (path.length > 1) path = path.replace(/\/+$/, '');
  return { path, query };
}
export const lokasi = () => urai(location.hash);
const kunciLokasi = (l) => l.path + '?' + l.query.toString();
const sama = (to) => kunciLokasi(urai(to)) === kunciLokasi(lokasi());

/* Pindah halaman (tambah riwayat). state dipakai Home untuk menggulir ke bagian tertentu. */
export function ke(to, state) {
  navState = state || null;
  if (sama(to)) ulangi(); else location.hash = to;
}
/* Pindah tanpa menambah riwayat (setara <Navigate replace>). */
export function ganti(to) {
  history.replaceState(null, '', '#' + to);
  ulangi();
}

/* Tautan internal: <a href="#/..."> biasa, ditambah state opsional. */
export function Tautan(to, props, ...anak) {
  const { state, ...sisa } = props || {};
  return h('a', {
    ...sisa,
    href: '#' + to,
    onClick: (e) => {
      if (!state || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      navState = state;
      if (sama(to)) { e.preventDefault(); ulangi(); }
    },
  }, ...anak);
}
