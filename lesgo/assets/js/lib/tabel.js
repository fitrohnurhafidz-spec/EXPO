/* Tabel responsif. Di layar sempit (< 768px) tabel ditampilkan sebagai kartu (lihat bagian RESPONSIF TAHAP 2
 * di style.css): tiap baris menjadi satu kartu dan tiap sel diberi label dari judul kolomnya.
 *
 * Label diisi di sini (bukan di tiap halaman) supaya semua tabel, termasuk tabel baru di masa depan,
 * otomatis ikut. Penanda memakai atribut data-*, bukan class, karena vdom.js menyetel ulang atribut class
 * pada setiap render sedangkan atribut yang tidak dikenalnya dibiarkan. Hanya tabel ber-<thead> yang diproses. */

function labelKolom(th) {
  const salinan = th.cloneNode(true);
  salinan.querySelectorAll('.sr-only').forEach((n) => n.remove()); // judul khusus pembaca layar (mis. "Aksi") tidak dijadikan label
  return salinan.textContent.trim();
}

function tandai(tabel) {
  const baris = tabel.tHead && tabel.tHead.rows[0];
  if (!baris) return;
  const judul = Array.from(baris.cells, labelKolom);
  if (tabel.getAttribute('data-tabel') !== 'kartu') tabel.setAttribute('data-tabel', 'kartu');
  for (const tbody of tabel.tBodies) {
    for (const tr of tbody.rows) {
      let kolom = 0;
      for (const td of tr.cells) {
        const label = judul[kolom] || '';
        if (td.colSpan === 1 && label) {
          if (td.getAttribute('data-label') !== label) td.setAttribute('data-label', label);
        } else if (td.hasAttribute('data-label')) {
          td.removeAttribute('data-label'); // sel pesan kosong (colSpan) atau kolom tanpa judul
        }
        kolom += td.colSpan;
      }
    }
  }
}

export function pasangTabelResponsif(akar) {
  const jalan = () => akar.querySelectorAll('table').forEach(tandai);
  // Hanya childList: pemasangan atribut di atas tidak memicu pengamat lagi (tidak ada perulangan).
  new MutationObserver(jalan).observe(akar, { childList: true, subtree: true });
  jalan();
}
