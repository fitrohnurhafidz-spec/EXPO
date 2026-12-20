/* Pengguna yang sedang masuk (setara AuthProvider + useUser). */
import { sesiUser } from '../api/index.js';

let user = null;
let kunci = '';
const pelanggan = new Set();

async function segarkan(event) {
  const u = event && event.detail && Object.prototype.hasOwnProperty.call(event.detail, 'user')
    ? event.detail.user
    : await sesiUser();
  const k = JSON.stringify(u);
  if (k === kunci) return;
  kunci = k; user = u;
  pelanggan.forEach((f) => f(u));
  window.dispatchEvent(new Event('lesgo:user'));
}

export async function mulaiAuth() {
  user = await sesiUser();
  kunci = JSON.stringify(user);
  ['lesgo:sesi', 'storage'].forEach((e) => window.addEventListener(e, (event) => {
    segarkan(event).catch((error) => console.error('Gagal memperbarui sesi LesGo:', error));
  }));
}
export const ambilUser = () => user;
export function langganUser(fn) { pelanggan.add(fn); return () => pelanggan.delete(fn); }
export const rumahPeran = (u) => (u ? (u.wajibGantiPw ? '/akun' : { siswa: '/siswa', guru: '/guru', admin: '/admin' }[u.role]) : '/masuk');

/* Perbarui tampilan halaman setiap kali data pengguna berubah (setara useUser di React). */
import { sampai } from './siklus.js';
export function ikutUser(app) { sampai(langganUser(() => app.perbarui())); }
