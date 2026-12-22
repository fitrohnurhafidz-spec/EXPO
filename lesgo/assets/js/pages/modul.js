import { h, luar, buatApp } from '../lib/vdom.js';
import { Tautan } from '../lib/nav.js';
import { sampai, dengarkan } from '../lib/siklus.js';
// Nama jenjang saja; isi modul datang dari API supaya modul terkunci tidak bocor ke tamu.
const JENJANG = { sd: { nama: 'SD', kelas: 'Kelas 5–6', fase: 'Fase C' }, smp: { nama: 'SMP', kelas: 'Kelas 7–9', fase: 'Fase D' }, sma: { nama: 'SMA', kelas: 'Kelas 10–12', fase: 'Fase E' } };
import { cariModulGabung } from '../lib/konten.js';
import { BLOK } from '../lib/blokState.js';
import { jalankanJS, jalankanPython } from '../lib/runner.js';
import { ambilSelesai, tandaiSelesai, EVENT_PROGRES } from '../lib/store.js';
import { buatEditorKode } from '../components/editor-kode.js';
import { buatEditorBlok } from '../components/editor-blok.js';

export default function ModulePage(main, ctx) {
  const id = ctx.params.id;
  const m0 = cariModulGabung(id);
  const app = buatApp(main, m0 ? vista : tidakAda);
  sampai(() => app.berhenti());

  function tidakAda() {
    return h('section', { class: 'wrap py-16' },
      h('h1', { class: 'text-3xl font-bold' }, 'Modul tidak ditemukan'),
      h('p', { class: 'text-muted mb-4' }, 'Periksa alamatnya, atau pilih modul dari daftar.'),
      Tautan('/', { class: 'btn btn-primary', state: { gulir: 'modul' } }, 'Ke daftar modul'));
  }
  if (!m0) { app.sekarang(); return; }

  const st = {
    bahasa: 'js', mode: m0.blok ? 'blok' : 'kode', verdict: null, sibuk: false,
    hasil: { teks: 'Tekan Jalankan untuk melihat hasil kodemu.', galat: false },
    indikatorOk: ambilSelesai().includes(id),
  };
  const kodeEd = buatEditorKode({ nilai: m0.js.starter, bahasa: 'js', label: 'Editor kode' });
  let blokEd = null;
  dengarkan(window, ['lesgo:db', 'storage', EVENT_PROGRES], () => app.perbarui());
  sampai(() => { kodeEd.bongkar(); if (blokEd) blokEd.bongkar(); });

  const modul = () => cariModulGabung(id) || m0;
  const pakaiBlok = () => !!modul().blok && st.mode === 'blok' && st.bahasa === 'js';
  const sumber = () => (st.bahasa === 'python' ? modul().python : modul().js);
  const ambilKode = () => (pakaiBlok() ? blokEd.kode() : kodeEd.nilai());

  async function eksekusi(periksa) {
    if (st.sibuk) return;
    const m = modul();
    st.sibuk = true; st.verdict = null;
    st.hasil = { teks: st.bahasa === 'python' ? 'Menjalankan Python… (pertama kali butuh beberapa detik untuk memuat)' : 'Menjalankan…', galat: false };
    app.perbarui();
    const kode = ambilKode();
    const r = st.bahasa === 'python' ? await jalankanPython(kode) : await jalankanJS(kode, 3000);
    const teks = r.logs.join('\n');
    if (r.error) {
      st.hasil = { teks: (teks ? teks + '\n' : '') + r.error, galat: true };
      if (periksa) st.verdict = 'gagal';
    } else {
      let out = teks || '(Kode berjalan, tetapi belum ada yang ditampilkan.)';
      if (periksa) {
        const cocok = r.logs.length === m.expected.length && r.logs.every((b, i) => b.trim() === m.expected[i]);
        if (cocok) {
          try {
            await tandaiSelesai(m.id);
            st.verdict = 'lulus';
            st.indikatorOk = true;
          } catch (error) {
            st.verdict = 'gagal';
            out += '\n\nProgres gagal disimpan: ' + error.message;
          }
        }
        else { st.verdict = 'gagal'; out += '\n\nHasil yang diharapkan:\n' + m.expected.join('\n'); }
      }
      st.hasil = { teks: out, galat: false };
    }
    st.sibuk = false;
    app.perbarui();
  }

  function gantiBahasa(b) {
    st.bahasa = b;
    kodeEd.isi((b === 'python' ? modul().python : modul().js).starter);
    kodeEd.bahasa(b);
    st.verdict = null;
    app.perbarui();
  }
  function gantiMode(k) {
    if (k === 'kode' && pakaiBlok()) kodeEd.isi(blokEd.kode());
    if (k === 'blok' && blokEd) blokEd.muat(BLOK[id].starter);
    st.mode = k;
    app.perbarui();
  }
  function reset() {
    if (pakaiBlok()) blokEd.muat(BLOK[id].starter); else kodeEd.isi(sumber().starter);
    st.verdict = null;
    st.hasil = { teks: 'Tekan Jalankan untuk melihat hasil kodemu.', galat: false };
    app.perbarui();
  }
  function isiSolusi() { if (pakaiBlok()) blokEd.muat(BLOK[id].solusi); else kodeEd.isi(sumber().solusi); }

  function vista() {
    const m = modul();
    const j = JENJANG[m.jenjang];
    const selesaiSemua = ambilSelesai();
    const sudahSelesai = selesaiSemua.includes(m.id);
    const tercapai = st.indikatorOk || sudahSelesai;
    const blok = BLOK[m.id];
    const pb = pakaiBlok();
    // Editor blok dibuat saat mode Blok dipakai dan dibuang saat ditinggalkan (seperti dipasang/dilepas di React).
    if (pb && !blokEd) blokEd = buatEditorBlok({ state: blok.starter });
    if (!pb && blokEd) { blokEd.bongkar(); blokEd = null; }
    if (!pb) requestAnimationFrame(() => kodeEd.segarkan());
    const petunjuk = pb ? blok.petunjuk : sumber().petunjuk;
    const daftarModul = modulSemua();
    const idx = daftarModul.findIndex((x) => x.id === m.id);
    const sebelum = daftarModul[idx - 1], sesudah = daftarModul[idx + 1];
    const tombolToggle = (nama, daftar, aktif, fn) => h('div', { class: 'flex rounded-lg border border-line overflow-hidden', role: 'group', 'aria-label': nama },
      daftar.map(([k, n]) => h('button', { key: k, type: 'button', 'aria-pressed': aktif === k, onClick: () => fn(k),
        class: `px-3 py-1 text-sm font-semibold ${aktif === k ? 'bg-brand text-white' : 'bg-white text-brand'}` }, n)));

    return h('section', { class: 'wrap pt-8 pb-14' },
      h('nav', { class: 'text-sm text-muted mb-3', 'aria-label': 'Jejak halaman' },
        Tautan('/', { class: 'text-brand underline' }, 'Beranda'), ' / ',
        Tautan('/', { state: { gulir: 'modul' }, class: 'text-brand underline' }, 'Modul ', j.nama), ' / ', h('span', null, m.judul)),
      h('h1', { class: 'text-3xl sm:text-4xl font-extrabold mb-3' }, m.judul),
      h('div', { class: 'flex flex-wrap gap-2 items-center mb-7' },
        h('span', { class: 'chip chip-blue' }, j.nama, ' · ', j.kelas),
        h('span', { class: 'chip' }, j.fase), h('span', { class: 'chip' }, m.durasi), h('span', { class: 'chip' }, m.level),
        sudahSelesai && h('span', { class: 'text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full' }, 'Selesai')),

      h('div', { class: 'grid lg:grid-cols-[1fr_1.1fr] gap-6 items-start' },
        h('div', { class: 'grid gap-5' },
          h('article', { class: 'panel materi' },
            h('h2', { class: 'text-xl font-bold mb-3' }, 'Materi'),
            m.materi.map((p, i) => h('p', { key: i, html: p })),
            st.bahasa === 'python' && h('p', { class: 'text-sm text-muted bg-sky rounded-lg p-3' }, 'Catatan Python: contoh kode di materi memakai JavaScript. Di Python, pakai ', h('code', null, 'print()'), ' dan lekukan 4 spasi, bukan kurung kurawal.')),
          h('aside', { class: 'panel bg-mist', 'aria-labelledby': 'h-ind' },
            h('h2', { id: 'h-ind', class: 'text-xl font-bold' }, 'Indikator kurikulum'),
            h('p', { class: 'text-muted text-sm' }, 'Ditandai tercapai saat tugas lulus.'),
            h('ul', { class: 'list-none p-0 mt-4 grid gap-3.5' },
              m.indikator.map((ind) => h('li', { key: ind.elemen, class: 'flex gap-3 items-start' },
                h('span', { 'aria-hidden': 'true', class: `flex-none w-[22px] h-[22px] mt-0.5 rounded-full border-2 grid place-items-center text-white text-xs ${tercapai ? 'bg-emerald-600 border-emerald-600' : 'bg-white border-blue-300'}` }, tercapai ? '✓' : ''),
                h('div', null,
                  h('strong', null, ind.elemen), ' ', h('span', { class: 'chip !text-[0.7rem] !py-0' }, ind.fase),
                  h('p', { class: 'text-sm text-muted mt-1' }, ind.deskripsi),
                  h('span', { class: 'sr-only' }, tercapai ? 'Tercapai' : 'Belum tercapai'))))))),

        h('section', { class: 'panel lg:sticky lg:top-20', 'aria-labelledby': 'h-ed' },
          h('div', { class: 'flex flex-wrap justify-between items-center gap-2 mb-3' },
            h('h2', { id: 'h-ed', class: 'text-xl font-bold' }, 'Editor'),
            h('div', { class: 'flex gap-2 flex-wrap' },
              m.blok && st.bahasa === 'js' && tombolToggle('Mode editor', [['blok', 'Blok'], ['kode', 'Kode']], st.mode, gantiMode),
              m.python && tombolToggle('Bahasa pemrograman', [['js', 'JavaScript'], ['python', 'Python']], st.bahasa, gantiBahasa))),

          pb ? luar(blokEd.el) : luar(kodeEd.el),

          pb && h('p', { class: 'text-xs text-muted mt-2' }, 'Editor blok memakai mouse atau layar sentuh. Pengguna keyboard bisa beralih ke mode Kode.'),
          h('div', { class: 'flex flex-wrap gap-2 my-4' },
            h('button', { class: 'btn btn-primary', disabled: st.sibuk, onClick: () => eksekusi(false) }, 'Jalankan'),
            h('button', { class: 'btn btn-ghost', disabled: st.sibuk, onClick: () => eksekusi(true) }, 'Periksa jawaban'),
            h('button', { class: 'btn btn-text', onClick: reset }, 'Reset')),

          h('div', { class: 'border border-line rounded-lg overflow-hidden', 'aria-live': 'polite' },
            h('div', { class: 'flex justify-between items-center px-3.5 py-2 bg-sky text-sm' }, h('strong', null, 'Hasil'),
              st.verdict && h('span', { class: `font-bold text-xs px-3 py-0.5 rounded-full ${st.verdict === 'lulus' ? 'text-emerald-700 bg-emerald-50' : 'text-red-700 bg-red-50'}` }, st.verdict === 'lulus' ? 'Lulus! Semua hasil sesuai.' : 'Belum sesuai')),
            h('pre', { class: `m-0 p-3.5 min-h-[90px] max-h-64 overflow-auto font-mono text-sm whitespace-pre-wrap ${st.hasil.galat ? 'text-red-700 bg-red-50' : 'bg-white'}` }, st.hasil.teks)),

          h('details', { class: 'mt-4 text-sm' },
            h('summary', { class: 'cursor-pointer font-semibold text-brand' }, 'Butuh bantuan?'),
            h('p', { class: 'mt-2' }, petunjuk),
            h('button', { class: 'btn btn-text', onClick: isiSolusi }, 'Isi contoh solusi (untuk demo)')))),

      h('div', { class: 'flex justify-between flex-wrap gap-3 mt-9' },
        sebelum ? Tautan(`/modul/${sebelum.id}`, { class: 'btn btn-ghost' }, '← ', sebelum.judul) : h('span', null),
        sesudah && Tautan(`/modul/${sesudah.id}`, { class: 'btn btn-ghost' }, sesudah.judul, ' →')));
  }
  app.sekarang();
  requestAnimationFrame(() => kodeEd.segarkan());
}
import { modulGabung as modulSemua } from '../lib/konten.js';
