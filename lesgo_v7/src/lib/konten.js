import { useEffect, useState } from 'react';
import { MODUL } from '../data/modules';
import { baca } from '../api/db';

/* Modul bawaan digabung dengan perubahan konten dari admin (judul, ringkasan, durasi, level, indikator). */
export function modulGabung() {
  const k = baca().konten || {};
  return MODUL.map((m) => (k[m.id] ? { ...m, ...k[m.id] } : m));
}

export function useKonten() {
  const [, paksa] = useState(0);
  useEffect(() => {
    const f = () => paksa((x) => x + 1);
    window.addEventListener('lesgo:db', f); window.addEventListener('storage', f);
    return () => { window.removeEventListener('lesgo:db', f); window.removeEventListener('storage', f); };
  }, []);
  const daftar = modulGabung();
  return { MODUL: daftar, cariModul: (id) => daftar.find((m) => m.id === id) };
}
