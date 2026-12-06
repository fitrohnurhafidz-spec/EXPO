import { h } from '../lib/vdom.js';
import { hapusNotif } from '../api/index.js';

export function NotifList(daftar = []) {
  if (!daftar.length) return null;
  return h('div', { class: 'grid gap-2', 'aria-label': 'Notifikasi' },
    daftar.map((n) => h('div', { key: n.id, class: 'flex items-start justify-between gap-3 bg-sky border border-line rounded-lg px-4 py-2.5 text-sm' },
      h('span', null, n.teks),
      h('button', { class: 'text-brand font-semibold shrink-0 underline', 'aria-label': 'Tutup notifikasi', onClick: () => hapusNotif(n.id) }, 'Tutup'))));
}
