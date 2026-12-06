/* Sandbox blok: dipakai guru SD (menyusun soal) dan siswa SD (mengerjakan soal). Setara BlokSandbox. */
import { h, luar } from '../lib/vdom.js';
import { jalankanJS } from '../lib/runner.js';
import { buatEditorBlok } from './editor-blok.js';

export function buatSandboxBlok({ perbarui, state, label, tinggi }) {
  const blok = buatEditorBlok({ state, label, tinggi });
  let hasil = { teks: 'Susun blok, lalu tekan Jalankan.', galat: false };
  let sibuk = false;

  async function jalankan() {
    const kode = blok.kode() ?? '';
    if (!kode.trim()) {
      const r = { logs: [], error: 'Susun minimal satu blok dulu sebelum menjalankan.' };
      hasil = { teks: r.error, galat: true };
      perbarui();
      return r;
    }
    sibuk = true;
    hasil = { teks: 'Menjalankan…', galat: false };
    perbarui();
    const r = await jalankanJS(kode, 3000);
    hasil = { teks: r.error ? r.error : r.logs.join('\n') || '(Belum ada yang ditampilkan.)', galat: !!r.error };
    sibuk = false;
    perbarui();
    return r;
  }

  return {
    jalankan,
    kode: () => blok.kode() ?? '',
    state: () => blok.state(),
    vista({ tombol }) {
      return h('div', null,
        luar(blok.el),
        h('div', { class: 'flex flex-wrap gap-2 my-3' },
          h('button', { type: 'button', class: 'btn btn-primary', disabled: sibuk, onClick: jalankan }, 'Jalankan'),
          tombol),
        h('pre', { 'aria-live': 'polite', class: `m-0 p-3.5 min-h-[80px] max-h-56 overflow-auto font-mono text-sm whitespace-pre-wrap border border-line rounded-lg ${hasil.galat ? 'text-red-700 bg-red-50' : 'bg-white'}` }, hasil.teks),
        h('p', { class: 'text-xs text-muted mt-2' }, 'Editor blok memakai mouse atau layar sentuh.'));
    },
    bongkar: () => blok.bongkar(),
  };
}
