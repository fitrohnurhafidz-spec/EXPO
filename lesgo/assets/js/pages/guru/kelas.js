import { h, buatApp } from '../../lib/vdom.js';
import { Tautan, ke } from '../../lib/nav.js';
import { sampai } from '../../lib/siklus.js';
import { beriNilai, buatTugas, hapusKelas, hapusTugas, kelasLengkap, keluarkanSiswa, resetPasswordKelas, setujuiSiswa, tolakSiswa, ubahIndikatorKelas, ubahNamaKelas } from '../../api/index.js';
import { ikutData } from '../../lib/data.js';
import { buatAksi } from '../../lib/aksi.js';
import { JENJANG } from '../../data/modules.js';
import { buatEditorKode } from '../../components/editor-kode.js';
import { buatEditorBlok } from '../../components/editor-blok.js';
import { buatSandboxKode } from '../../components/sandbox-kode.js';
import { buatSandboxBlok } from '../../components/sandbox-blok.js';
import { PilihIndikator, IndikatorTags } from '../../components/pilih.js';
import { Alert, Area, Badge, Field, Galat, Ok, Tabs, inputCls, tgl } from '../../lib/ui.js';

const jj = (k) => (JENJANG[k] ? JENJANG[k].nama : '-');
const NAMA_BAHASA = { js: 'JavaScript', python: 'Python', blok: 'Blok' };
const kosongTugas = () => ({ judul: '', deskripsi: '', bahasa: 'js', expected: '' });

