/* Siklus hidup halaman: apa pun yang didaftarkan lewat sampai() dijalankan saat halaman ditinggalkan
 * (melepas event listener, membongkar editor, dsb). */
let daftar = [];

export function sampai(fn) { daftar.push(fn); }

export function tutupHalaman() {
  const lama = daftar;
  daftar = [];
  lama.forEach((f) => { try { f(); } catch { /* abaikan */ } });
}

export function dengarkan(target, peristiwa, fn) {
  peristiwa.forEach((e) => target.addEventListener(e, fn));
  sampai(() => peristiwa.forEach((e) => target.removeEventListener(e, fn)));
}
