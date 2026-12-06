/* Penyimpanan data DEMO (localStorage). Di produksi, seluruh isi folder src/api
 * diganti pemanggilan REST ke backend Node.js/Express (JWT + bcrypt + PostgreSQL).
 * Sesi memakai sessionStorage: tiap tab = satu pengguna, sehingga guru, siswa,
 * dan admin bisa dicoba bersamaan di tab berbeda dalam satu browser. */

const K = 'lesgo.db';
const KS = 'lesgo.sesi';
let mem = null;      // cadangan bila storage diblokir
let memSesi = null;

export const sekarang = () => new Date().toISOString();
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

// Hash DEMO saja (cyrb53 + garam). Backend sungguhan memakai bcrypt.
export function hash(s) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  const t = 'lesgo:' + s;
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

export function kodeAcak(n = 6) {
  const abjad = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // tanpa huruf/angka yang mirip
  const a = new Uint32Array(n);
  crypto.getRandomValues(a);
  return Array.from(a, (x) => abjad[x % abjad.length]).join('');
}

const kosong = () => ({ v: 1, users: [], kelas: [], anggota: [], tugas: [], kumpul: [], audit: [], konten: {} });

export function baca() {
  try {
    const d = JSON.parse(localStorage.getItem(K));
    if (d && d.v === 1) { d.audit = d.audit || []; d.konten = d.konten || {}; d.kelas.forEach((k) => { k.jenjang = k.jenjang || 'smp'; k.indikator = k.indikator || ['BK', 'LE', 'PP']; }); return d; }
  } catch { /* abaikan */ }
  if (mem) return mem;
  const d = kosong();
  d.users.push({ id: uid(), role: 'admin', nama: 'Admin LesGo', email: 'admin@lesgo.id', pw: hash('admin123'), wajibGantiPw: true, notif: [], dibuat: sekarang() });
  simpan(d);
  return d;
}

export function simpan(d) {
  mem = d;
  try { localStorage.setItem(K, JSON.stringify(d)); } catch { /* tetap di memori */ }
  window.dispatchEvent(new Event('lesgo:db'));
}

export const sesiId = () => { try { return sessionStorage.getItem(KS); } catch { return memSesi; } };
export function setSesi(id) {
  memSesi = id;
  try { id ? sessionStorage.setItem(KS, id) : sessionStorage.removeItem(KS); } catch { /* abaikan */ }
  window.dispatchEvent(new Event('lesgo:sesi'));
}
