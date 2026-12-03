import { useCallback, useEffect, useState } from 'react';

/* Memuat data dari lapisan API dan memuat ulang otomatis saat data berubah
 * (termasuk perubahan dari tab lain, mis. siswa meminta masuk kelas). */
export function useApi(fn, deps = []) {
  const [s, setS] = useState({ data: null, galat: null, memuat: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const muat = useCallback(() => {
    fn().then((data) => setS({ data, galat: null, memuat: false }))
      .catch((e) => setS({ data: null, galat: e.message, memuat: false }));
  }, deps);
  useEffect(() => {
    muat();
    window.addEventListener('lesgo:db', muat); window.addEventListener('storage', muat);
    return () => { window.removeEventListener('lesgo:db', muat); window.removeEventListener('storage', muat); };
  }, [muat]);
  return { ...s, muat };
}

export function useAksi() {
  const [galat, setGalat] = useState('');
  const [ok, setOk] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const jalan = async (fn, pesanOk = '') => {
    setGalat(''); setOk(''); setSibuk(true);
    try { const r = await fn(); setOk(typeof r === 'string' ? r : pesanOk); return true; }
    catch (e) { setGalat(e.message); return false; }
    finally { setSibuk(false); }
  };
  return { galat, ok, sibuk, jalan, setGalat, setOk };
}
