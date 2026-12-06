/* Editor + sandbox yang dipakai guru (membuat soal) dan siswa (mengerjakan soal). Setara SandboxPanel. */
import { h, luar } from '../lib/vdom.js';
import { jalankanJS, jalankanPython } from '../lib/runner.js';
import { buatEditorKode } from './editor-kode.js';

export function buatSandboxKode({ perbarui, bahasa, kode = '', label, tinggi = '220px' }) {
  const editor = buatEditorKode({ nilai: kode, bahasa, label, tinggi });
  let bhs = bahasa;
  let hasil = { teks: 'Tekan Jalankan untuk melihat hasil.', galat: false };
  let sibuk = false;

  async function jalankan() {
    sibuk = true;
    hasil = { teks: bhs === 'python' ? 'Menjalankan Python… (pertama kali butuh beberapa detik)' : 'Menjalankan…', galat: false };
    perbarui();
    const r = bhs === 'python' ? await jalankanPython(editor.nilai()) : await jalankanJS(editor.nilai(), 3000);
    const teks = r.logs.join('\n');
    hasil = { teks: r.error ? (teks ? teks + '\n' : '') + r.error : teks || '(Belum ada yang ditampilkan.)', galat: !!r.error };
    sibuk = false;
    perbarui();
    return r;
  }

  return {
    jalankan,
    kode: () => editor.nilai(),
    isiKode: (v) => editor.isi(v),
    vista({ bahasa: b, tombol }) {
      if (b !== bhs) { bhs = b; editor.bahasa(b); }
      return h('div', null,
        luar(editor.el),
        h('div', { class: 'flex flex-wrap gap-2 my-3' },
          h('button', { type: 'button', class: 'btn btn-primary', disabled: sibuk, onClick: jalankan }, 'Jalankan'),
          tombol),
        h('pre', { 'aria-live': 'polite', class: `m-0 p-3.5 min-h-[80px] max-h-56 overflow-auto font-mono text-sm whitespace-pre-wrap border border-line rounded-lg ${hasil.galat ? 'text-red-700 bg-red-50' : 'bg-white'}` }, hasil.teks));
    },
    bongkar: () => editor.bongkar(),
  };
}
