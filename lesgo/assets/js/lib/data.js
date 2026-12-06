/* Memuat data dari lapisan API dan memuat ulang otomatis saat data berubah
 * (termasuk perubahan dari tab lain, mis. siswa meminta masuk kelas). Setara useApi.
 * berhenti() melepas listener; juga otomatis saat halaman ditinggalkan. */
import { sampai } from './siklus.js';

export function ikutData(fn, saat) {
  let hidup = true;
  const muat = () => {
    fn().then((data) => hidup && saat({ data, galat: null, memuat: false }))
      .catch((e) => hidup && saat({ data: null, galat: e.message, memuat: false }));
  };
  const berhenti = () => { hidup = false; window.removeEventListener('lesgo:db', muat); window.removeEventListener('storage', muat); };
  window.addEventListener('lesgo:db', muat); window.addEventListener('storage', muat);
  sampai(berhenti);
  muat();
  return { muat, berhenti };
}
