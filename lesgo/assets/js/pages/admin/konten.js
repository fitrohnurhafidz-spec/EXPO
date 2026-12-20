import { h } from '../../lib/vdom.js';
import { resetKonten, ubahKonten } from '../../api/index.js';
import { ELEMEN, JENJANG } from '../../data/modules.js';
import { modulGabung, muatKonten } from '../../lib/konten.js';
import { dengarkan } from '../../lib/siklus.js';
import { buatAksi } from '../../lib/aksi.js';
import { Alert, Area, Field, Galat, Ok, inputCls } from '../../lib/ui.js';

const FASE = ['Fase C', 'Fase D', 'Fase E', 'Fase F'];
const LEVEL = ['Pemula', 'Dasar', 'Menengah'];

export function buatKonten(app) {
  const st = { id: modulGabung()[0].id, versi: 0 };
  const onDb = () => app.perbarui();
  window.addEventListener('lesgo:db', onDb); window.addEventListener('storage', onDb);

  // Formulir per modul (status hilang saat modul diganti atau setelah "Kembalikan ke bawaan").
  const formModul = (m) => app.ambil(`konten-form:${m.id}:${st.versi}`, () => ({
    f: { judul: m.judul, ringkasan: m.ringkasan, durasi: m.durasi, level: m.level, indikator: m.indikator.map((i) => ({ ...i })) },
    s: buatAksi(app.perbarui), r: buatAksi(app.perbarui),
  }));

  return {
    bongkar() { window.removeEventListener('lesgo:db', onDb); window.removeEventListener('storage', onDb); },
    vista() {
      const MODUL = modulGabung();
      const m = MODUL.find((x) => x.id === st.id);
      const { f, s, r } = formModul(m);
      const ubahInd = (i, k, v) => { f.indikator = f.indikator.map((x, j) => (j === i ? { ...x, [k]: v } : x)); app.perbarui(); };
      const isi = (k) => ({ value: f[k], onInput: (e) => { f[k] = e.target.value; } });
      return h('div', { class: 'grid gap-4' },
        Alert('info', 'Admin dapat mengubah judul, ringkasan, durasi, level, dan pemetaan indikator tiap modul. Isi materi dan kode contoh tetap di kode program.'),
        h('label', { class: 'block max-w-md' }, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Modul'),
          h('select', { class: inputCls, value: st.id, onChange: (e) => { st.id = e.target.value; app.perbarui(); } },
            MODUL.map((x) => h('option', { key: x.id, value: x.id }, JENJANG[x.jenjang].nama, ' — ', x.judul)))),
        h('form', { class: 'panel grid gap-4', noValidate: true, onSubmit: (e) => { e.preventDefault(); s.jalan(async () => { await ubahKonten({ modulId: m.id, ...f }); await muatKonten(); }, 'Konten modul disimpan dan langsung tampil di beranda dan halaman modul.'); } },
          h('div', { class: 'grid sm:grid-cols-[1fr_160px_160px] gap-4' },
            Field({ label: 'Judul modul', ...isi('judul'), required: true }),
            Field({ label: 'Durasi', ...isi('durasi') }),
            h('label', { class: 'block' }, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Level'),
              h('select', { class: inputCls, value: f.level, onChange: (e) => { f.level = e.target.value; } }, LEVEL.map((l) => h('option', { key: l }, l))))),
          Area({ label: 'Ringkasan', ...isi('ringkasan'), rows: 2, required: true }),
          h('fieldset', { class: 'grid gap-3' },
            h('legend', { class: 'text-sm font-semibold text-navy mb-1' }, 'Pemetaan indikator kurikulum'),
            f.indikator.map((i, n) => h('div', { key: n, class: 'border border-line rounded-xl p-3 grid gap-3 bg-mist' },
              h('div', { class: 'grid sm:grid-cols-[1fr_140px_auto] gap-3 items-end' },
                h('label', { class: 'block' }, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Elemen ', n + 1),
                  h('select', { class: inputCls, value: i.elemen, onChange: (e) => ubahInd(n, 'elemen', e.target.value) }, Object.values(ELEMEN).map((x) => h('option', { key: x }, x)))),
                h('label', { class: 'block' }, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Fase'),
                  h('select', { class: inputCls, value: i.fase, onChange: (e) => ubahInd(n, 'fase', e.target.value) }, FASE.map((x) => h('option', { key: x }, x)))),
                h('button', { type: 'button', class: 'btn btn-text btn-sm text-red-700', 'aria-label': `Hapus indikator ${n + 1}`, onClick: () => { f.indikator = f.indikator.filter((_, j) => j !== n); app.perbarui(); } }, 'Hapus')),
              Area({ label: 'Deskripsi indikator', rows: 2, value: i.deskripsi, onInput: (e) => ubahIndSenyap(i, e.target.value) }))),
            h('button', { type: 'button', class: 'btn btn-ghost btn-sm w-fit', onClick: () => { f.indikator = [...f.indikator, { elemen: Object.values(ELEMEN)[0], fase: (f.indikator[0] && f.indikator[0].fase) || 'Fase D', deskripsi: '' }]; app.perbarui(); } }, 'Tambah indikator')),
          Galat(s.galat || r.galat), Ok(s.ok || r.ok),
          h('div', { class: 'flex gap-2' },
            h('button', { class: 'btn btn-primary', disabled: s.sibuk }, 'Simpan konten'),
            h('button', { type: 'button', class: 'btn btn-text', onClick: () => {
              if (confirm('Kembalikan modul ini ke konten bawaan?')) r.jalan(async () => { await resetKonten(m.id); await muatKonten(); }).then((ok) => { if (ok) { st.versi += 1; app.perbarui(); } });
            } }, 'Kembalikan ke bawaan'))));
    },
  };
}
// Mengetik di deskripsi cukup memperbarui objek indikatornya (tanpa menggambar ulang tiap huruf).
function ubahIndSenyap(i, v) { i.deskripsi = v; }
