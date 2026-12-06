/* Status aksi (galat, pesan sukses, sedang berjalan). Setara useAksi. */
export function buatAksi(perbarui) {
  const a = {
    galat: '', ok: '', sibuk: false,
    setGalat(v) { a.galat = v; perbarui(); },
    setOk(v) { a.ok = v; perbarui(); },
    async jalan(fn, pesanOk = '') {
      a.galat = ''; a.ok = ''; a.sibuk = true; perbarui();
      try { const r = await fn(); a.ok = typeof r === 'string' ? r : pesanOk; return true; }
      catch (e) { a.galat = e.message; return false; }
      finally { a.sibuk = false; perbarui(); }
    },
  };
  return a;
}