export default function GuruKelas(main, ctx) {
  const id = ctx.params.id;
  const st = { data: null, memuat: true, tab: 'siswa', buka: false, f: kosongTugas(), tid: '', pilih: null, pw: '', indikator: null, namaKelas: null };
  const app = buatApp(main, vista);
  const aTunggu = buatAksi(app.perbarui), aTugas = buatAksi(app.perbarui), aReset = buatAksi(app.perbarui), aHapus = buatAksi(app.perbarui), aInd = buatAksi(app.perbarui), aNama = buatAksi(app.perbarui);
  sampai(() => app.berhenti());
  ikutData(() => kelasLengkap(id), (s) => { st.data = s.data; st.memuat = s.memuat; app.perbarui(); });

  /* ---------- Tab Siswa ---------- */
  function tabSiswa(d) {
    if (!d.aktif.length) return h('p', { class: 'text-muted' }, 'Belum ada siswa di kelas ini. Setujui permintaan di halaman tunggu.');
    return h('div', { class: 'overflow-x-auto' }, h('table', { class: 'w-full text-sm border border-line rounded-xl overflow-hidden' },
      h('thead', { class: 'bg-sky text-left' }, h('tr', null, ['Nama', 'Jenjang', 'Kode identitas', 'Status', ''].map((x, i) => h('th', { key: i, class: 'p-3' }, x)))),
      h('tbody', null, d.aktif.map((s) => h('tr', { key: s.anggotaId, class: 'border-t border-line' },
        h('td', { class: 'p-3 font-semibold' }, s.nama, h('div', { class: 'text-xs text-muted font-normal' }, s.email)),
        h('td', { class: 'p-3' }, jj(s.jenjang)), h('td', { class: 'p-3' }, h('code', null, s.kodeSiswa)),
        h('td', { class: 'p-3' }, s.masukUlang ? Badge('kuning', 'Belum masuk ulang') : Badge('hijau', 'Aktif')),
        h('td', { class: 'p-3 text-right' }, h('button', { class: 'btn btn-text btn-sm text-red-700', 'aria-label': `Keluarkan ${s.nama} dari kelas`,
          onClick: () => { if (confirm(`Keluarkan ${s.nama} dari kelas?`)) keluarkanSiswa(s.anggotaId); } }, 'Keluarkan')))))));
  }

  /* ---------- Tab Halaman tunggu ---------- */
  function tabTunggu(d) {
    if (!d.menunggu.length) return h('p', { class: 'text-muted' }, 'Tidak ada siswa yang menunggu persetujuan.');
    return h('div', { class: 'grid gap-3' },
      Alert('info', 'Cocokkan kode identitas dengan yang disebutkan siswa sebelum menyetujui.'),
      Galat(aTunggu.galat),
      d.menunggu.map((s) => h('div', { key: s.anggotaId, class: 'panel flex flex-wrap items-center justify-between gap-3' },
        h('div', null, h('h3', { class: 'font-bold' }, s.nama),
          h('p', { class: 'text-sm text-muted' }, 'Jenjang ', jj(s.jenjang), ' · Kode identitas ', h('code', null, s.kodeSiswa), ' · ', tgl(s.waktu))),
        h('div', { class: 'flex gap-2' },
          h('button', { class: 'btn btn-primary btn-sm', 'aria-label': `Setujui ${s.nama}`, onClick: () => aTunggu.jalan(() => setujuiSiswa(s.anggotaId)) }, 'Setujui'),
          h('button', { class: 'btn btn-ghost btn-sm', 'aria-label': `Tolak ${s.nama}`, onClick: () => aTunggu.jalan(() => tolakSiswa(s.anggotaId)) }, 'Tolak')))));
  }

  /* ---------- Tab Soal sandbox ---------- */
  // Editor formulir soal dibuat saat formulir dibuka dan dibuang saat ditutup.
  function formEditor(sd) {
    return app.ambil('form-soal', () => {
      const awal = sd ? buatEditorBlok({ tinggi: 260, label: 'Susunan blok awal untuk siswa' }) : null;
      const starter = sd ? null : buatEditorKode({ bahasa: 'js', label: 'Kode awal untuk siswa', tinggi: '150px' });
      const sandbox = sd ? buatSandboxBlok({ perbarui: app.perbarui, tinggi: 300, label: 'Blok solusi' })
        : buatSandboxKode({ perbarui: app.perbarui, bahasa: 'js', label: 'Kode solusi' });
      return { awal, starter, sandbox, bongkar() { [awal, starter, sandbox].forEach((x) => x && x.bongkar()); } };
    });
  }

  function tabTugas(d) {
    const sd = d.kelas.jenjang === 'sd';
    const f = st.f;
    const isiKunci = (ed) => aTugas.jalan(async () => {
      const r = await ed.sandbox.jalankan();
      if (r.error) throw new Error('Solusi masih error: ' + r.error);
      f.expected = r.logs.join('\n');
      return 'Kunci keluaran terisi dari hasil solusimu.';
    });
    const simpan = async (e) => {
      e.preventDefault();
      const ed = formEditor(sd);
      const starterBlok = sd ? ed.awal.state() : null;
      const starter = sd ? '' : ed.starter.nilai();
      if (await aTugas.jalan(() => buatTugas({ kelasId: d.kelas.id, ...f, starter, starterBlok }).then(() => 'Soal dibuat dan langsung tampil di kelas.'))) {
        st.f = kosongTugas(); st.buka = false; app.perbarui();
      }
    };

    let formulir = null;
    if (st.buka) {
      const ed = formEditor(sd);
      if (!sd) ed.starter.bahasa(f.bahasa);
      const tombolKunci = h('button', { type: 'button', class: 'btn btn-ghost', disabled: aTugas.sibuk, onClick: () => isiKunci(ed) }, 'Jalankan solusi dan isi kunci');
      formulir = h('form', { onSubmit: simpan, class: 'panel grid gap-4', noValidate: true },
        h('h2', { class: 'text-xl font-bold' }, sd ? 'Soal sandbox blok (SD)' : 'Soal sandbox program'),
        h('div', { class: sd ? '' : 'grid sm:grid-cols-[1fr_200px] gap-4' },
          Field({ label: 'Judul soal', value: f.judul, onInput: (e) => { f.judul = e.target.value; }, required: true }),
          !sd && h('label', { class: 'block' }, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Bahasa'),
            h('select', { class: inputCls, value: f.bahasa, onChange: (e) => { f.bahasa = e.target.value; app.perbarui(); } },
              h('option', { value: 'js' }, 'JavaScript'), h('option', { value: 'python' }, 'Python')))),
        Area({ label: 'Deskripsi / perintah soal', rows: 4, value: f.deskripsi, onInput: (e) => { f.deskripsi = e.target.value; } }),
        sd ? [
          h('div', null, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Susunan blok awal untuk siswa (opsional)'), luarEl(ed.awal.el)),
          h('div', null, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Blok solusi (hanya untukmu, tidak dikirim ke siswa)'), ed.sandbox.vista({ tombol: tombolKunci })),
        ] : [
          h('div', null, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Kode awal untuk siswa (opsional)'), luarEl(ed.starter.el)),
          h('div', null, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Kode solusi (hanya untukmu, tidak dikirim ke siswa)'), ed.sandbox.vista({ bahasa: f.bahasa, tombol: tombolKunci })),
        ],
        Area({ label: 'Kunci keluaran (satu baris per keluaran)', hint: 'Dipakai untuk pemeriksaan otomatis. Kosongkan bila soal dinilai manual sepenuhnya.', value: f.expected, onInput: (e) => { f.expected = e.target.value; } }),
        Galat(aTugas.galat), Ok(aTugas.ok),
        h('div', { class: 'flex gap-2' }, h('button', { class: 'btn btn-primary', disabled: aTugas.sibuk }, 'Simpan soal'),
          h('button', { type: 'button', class: 'btn btn-text', onClick: () => { st.buka = false; app.perbarui(); } }, 'Batal')));
    }

    return h('div', { class: 'grid gap-5' },
      !st.buka ? h('button', { class: 'btn btn-primary w-fit', onClick: () => { st.buka = true; app.perbarui(); } }, 'Buat soal baru') : formulir,
      !st.buka && Ok(aTugas.ok),
      d.tugas.length === 0 ? (!st.buka && h('p', { class: 'text-muted' }, 'Belum ada soal. Klik "Buat soal baru" untuk membuat latihan sandbox bagi siswa.'))
        : d.tugas.map((t) => h('div', { key: t.id, class: 'panel flex flex-wrap items-center justify-between gap-3' },
          h('div', null, h('h3', { class: 'font-bold' }, t.judul),
            h('p', { class: 'text-sm text-muted' }, NAMA_BAHASA[t.bahasa], ' · ', t.expected.length ? 'Pemeriksaan otomatis aktif' : 'Dinilai manual', ' · ', d.kumpul.filter((c) => c.tugasId === t.id).length, '/', d.aktif.length, ' terkumpul')),
          h('button', { class: 'btn btn-text btn-sm text-red-700', 'aria-label': `Hapus soal ${t.judul}`, onClick: () => { if (confirm(`Hapus soal "${t.judul}" beserta semua jawaban siswa?`)) hapusTugas(t.id); } }, 'Hapus'))));
  }

  /* ---------- Tab Penilaian ---------- */
  function penilaian(s, c, t) {
    const p = app.ambil('nilai:' + c.id, () => {
      const o = { nilai: String(c.nilai ?? (c.otomatis ? '100' : '')), komentar: c.komentar || '', aksi: buatAksi(app.perbarui),
        viewer: c.blok ? buatEditorBlok({ readOnly: true, state: c.blok, tinggi: 260, label: 'Susunan blok jawaban siswa' }) : null };
      o.bongkar = () => o.viewer && o.viewer.bongkar();
      return o;
    });
    const a = p.aksi;
    return h('form', { class: 'panel grid gap-3', noValidate: true, onSubmit: (e) => { e.preventDefault(); a.jalan(() => beriNilai({ kumpulId: c.id, nilai: p.nilai, komentar: p.komentar }), 'Nilai tersimpan dan terlihat oleh siswa.'); } },
      h('h3', { class: 'text-lg font-bold' }, s.nama, ' — ', t.judul),
      h('p', { class: 'text-xs text-muted' }, 'Dikumpulkan ', tgl(c.waktu)),
      c.blok && h('div', null, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Susunan blok jawaban'), luarEl(p.viewer.el)),
      h('div', null, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, c.blok ? 'Kode hasil blok' : 'Kode jawaban'),
        h('pre', { class: 'm-0 p-3 bg-mist border border-line rounded-lg font-mono text-sm overflow-auto max-h-56' }, c.kode)),
      h('div', null, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Keluaran saat dikumpulkan'),
        h('pre', { class: 'm-0 p-3 bg-white border border-line rounded-lg font-mono text-sm overflow-auto max-h-32' }, c.output.join('\n') || '(kosong)')),
      c.otomatis != null && h('p', { class: 'text-sm' }, 'Pemeriksaan otomatis: ', Badge(c.otomatis ? 'hijau' : 'kuning', c.otomatis ? 'Sesuai kunci' : 'Tidak sesuai kunci')),
      Field({ label: 'Nilai (0–100)', type: 'number', min: '0', max: '100', value: p.nilai, onInput: (e) => { p.nilai = e.target.value; }, required: true }),
      Area({ label: 'Komentar / evaluasi', value: p.komentar, onInput: (e) => { p.komentar = e.target.value; } }),
      Galat(a.galat), Ok(a.ok),
      h('button', { class: 'btn btn-primary w-fit', disabled: a.sibuk }, 'Simpan nilai'));
  }

  function tabNilai(d) {
    if (!d.tugas.length) return h('p', { class: 'text-muted' }, 'Buat soal terlebih dahulu di tab Soal sandbox.');
    const t = d.tugas.find((x) => x.id === st.tid) || d.tugas[0];
    const baris = d.aktif.map((s) => ({ s, c: d.kumpul.find((c) => c.tugasId === t.id && c.siswaId === s.siswaId) }));
    const terpilih = baris.find((b) => b.c && b.c.id === st.pilih);
    return h('div', { class: 'grid gap-4' },
      h('label', { class: 'block max-w-sm' }, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Soal'),
        h('select', { class: inputCls, value: t.id, onChange: (e) => { st.tid = e.target.value; st.pilih = null; app.perbarui(); } },
          d.tugas.map((x) => h('option', { key: x.id, value: x.id }, x.judul)))),
      h('div', { class: 'grid lg:grid-cols-[1fr_1.2fr] gap-5 items-start' },
        h('div', { class: 'overflow-x-auto' }, h('table', { class: 'w-full text-sm border border-line rounded-xl overflow-hidden' },
          h('thead', { class: 'bg-sky text-left' }, h('tr', null, h('th', { class: 'p-3' }, 'Siswa'), h('th', { class: 'p-3' }, 'Status'), h('th', { class: 'p-3' }))),
          h('tbody', null,
            baris.length === 0 && h('tr', null, h('td', { class: 'p-3 text-muted', colSpan: 3 }, 'Belum ada siswa aktif.')),
            baris.map(({ s, c }) => h('tr', { key: s.siswaId, class: 'border-t border-line' },
              h('td', { class: 'p-3 font-semibold' }, s.nama, h('div', { class: 'text-xs text-muted font-normal' }, jj(s.jenjang))),
              h('td', { class: 'p-3' }, !c ? Badge('abu', 'Belum mengumpulkan') : c.nilai != null ? Badge('hijau', `Nilai ${c.nilai}`) : Badge('kuning', 'Perlu dinilai')),
              h('td', { class: 'p-3 text-right' }, c && h('button', { class: 'btn btn-ghost btn-sm', 'aria-label': `${c.nilai != null ? 'Lihat' : 'Nilai'} jawaban ${s.nama}`, onClick: () => { st.pilih = c.id; app.perbarui(); } }, c.nilai != null ? 'Lihat' : 'Nilai'))))))),
        terpilih && penilaian(terpilih.s, terpilih.c, t)));
  }

  /* ---------- Tab Pengaturan ---------- */
  function tabAtur(d) {
    if (!st.indikator) st.indikator = [...d.kelas.indikator];
    if (st.namaKelas === null) st.namaKelas = d.kelas.nama;
    return h('div', { class: 'grid gap-6 max-w-3xl' },
      h('form', { class: 'panel grid gap-3', noValidate: true, onSubmit: (e) => { e.preventDefault(); aNama.jalan(() => ubahNamaKelas({ kelasId: d.kelas.id, nama: st.namaKelas }), 'Nama kelas diperbarui.'); } },
        h('h2', { class: 'text-xl font-bold' }, 'Identitas kelas'),
        h('div', null, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'ID kelas'),
          h('p', { class: 'm-0' }, h('code', null, d.kelas.kode)),
          h('p', { class: 'text-xs text-muted mt-1' }, 'Bagikan ID kelas bersama password kelas hanya kepada siswa yang boleh masuk. ID kelas tidak ditampilkan di daftar kelas maupun di akun siswa.')),
        Field({ label: 'Nama kelas', value: st.namaKelas, onInput: (e) => { st.namaKelas = e.target.value; }, required: true }),
        Galat(aNama.galat), Ok(aNama.ok),
        h('button', { class: 'btn btn-primary w-fit', disabled: aNama.sibuk }, 'Simpan nama kelas')),
      h('form', { class: 'panel grid gap-3', noValidate: true, onSubmit: (e) => { e.preventDefault(); aInd.jalan(() => ubahIndikatorKelas({ kelasId: d.kelas.id, indikator: st.indikator }), 'Indikator kurikulum kelas diperbarui.'); } },
        h('h2', { class: 'text-xl font-bold' }, 'Indikator kurikulum'),
        PilihIndikator({ legend: 'Indikator yang menjadi fokus kelas (minimal satu)', value: st.indikator, onChange: (v) => { st.indikator = v; app.perbarui(); } }),
        Galat(aInd.galat), Ok(aInd.ok),
        h('button', { class: 'btn btn-primary w-fit', disabled: aInd.sibuk }, 'Simpan indikator')),
      h('form', { class: 'panel grid gap-3', noValidate: true, onSubmit: async (e) => {
        e.preventDefault();
        if (await aReset.jalan(() => resetPasswordKelas({ kelasId: d.kelas.id, pw: st.pw }), 'Password kelas diganti. Siswa diminta masuk ulang dengan password baru; data mereka tidak berubah.')) { st.pw = ''; app.perbarui(); }
      } },
        h('h2', { class: 'text-xl font-bold' }, 'Reset password kelas'),
        h('p', { class: 'text-sm text-muted' }, 'Lupa password kelas? Tetapkan yang baru. Siswa yang sudah ada harus masuk ulang dengan password baru, tanpa perlu persetujuan lagi, dan nilai mereka tetap.'),
        Field({ label: 'Password kelas baru', type: 'password', autoComplete: 'new-password', value: st.pw, onInput: (e) => { st.pw = e.target.value; }, required: true }),
        Galat(aReset.galat), Ok(aReset.ok),
        h('button', { class: 'btn btn-primary w-fit', disabled: aReset.sibuk }, 'Ganti password')),
      h('div', { class: 'panel grid gap-3 border-red-200' },
        h('h2', { class: 'text-xl font-bold text-red-700' }, 'Hapus kelas'),
        h('p', { class: 'text-sm text-muted' }, 'Menghapus kelas akan mengeluarkan semua siswa secara otomatis dan menghapus soal serta nilai di kelas ini. Tindakan ini tidak bisa dibatalkan.'),
        Galat(aHapus.galat),
        h('button', { class: 'btn bg-red-600 text-white hover:bg-red-700 w-fit', onClick: async () => {
          if (confirm(`Hapus kelas "${d.kelas.nama}"? Semua siswa akan keluar otomatis.`)) { if (await aHapus.jalan(() => hapusKelas(d.kelas.id))) ke('/guru'); }
        } }, 'Hapus kelas')));
  }

  function vista() {
    if (st.memuat) return h('section', { class: 'wrap py-10' }, 'Memuat…');
    const d = st.data;
    if (!d) return h('section', { class: 'wrap py-10 grid gap-3' }, h('h1', { class: 'text-2xl font-bold' }, 'Kelas tidak ditemukan'),
      Tautan('/guru', { class: 'btn btn-primary w-fit' }, 'Ke dashboard'));
    const { kelas } = d;
    return h('section', { class: 'wrap py-10' },
      Tautan('/guru', { class: 'text-sm text-brand no-underline' }, '← Dashboard'),
      h('h1', { class: 'text-3xl font-extrabold mt-1' }, kelas.nama),
      h('p', { class: 'text-muted mb-5 flex flex-wrap items-center gap-2' }, Badge('biru', JENJANG[kelas.jenjang].nama),
        h('span', { class: 'text-sm' }, kelas.jenjang === 'sd' ? 'Soal sandbox berupa susunan blok' : 'Soal sandbox berupa program yang diketik')),
      h('div', { class: 'mb-5 -mt-3' }, IndikatorTags(kelas.indikator)),
      Tabs({ tab: st.tab, setTab: (k) => { st.tab = k; app.perbarui(); }, daftar: [['siswa', 'Siswa', 0], ['tunggu', 'Halaman tunggu', d.menunggu.length], ['tugas', 'Soal sandbox', 0], ['nilai', 'Penilaian', 0], ['atur', 'Pengaturan', 0]] }),
      st.tab === 'siswa' && tabSiswa(d),
      st.tab === 'tunggu' && tabTunggu(d),
      st.tab === 'tugas' && tabTugas(d),
      st.tab === 'nilai' && tabNilai(d),
      st.tab === 'atur' && tabAtur(d));
  }
  app.sekarang();
}

import { luar as luarEl } from '../../lib/vdom.js';
