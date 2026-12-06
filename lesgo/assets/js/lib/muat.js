/* Pemuat pustaka pihak ketiga secara malas (hanya saat halaman yang butuh dibuka),
 * supaya beranda tetap ringan di jaringan sekolah.
 *   - CodeMirror 5  : editor kode JavaScript/Python
 *   - Blockly       : editor blok untuk jenjang SD
 * Alamat bisa diganti ke salinan lokal lewat config.js. Bila gagal dimuat, fungsi mengembalikan null
 * dan komponen memakai cadangan sederhana (textarea / pesan). */
import { KONFIG } from '../config.js';

const cache = {};
function sekali(kunci, fn) {
  if (!cache[kunci]) cache[kunci] = fn().catch((e) => { delete cache[kunci]; throw e; });
  return cache[kunci];
}

function skrip(url, batas = 20000) {
  return sekali('js:' + url, () => new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = url;
    const t = setTimeout(() => { s.remove(); reject(new Error('Waktu habis memuat ' + url)); }, batas);
    s.onload = () => { clearTimeout(t); resolve(); };
    s.onerror = () => { clearTimeout(t); s.remove(); reject(new Error('Gagal memuat ' + url)); };
    document.head.appendChild(s);
  }));
}

function gaya(url) {
  if ([...document.styleSheets].some((x) => x.href === url) || document.querySelector(`link[data-lesgo="${url}"]`)) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = url; l.dataset.lesgo = url;
  document.head.appendChild(l);
}

export const muatEditor = () => sekali('codemirror', async () => {
  const b = KONFIG.codemirrorUrl;
  gaya(b + 'codemirror.min.css');
  await skrip(b + 'codemirror.min.js');
  await Promise.all(['mode/javascript/javascript.min.js', 'mode/python/python.min.js', 'addon/selection/active-line.min.js',
    'addon/edit/closebrackets.min.js', 'addon/edit/matchbrackets.min.js'].map((f) => skrip(b + f)));
  return window.CodeMirror;
}).catch(() => null);

export const muatBlockly = () => sekali('blockly', async () => {
  const b = KONFIG.blocklyUrl;
  await skrip(b + 'blockly_compressed.js');
  await skrip(b + 'blocks_compressed.js');
  await skrip(b + 'javascript_compressed.js');
  await skrip(b + 'msg/id.js');
  try { window.Blockly.setLocale(window.Blockly.Msg); } catch { /* msg/id.js sudah terpasang sendiri */ }
  return window.Blockly;
}).catch(() => null);
