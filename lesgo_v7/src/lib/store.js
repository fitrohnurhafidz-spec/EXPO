import { useEffect, useState } from 'react';

const KUNCI = 'lesgo.selesai';
const EVENT = 'lesgo:progres';

export function ambilSelesai() {
  try { return JSON.parse(localStorage.getItem(KUNCI) || '[]'); } catch { return []; }
}

export function tandaiSelesai(id) {
  const d = ambilSelesai();
  if (!d.includes(id)) d.push(id);
  try { localStorage.setItem(KUNCI, JSON.stringify(d)); } catch { /* storage diblokir */ }
  window.dispatchEvent(new Event(EVENT));
}

export function useSelesai() {
  const [selesai, setSelesai] = useState(ambilSelesai);
  useEffect(() => {
    const f = () => setSelesai(ambilSelesai());
    window.addEventListener(EVENT, f);
    return () => window.removeEventListener(EVENT, f);
  }, []);
  return selesai;
}

export function useOnline() {
  const [on, setOn] = useState(navigator.onLine);
  useEffect(() => {
    const a = () => setOn(true), b = () => setOn(false);
    window.addEventListener('online', a);
    window.addEventListener('offline', b);
    return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b); };
  }, []);
  return on;
}
