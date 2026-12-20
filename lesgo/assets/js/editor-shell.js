import { mulaiAuth } from './lib/auth.js';
import { muatEditor } from './lib/muat.js';
import { muatKonten } from './lib/konten.js';
import { muatSelesai } from './lib/store.js';

const root = document.getElementById('editor-root');

/* Memuat ulang halaman PHP tujuan saat tautan hash bawaan editor dipakai. */
function ikutiTautanEditor() {
  const tujuan = location.hash.slice(1);
  if (!tujuan) return;
  if (tujuan === '/' || /^\/modul\/[A-Za-z0-9_-]+$/.test(tujuan) || /^\/siswa\/(?:kelas|tugas)\/\d+$/.test(tujuan)) {
    location.assign(root.dataset.base + tujuan.replace(/^\//, ''));
  }
}

/* Menyiapkan sesi, data awal, dan editor JavaScript pada shell PHP. */
async function mulaiEditor() {
  try {
    await mulaiAuth();
    await muatEditor();
    root.replaceChildren();
    if (root.dataset.editorPage === 'modul') {
      await muatKonten();
      await muatSelesai();
      const halaman = await import('./pages/modul.js');
      halaman.default(root, { params: { id: root.dataset.id } });
    } else {
      const halaman = await import('./pages/siswa/tugas.js');
      halaman.default(root, { params: { id: root.dataset.id } });
    }
    window.addEventListener('hashchange', ikutiTautanEditor);
  } catch (error) {
    console.error('Gagal memuat editor LesGo:', error);
    root.replaceChildren();
    const pesan = document.createElement('p');
    pesan.className = 'text-red-700';
    pesan.setAttribute('role', 'alert');
    pesan.textContent = 'Editor tidak dapat dimuat. Muat ulang halaman atau coba lagi nanti.';
    root.appendChild(pesan);
  }
}

mulaiEditor();
