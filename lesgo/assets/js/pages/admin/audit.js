import { h } from '../../lib/vdom.js';
import { logAudit } from '../../api/index.js';
import { ikutData } from '../../lib/data.js';
import { tgl } from '../../lib/ui.js';

export function buatAudit(app) {
  const st = { data: null };
  const d = ikutData(() => logAudit(), (s) => { st.data = s.data; app.perbarui(); });
  return {
    bongkar: d.berhenti,
    vista() {
      if (!st.data) return h('p', { class: 'text-muted' }, 'Memuat…');
      if (!st.data.length) return h('p', { class: 'text-muted' }, 'Belum ada aktivitas admin yang tercatat.');
      return h('div', { class: 'overflow-x-auto' }, h('table', { class: 'w-full text-sm border border-line rounded-xl overflow-hidden' },
        h('caption', { class: 'sr-only' }, 'Log aktivitas admin (500 terbaru)'),
        h('thead', { class: 'bg-sky text-left' }, h('tr', null, ['Waktu', 'Admin', 'Aksi', 'Target', 'Rincian'].map((x) => h('th', { key: x, class: 'p-3' }, x)))),
        h('tbody', null, st.data.map((x) => h('tr', { key: x.id, class: 'border-t border-line align-top' },
          h('td', { class: 'p-3 whitespace-nowrap' }, tgl(x.waktu)), h('td', { class: 'p-3' }, x.admin),
          h('td', { class: 'p-3 font-semibold' }, x.aksi), h('td', { class: 'p-3' }, x.target), h('td', { class: 'p-3 text-muted' }, x.rincian))))));
    },
  };
}
