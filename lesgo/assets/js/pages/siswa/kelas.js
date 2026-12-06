import { h, buatApp } from '../../lib/vdom.js';
import { Tautan } from '../../lib/nav.js';
import { sampai } from '../../lib/siklus.js';
import { detailKelasSiswa, keluarKelas, masukUlang } from '../../api/index.js';
import { ikutData } from '../../lib/data.js';
import { buatAksi } from '../../lib/aksi.js';
import { JENJANG } from '../../data/modules.js';
import { IndikatorTags } from '../../components/pilih.js';
import { Badge, Field, Galat } from '../../lib/ui.js';

export function statusTugas(c) {
  if (!c) return { teks: 'Belum dikumpulkan', warna: 'abu' };
  if (c.nilai != null) return { teks: `Nilai ${c.nilai}`, warna: 'hijau' };
  return { teks: 'Menunggu dinilai', warna: 'kuning' };
}
const BAHASA = { python: 'Python', js: 'JavaScript', blok: 'Susun blok' };

export default function SiswaKelas(main, ctx) {
  const id = ctx.params.id;
  const st = { data: null, memuat: true, pw: '' };
  const app = buatApp(main, vista);
  const a = buatAksi(app.perbarui);
  sampai(() => app.berhenti());
  ikutData(() => detailKelasSiswa(id), (s) => { st.data = s.data; st.memuat = s.memuat; app.perbarui(); });

  function vista() {
    if (st.memuat) return h('section', { class: 'wrap py-10' }, 'Memuat…');
    if (!st.data) return h('section', { class: 'wrap py-10 grid gap-3' },
      h('h1', { class: 'text-2xl font-bold' }, 'Kelas tidak tersedia'),
      h('p', { class: 'text-muted' }, 'Kamu tidak lagi berada di kelas ini, atau kelas sudah dihapus guru.'),
      Tautan('/siswa', { class: 'btn btn-primary w-fit' }, 'Ke dashboard'));
    const { kelas, status, tugas } = st.data;
    return h('section', { class: 'wrap py-10 grid gap-6' },
      h('div', null,
        Tautan('/siswa', { class: 'text-sm text-brand no-underline' }, '← Dashboard'),
        h('h1', { class: 'text-3xl font-extrabold mt-1' }, kelas.nama),
        h('p', { class: 'text-muted' }, 'Guru: ', kelas.guru, ' · Jenjang ', JENJANG[kelas.jenjang].nama),
        h('div', { class: 'mt-2' }, IndikatorTags(kelas.indikator))),

      status === 'menunggu' && h('div', { class: 'panel grid gap-2 max-w-xl' },
        Badge('kuning', 'Halaman tunggu kelas'),
        h('h2', { class: 'text-xl font-bold' }, 'Menunggu persetujuan guru'),
        h('p', { class: 'text-muted' }, 'Permintaanmu sudah terkirim. Beri tahu gurumu kode identitasmu agar bisa dicek. Halaman ini otomatis berubah saat guru menyetujui.'),
        h('button', { class: 'btn btn-text w-fit text-red-700 px-0', onClick: () => { if (confirm('Batalkan permintaan dan keluar?')) keluarKelas(kelas.id); } }, 'Batalkan permintaan')),

      status === 'masukUlang' && h('form', { class: 'panel grid gap-3 max-w-xl', onSubmit: (e) => { e.preventDefault(); a.jalan(() => masukUlang({ kelasId: kelas.id, pw: st.pw })); } },
        Badge('merah', 'Password kelas diganti'),
        h('h2', { class: 'text-xl font-bold' }, 'Masuk ulang ke kelas'),
        h('p', { class: 'text-muted' }, 'Guru mengganti password kelas. Masukkan password baru dari gurumu. Nilai dan tugasmu tidak berubah.'),
        Field({ label: 'Password kelas baru', type: 'password', autoComplete: 'off', value: st.pw, onInput: (e) => { st.pw = e.target.value; }, required: true }),
        Galat(a.galat),
        h('button', { class: 'btn btn-primary w-fit', disabled: a.sibuk }, 'Masuk ulang')),

      status === 'aktif' && h('div', null,
        h('h2', { class: 'text-xl font-bold mb-3' }, 'Tugas'),
        tugas.length === 0 ? h('p', { class: 'text-muted' }, 'Belum ada tugas dari guru.')
          : h('div', { class: 'grid gap-3' }, tugas.map((t) => {
            const s = statusTugas(t.kumpul);
            return Tautan(`/siswa/tugas/${t.id}`, { key: t.id, class: 'panel no-underline text-ink hover:border-brand flex flex-wrap items-center justify-between gap-3' },
              h('div', null, h('h3', { class: 'font-bold text-lg' }, t.judul), h('p', { class: 'text-sm text-muted' }, BAHASA[t.bahasa])),
              Badge(s.warna, s.teks));
          }))));
  }
  app.sekarang();
}
