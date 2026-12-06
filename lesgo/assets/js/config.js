/* Pengaturan LesGo. Bisa diganti dari index.php lewat window.LESGO_KONFIG (lihat index.php).
 * Untuk mode offline, salin pustaka ke folder lokal lalu isi alamatnya di sini. */
const k = window.LESGO_KONFIG || {};

export const KONFIG = {
  // false saat memakai backend sungguhan (menyembunyikan catatan demo di halaman Masuk)
  modeDemo: k.modeDemo !== false,
  pyodideUrl: k.pyodideUrl || 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',
  codemirrorUrl: k.codemirrorUrl || 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/',
  blocklyUrl: k.blocklyUrl || 'https://cdn.jsdelivr.net/npm/blockly@11.1.1/',
};
