export default function Ringkasan({ r, buka }) {
  if (!r) return <p className="text-muted">Memuat…</p>;
  const kartu = [['Guru menunggu verifikasi', r.guruMenunggu, true], ['Guru disetujui', r.guruDisetujui], ['Menunggu perbaikan data', r.guruPerbaikan], ['Guru ditolak', r.guruDitolak],
    ['Siswa', r.siswa], ['Admin', r.admin], ['Akun nonaktif', r.nonaktif], ['Kelas', r.kelas], ['Soal sandbox', r.tugas], ['Jawaban terkumpul', r.kumpul]];
  return (
    <div className="grid gap-5">
      {r.guruMenunggu > 0 && (
        <div className="panel bg-amber-50 border-amber-200 flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold">{r.guruMenunggu} akun guru menunggu verifikasi.</p>
          <button className="btn btn-primary btn-sm" onClick={() => buka('verifikasi')}>Buka antrean verifikasi</button>
        </div>
      )}
      <dl className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(200px,1fr))]">
        {kartu.map(([n, v]) => (
          <div key={n} className="panel"><dd className="text-3xl font-extrabold text-navy m-0">{v}</dd><dt className="text-sm text-muted">{n}</dt></div>
        ))}
      </dl>
    </div>
  );
}
