import { h } from '../../lib/vdom.js';
import { daftarKelasAdmin, hapusKelasAdmin } from '../../api/index.js';
import { ikutData } from '../../lib/data.js';
import { buatAksi } from '../../lib/aksi.js';
import { Badge, Galat, tgl } from '../../lib/ui.js';
import { ELEMEN, JENJANG } from '../../data/modules.js';

export function buatKelasAdmin(app) {
  const st = { data: null };
  const a = buatAksi(app.perbarui);
  const d = ikutData(() => daftarKelasAdmin(), (s) => { st.data = s.data; app.perbarui(); });
  return {
    bongkar: d.berhenti,
    vista() {
      const data = st.data;
      if (!data) return h('p', { class: 'text-muted' }, 'Memuat…');
      if (!data.length) return h('p', { class: 'text-muted' }, 'Belum ada kelas.');
      return h('div', { class: 'grid gap-3' }, Galat(a.galat),
        h('div', { class: 'overflow-x-auto' }, h('table', { class: 'w-full text-sm border border-line rounded-xl overflow-hidden' },
          h('caption', { class: 'sr-only' }, 'Daftar semua kelas'),
          h('thead', { class: 'bg-sky text-left' }, h('tr', null, ['Kelas', 'Guru', 'Jenjang', 'Indikator', 'Siswa', ''].map((x, i) => h('th', { key: i, class: 'p-3' }, x || h('span', { class: 'sr-only' }, 'Aksi'))))),
          h('tbody', null, data.map((k) => h('tr', { key: k.id, class: 'border-t border-line align-top' },
            h('td', { class: 'p-3 font-semibold' }, k.nama, h('div', { class: 'text-xs text-muted font-normal' }, 'ID kelas ', k.kode, ' · ', tgl(k.dibuat))),
            h('td', { class: 'p-3' }, k.guru), h('td', { class: 'p-3' }, Badge('biru', JENJANG[k.jenjang].nama)),
            h('td', { class: 'p-3 text-xs' }, (k.indikator || []).map((i) => ELEMEN[i]).join(', ')),
            h('td', { class: 'p-3' }, `${k.aktif} aktif${k.menunggu ? `, ${k.menunggu} menunggu` : ''}`, h('div', { class: 'text-xs text-muted' }, `${k.tugas} soal`)),
            h('td', { class: 'p-3 text-right' }, h('button', { class: 'btn btn-text btn-sm text-red-700', 'aria-label': `Hapus kelas ${k.nama}`,
              onClick: () => { if (confirm(`Hapus kelas "${k.nama}"? Semua siswa keluar otomatis dan soal serta nilai ikut terhapus.`)) a.jalan(() => hapusKelasAdmin(k.id)); } }, 'Hapus'))))))));
    },
  };
}
