/* Pengguna yang sedang masuk (setara AuthProvider + useUser). */
import { sesiUser } from '../api/index.js';
import { sesiId, setSesi } from '../api/db.js';

let user = null;
let kunci = '';
const pelanggan = new Set();

function segarkan() {
  const u = sesiUser();
  if (!u && sesiId()) { setSesi(null); return; } // akun dinonaktifkan/dihapus: akhiri sesi sepenuhnya
  const k = JSON.stringify(u);
  if (k === kunci) return;
  kunci = k; user = u;
  pelanggan.forEach((f) => f(u));
}

export function mulaiAuth() {
  user = sesiUser();
  kunci = JSON.stringify(user);
  ['lesgo:db', 'lesgo:sesi', 'storage'].forEach((e) => window.addEventListener(e, segarkan));
  segarkan();
}
export const ambilUser = () => user;
export function langganUser(fn) { pelanggan.add(fn); return () => pelanggan.delete(fn); }
export const rumahPeran = (u) => (u ? (u.wajibGantiPw ? '/akun' : { siswa: '/siswa', guru: '/guru', admin: '/admin' }[u.role]) : '/masuk');

/* Perbarui tampilan halaman setiap kali data pengguna berubah (setara useUser di React). */
import { sampai } from './siklus.js';
export function ikutUser(app) { sampai(langganUser(() => app.perbarui())); }
