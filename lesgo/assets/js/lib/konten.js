import { MODUL } from '../data/modules.js';
import { baca } from '../api/db.js';

/* Modul bawaan digabung dengan perubahan konten dari admin (judul, ringkasan, durasi, level, indikator). */
export function modulGabung() {
  const k = baca().konten || {};
  return MODUL.map((m) => (k[m.id] ? { ...m, ...k[m.id] } : m));
}
export const cariModulGabung = (id) => modulGabung().find((m) => m.id === id);
