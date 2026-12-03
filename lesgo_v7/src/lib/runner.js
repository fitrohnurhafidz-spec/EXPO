/* Sandbox eksekusi kode LesGo (WBS 4.2).
 * JavaScript dan Python dijalankan di Web Worker: tanpa akses DOM/cookie/localStorage halaman,
 * dan worker dihentikan paksa bila melewati batas waktu. */

const JS_WORKER = `
var logs = [];
function fmt(v){
  if (typeof v === 'string') return v;
  if (v === undefined) return 'undefined';
  try { return typeof v === 'object' ? JSON.stringify(v) : String(v); } catch(e){ return String(v); }
}
var konsol = { log: function(){ logs.push(Array.prototype.map.call(arguments, fmt).join(' ')); } };
konsol.info = konsol.warn = konsol.error = konsol.log;
self.onmessage = function(ev){
  var err = null;
  try { new Function('console', ev.data.kode)(konsol); }
  catch(e){ err = (e && e.name ? e.name + ': ' : '') + (e && e.message ? e.message : String(e)); }
  self.postMessage({ logs: logs, error: err });
};`;

const PY_WORKER = `
var pyodide = null;
self.onmessage = async function(ev){
  var d = ev.data;
  if (d.type === 'init') {
    try {
      importScripts(d.base + 'pyodide.js');
      pyodide = await loadPyodide({ indexURL: d.base });
      self.postMessage({ type: 'ready' });
    } catch (e) { self.postMessage({ type: 'initerror', error: String(e && e.message || e) }); }
    return;
  }
  var logs = [], err = null;
  pyodide.setStdout({ batched: function(s){ logs.push(s); } });
  try {
    var g = pyodide.globals.get('dict')();
    await pyodide.runPythonAsync(d.kode, { globals: g });
    g.destroy();
  } catch (e) {
    var baris = String(e && e.message || e).trim().split('\\n');
    err = baris[baris.length - 1];
  }
  self.postMessage({ type: 'result', logs: logs, error: err });
};`;

const buatWorker = (src) => {
  const url = URL.createObjectURL(new Blob([src], { type: 'application/javascript' }));
  return { worker: new Worker(url), url };
};

export function jalankanJS(kode, batas = 3000) {
  return new Promise((resolve) => {
    let w;
    try { w = buatWorker(JS_WORKER); } catch {
      return resolve({ logs: [], error: 'Peramban ini tidak mendukung penjalanan kode.' });
    }
    let selesai = false;
    const akhir = (hasil) => {
      if (selesai) return;
      selesai = true;
      clearTimeout(timer);
      w.worker.terminate();
      URL.revokeObjectURL(w.url);
      resolve(hasil);
    };
    const timer = setTimeout(() => akhir({
      logs: [], error: 'Kodemu berjalan terlalu lama dan dihentikan. Periksa perulangan yang tidak berhenti.',
    }), batas);
    w.worker.onmessage = (ev) => akhir({ logs: ev.data.logs, error: ev.data.error });
    w.worker.onerror = (ev) => akhir({ logs: [], error: ev.message || 'Terjadi kesalahan saat menjalankan kode.' });
    w.worker.postMessage({ kode: String(kode) });
  });
}

/* ---------- Python (Pyodide) ----------
 * Alamat Pyodide bisa diganti ke salinan lokal untuk mode offline:
 * letakkan berkas pyodide di public/pyodide/ lalu set VITE_PYODIDE_URL=./pyodide/ */
const PYODIDE_URL = import.meta.env.VITE_PYODIDE_URL || 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

let py = null; // { worker, url, siap: Promise }

function mulaiPython() {
  const w = buatWorker(PY_WORKER);
  const base = new URL(PYODIDE_URL, location.href).href;
  const siap = new Promise((resolve, reject) => {
    const t = setTimeout(() => { reject(new Error('Memuat Python terlalu lama. Periksa koneksi internet.')); }, 90000);
    w.worker.onmessage = (ev) => {
      if (ev.data.type === 'ready') { clearTimeout(t); resolve(); }
      else if (ev.data.type === 'initerror') { clearTimeout(t); reject(new Error('Gagal memuat Python: ' + ev.data.error)); }
    };
    w.worker.postMessage({ type: 'init', base });
  });
  return { ...w, siap };
}

function matikanPython() {
  if (!py) return;
  py.worker.terminate();
  URL.revokeObjectURL(py.url);
  py = null;
}

export async function jalankanPython(kode, { batas = 5000, onMuat } = {}) {
  if (!py) { py = mulaiPython(); onMuat && onMuat(); }
  try { await py.siap; } catch (e) { matikanPython(); return { logs: [], error: e.message }; }
  const sekarang = py;
  return new Promise((resolve) => {
    let selesai = false;
    const timer = setTimeout(() => {
      if (selesai) return;
      selesai = true;
      matikanPython(); // Python dimuat ulang pada jalan berikutnya
      resolve({ logs: [], error: 'Kodemu berjalan terlalu lama dan dihentikan. Periksa perulangan yang tidak berhenti.' });
    }, batas);
    sekarang.worker.onmessage = (ev) => {
      if (ev.data.type !== 'result' || selesai) return;
      selesai = true;
      clearTimeout(timer);
      resolve({ logs: ev.data.logs, error: ev.data.error });
    };
    sekarang.worker.postMessage({ type: 'run', kode: String(kode) });
  });
}
