import { h, buatApp } from '../../lib/vdom.js';
import { Tautan } from '../../lib/nav.js';
import { sampai } from '../../lib/siklus.js';
import { detailTugasSiswa, kumpulkan } from '../../api/index.js';
import { ikutData } from '../../lib/data.js';
import { buatAksi } from '../../lib/aksi.js';
import { buatSandboxKode } from '../../components/sandbox-kode.js';
import { buatSandboxBlok } from '../../components/sandbox-blok.js';
import { Alert, Badge, Galat, Ok, tgl } from '../../lib/ui.js';

const BAHASA = { python: 'Python', js: 'JavaScript', blok: 'Susun blok' };

export default function SiswaTugas(main, ctx) {
  const id = ctx.params.id;
  const st = { data: null, memuat: true, panel: null };
  const app = buatApp(main, vista);
  const a = buatAksi(app.perbarui);
  sampai(() => { app.berhenti(); if (st.panel) st.panel.bongkar(); });
  ikutData(() => detailTugasSiswa(id), (s) => {
    st.data = s.data; st.memuat = s.memuat;
    // Editor dibuat sekali, saat data pertama tiba; data berikutnya tidak menimpa ketikan siswa.
    if (s.data && !st.panel) {
      const { tugas, kumpul } = s.data;
      st.panel = tugas.bahasa === 'blok'
        ? buatSandboxBlok({ perbarui: app.perbarui, state: (kumpul && kumpul.blok) || tugas.starterBlok || undefined, label: 'Editor blok jawaban' })
        : buatSandboxKode({ perbarui: app.perbarui, bahasa: tugas.bahasa, kode: (kumpul && kumpul.kode) ?? tugas.starter, label: 'Editor jawaban' });
    }
    app.perbarui();
  });

  function vista() {
    if (st.memuat) return h('section', { class: 'wrap py-10' }, 'Memuat…');
    if (!st.data) return h('section', { class: 'wrap py-10 grid gap-3' },
      h('h1', { class: 'text-2xl font-bold' }, 'Tugas tidak tersedia'),
      Tautan('/siswa', { class: 'btn btn-primary w-fit' }, 'Ke dashboard'));
    const { tugas, kelasNama, kumpul } = st.data;
    const arsip = st.data.arsip;
    const dinilai = kumpul && kumpul.nilai != null;
    const blok = tugas.bahasa === 'blok';
    const panel = st.panel;

    const kirim = () => a.jalan(async () => {
      const r = await panel.jalankan();
      if (r.error) throw new Error(blok ? 'Susunan blokmu belum bisa jalan. Perbaiki dulu sebelum dikumpulkan.' : 'Kodemu masih error. Perbaiki dulu sebelum dikumpulkan.');
      await kumpulkan(blok ? { tugasId: tugas.id, kode: panel.kode(), blok: panel.state(), output: r.logs }
        : { tugasId: tugas.id, kode: panel.kode(), output: r.logs });
      return 'Tugas dikumpulkan. Guru akan menilainya.';
    });
    const tombolKirim = !dinilai && !arsip && h('button', { class: 'btn btn-ghost', disabled: a.sibuk, onClick: kirim }, kumpul ? 'Kumpulkan ulang' : 'Kumpulkan');

    return h('section', { class: 'wrap py-10 grid gap-6' },
      h('div', null,
        Tautan('/siswa', { class: 'text-sm text-brand no-underline' }, '← Dashboard'),
        h('h1', { class: 'text-3xl font-extrabold mt-1' }, tugas.judul),
        h('p', { class: 'text-muted' }, kelasNama, ' · ', BAHASA[tugas.bahasa])),
      h('div', { class: 'grid lg:grid-cols-[1fr_1.2fr] gap-6 items-start' },
        h('div', { class: 'grid gap-4' },
          h('article', { class: 'panel' }, h('h2', { class: 'text-xl font-bold mb-2' }, 'Soal'), h('p', { class: 'whitespace-pre-wrap' }, tugas.deskripsi || 'Kerjakan sesuai arahan guru.')),
          kumpul && h('article', { class: 'panel grid gap-2', 'aria-labelledby': 'h-eval' },
            h('h2', { id: 'h-eval', class: 'text-xl font-bold' }, 'Hasil dan evaluasi'),
            h('p', { class: 'text-sm text-muted' }, 'Dikumpulkan ', tgl(kumpul.waktu)),
            kumpul.otomatis != null && h('p', { class: 'text-sm' }, 'Pemeriksaan otomatis: ', Badge(kumpul.otomatis ? 'hijau' : 'kuning', kumpul.otomatis ? 'Keluaran sesuai' : 'Keluaran belum sesuai')),
            dinilai ? [
              h('p', { class: 'text-3xl font-extrabold text-navy' }, kumpul.nilai, h('span', { class: 'text-base text-muted font-semibold' }, ' / 100')),
              h('p', { class: 'text-sm' }, h('strong', null, 'Komentar guru:'), ' ', kumpul.komentar || '—'),
            ] : h('p', { class: 'text-sm' }, Badge('kuning', 'Menunggu dinilai guru')))),
        h('div', { class: 'panel' },
          h('h2', { class: 'text-xl font-bold mb-3' }, 'Sandbox'),
          panel && panel.vista({ tombol: tombolKirim, bahasa: tugas.bahasa }),
          h('div', { class: 'mt-3 grid gap-2' }, Galat(a.galat), Ok(a.ok),
            arsip ? Alert('info', 'Kelas ini arsip, jadi tugas hanya bisa dibaca.') : dinilai && Alert('info', 'Tugas sudah dinilai sehingga tidak bisa diubah lagi.')))));
  }
  app.sekarang();
}
