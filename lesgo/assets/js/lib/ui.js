/* Komponen tampilan bersama (Field, Alert, Badge, Tabs, ...). Kelas CSS sama persis dengan versi React. */
import { h } from './vdom.js';

export const inputCls = 'w-full border-2 border-line rounded-lg px-3 py-2 bg-white focus:border-brand outline-none';

export function Field({ label, hint, ...p }) {
  return h('label', { class: 'block' },
    h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, label),
    h('input', { class: inputCls, ...p }),
    hint && h('span', { class: 'block text-xs text-muted mt-1' }, hint));
}

export function Area({ label, hint, ...p }) {
  return h('label', { class: 'block' },
    h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, label),
    h('textarea', { class: inputCls, rows: 3, ...p }),
    hint && h('span', { class: 'block text-xs text-muted mt-1' }, hint));
}

export function Alert(jenis, isi) {
  if (!isi) return null;
  const cls = jenis === 'galat' ? 'bg-red-50 text-red-700 border-red-200' : jenis === 'info' ? 'bg-sky text-navy border-line' : 'bg-emerald-50 text-emerald-800 border-emerald-200';
  return h('div', { role: jenis === 'galat' ? 'alert' : 'status', class: `border rounded-lg px-3.5 py-2.5 text-sm ${cls}` }, isi);
}
export const Galat = (isi) => Alert('galat', isi);
export const Ok = (isi) => Alert('ok', isi);
export const Info = (...isi) => Alert('info', isi);

export function Badge(warna, ...isi) {
  const c = { biru: 'bg-sky text-brand-600', hijau: 'bg-emerald-50 text-emerald-700', kuning: 'bg-amber-100 text-amber-800', merah: 'bg-red-50 text-red-700', abu: 'bg-slate-100 text-slate-600' }[warna || 'biru'];
  return h('span', { class: `inline-block text-xs font-bold px-2.5 py-1 rounded-full ${c}` }, ...isi);
}

/* daftar: [[kunci, nama, jumlahMenunggu], ...] */
export function Tabs({ tab, setTab, daftar }) {
  return h('div', { class: 'tabbar flex flex-wrap gap-1 border-b border-line mb-5', role: 'group', 'aria-label': 'Bagian halaman' },
    daftar.map(([k, n, jml]) => h('button', {
      key: k, type: 'button', 'aria-pressed': tab === k, onClick: () => setTab(k),
      class: `px-4 py-2 font-semibold text-sm border-b-2 -mb-px ${tab === k ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-navy'}`,
    }, n, jml ? h('span', { class: 'ml-1.5 bg-brand text-white text-xs rounded-full px-1.5 py-0.5' },
      h('span', { class: 'sr-only' }, '('), jml, h('span', { class: 'sr-only' }, ' menunggu)')) : null)));
}

export const salin = (teks) => { try { navigator.clipboard.writeText(teks); } catch { /* abaikan */ } };
export const tgl = (iso) => (iso ? new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '');
