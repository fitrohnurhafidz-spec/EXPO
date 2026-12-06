const KUNCI = 'lesgo.selesai';
export const EVENT_PROGRES = 'lesgo:progres';

export function ambilSelesai() {
  try { return JSON.parse(localStorage.getItem(KUNCI) || '[]'); } catch { return []; }
}

export function tandaiSelesai(id) {
  const d = ambilSelesai();
  if (!d.includes(id)) d.push(id);
  try { localStorage.setItem(KUNCI, JSON.stringify(d)); } catch { /* storage diblokir */ }
  window.dispatchEvent(new Event(EVENT_PROGRES));
}
