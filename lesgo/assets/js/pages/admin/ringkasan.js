import { h } from '../../lib/vdom.js';

export function buatRingkasan(r, buka) {
  if (!r) return h('p', { class: 'text-muted' }, 'Memuat…');
  const kartu = [['Guru menunggu verifikasi', r.guruMenunggu], ['Guru disetujui', r.guruDisetujui], ['Menunggu perbaikan data', r.guruPerbaikan], ['Guru ditolak', r.guruDitolak],
    ['Siswa', r.siswa], ['Admin', r.admin], ['Akun nonaktif', r.nonaktif], ['Kelas', r.kelas], ['Soal sandbox', r.tugas], ['Jawaban terkumpul', r.kumpul]];
  return h('div', { class: 'grid gap-5' },
    r.guruMenunggu > 0 && h('div', { class: 'panel bg-amber-50 border-amber-200 flex flex-wrap items-center justify-between gap-3' },
      h('p', { class: 'font-semibold' }, `${r.guruMenunggu} akun guru menunggu verifikasi.`),
      h('button', { class: 'btn btn-primary btn-sm', onClick: () => buka('verifikasi') }, 'Buka antrean verifikasi')),
    h('dl', { class: 'grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(200px,1fr))]' },
      kartu.map(([n, v]) => h('div', { key: n, class: 'panel' }, h('dd', { class: 'text-3xl font-extrabold text-navy m-0' }, v), h('dt', { class: 'text-sm text-muted' }, n)))));
}
