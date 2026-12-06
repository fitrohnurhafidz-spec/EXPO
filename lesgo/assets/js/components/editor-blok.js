/* Editor blok Blockly (setara BlocklyEditor di versi React), dimuat malas lewat lib/muat.js.
 * readOnly dipakai guru untuk melihat susunan blok jawaban siswa. */
import { muatBlockly } from '../lib/muat.js';
import { KONFIG } from '../config.js';

const bayang = (type, fields) => ({ shadow: { type, fields } });
const TOOLBOX = {
  kind: 'categoryToolbox',
  contents: [
    { kind: 'category', name: 'Teks', colour: '#1f5fe0', contents: [
      { kind: 'block', type: 'text_print', inputs: { TEXT: bayang('text', { TEXT: 'abc' }) } },
      { kind: 'block', type: 'text' }, { kind: 'block', type: 'text_join' }] },
    { kind: 'category', name: 'Angka', colour: '#174cc0', contents: [
      { kind: 'block', type: 'math_number' },
      { kind: 'block', type: 'math_arithmetic', inputs: { A: bayang('math_number', { NUM: 1 }), B: bayang('math_number', { NUM: 1 }) } }] },
    { kind: 'category', name: 'Perulangan', colour: '#0a2a66', contents: [
      { kind: 'block', type: 'controls_repeat_ext', inputs: { TIMES: bayang('math_number', { NUM: 3 }) } },
      { kind: 'block', type: 'controls_for', inputs: { FROM: bayang('math_number', { NUM: 1 }), TO: bayang('math_number', { NUM: 5 }), BY: bayang('math_number', { NUM: 1 }) } }] },
    { kind: 'category', name: 'Logika', colour: '#3b6fd6', contents: [
      { kind: 'block', type: 'controls_if' }, { kind: 'block', type: 'logic_compare' }, { kind: 'block', type: 'logic_boolean' }] },
    { kind: 'category', name: 'Variabel', colour: '#5a8def', custom: 'VARIABLE' },
  ],
};

// Pembangkit kode JavaScript Blockly (nama ekspor berbeda antar versi/bentuk build, jadi dicari dulu).
function pembangkit() {
  const J = window.Blockly.JavaScript || window.javascript || {};
  const gen = J.javascriptGenerator || J;
  const order = (J.Order || gen.Order || {}).NONE;
  return { gen, NONE: order === undefined ? 99 : order };
}
let siap = false;
function siapkan() {
  if (siap) return;
  siap = true;
  // Di LesGo, blok "cetak" menulis ke layar hasil, bukan alert().
  const { gen, NONE } = pembangkit();
  gen.forBlock.text_print = (block, g) => 'console.log(' + (g.valueToCode(block, 'TEXT', NONE) || "''") + ');\n';
}

function sesudahTerpasang(el, fn, sisa = 90) {
  if (el.isConnected || sisa <= 0) fn(); else requestAnimationFrame(() => sesudahTerpasang(el, fn, sisa - 1));
}

export function buatEditorBlok({ state = null, readOnly = false, tinggi = 340, label = 'Editor blok' } = {}) {
  const el = document.createElement('div');
  el.className = 'blockly-box grid place-items-center text-muted';
  el.textContent = 'Memuat editor blok…';
  let ws = null, mati = false, terakhir = state;

  muatBlockly().then((B) => {
    if (mati) return;
    if (!B) { el.textContent = 'Editor blok tidak dapat dimuat. Periksa koneksi internet, lalu muat ulang halaman.'; return; }
    siapkan();
    el.className = 'blockly-box';
    el.textContent = '';
    el.style.height = tinggi + 'px';
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', label);
    sesudahTerpasang(el, () => {
      if (mati) return;
      // media: gambar (tong sampah dll.) diambil dari paket Blockly yang sama, bukan dari situs demo.
      // move: tanpa scrollbar (menutupi blok); area kerja tetap bisa digeser dengan menyeret ruang kosong.
      const umum = { sounds: false, media: KONFIG.blocklyUrl + 'media/', move: { scrollbars: false, drag: true, wheel: false } };
      ws = B.inject(el, readOnly
        ? { ...umum, readOnly: true, zoom: { startScale: 0.9 } }
        : { ...umum, toolbox: TOOLBOX, trashcan: true, grid: { spacing: 24, length: 2, colour: '#d3e2fb', snap: true } });
      if (terakhir) B.serialization.workspaces.load(terakhir, ws);
    });
  });

  return {
    el,
    kode: () => (ws ? pembangkit().gen.workspaceToCode(ws) : ''),
    state: () => (ws ? window.Blockly.serialization.workspaces.save(ws) : null),
    muat(s) { terakhir = s; if (ws) { ws.clear(); window.Blockly.serialization.workspaces.load(s, ws); } },
    bongkar() { mati = true; if (ws) { try { ws.dispose(); } catch { /* abaikan */ } ws = null; } },
  };
}
