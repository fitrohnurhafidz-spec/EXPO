import { daftarModul } from '../api/index.js';

let modul = [];

export async function muatKonten() {
  const data = await daftarModul();
  if (!Array.isArray(data)) throw new Error('Data modul dari server tidak valid.');
  modul = data;
  window.dispatchEvent(new Event('lesgo:db'));
  return modul;
}

export function modulGabung() {
  return modul;
}

export const cariModulGabung = (id) => modul.find((item) => item.id === id);
