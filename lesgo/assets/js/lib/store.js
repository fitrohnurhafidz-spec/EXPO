import { daftarProgres, simpanProgres } from '../api/index.js';
import { ambilUser } from './auth.js';

let selesai = [];
export const EVENT_PROGRES = 'lesgo:progres';

export async function muatSelesai() {
  const user = ambilUser();
  selesai = user && user.role === 'siswa' ? await daftarProgres() : [];
  window.dispatchEvent(new Event(EVENT_PROGRES));
  return selesai;
}

export function ambilSelesai() {
  return [...selesai];
}

export async function tandaiSelesai(id) {
  const user = ambilUser();
  if (user && user.role === 'siswa') {
    await simpanProgres(id);
  }
  if (!selesai.includes(id)) selesai.push(id);
  window.dispatchEvent(new Event(EVENT_PROGRES));
}

window.addEventListener('lesgo:user', () => {
  muatSelesai().catch((error) => console.error('Gagal memuat progres LesGo:', error));
});

window.addEventListener('lesgo:db', () => {
  if (ambilUser()?.role === 'siswa') {
    muatSelesai().catch((error) => console.error('Gagal memperbarui progres LesGo:', error));
  }
});
