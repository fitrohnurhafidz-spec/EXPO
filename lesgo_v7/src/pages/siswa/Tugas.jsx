import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { detailTugasSiswa, kumpulkan } from '../../api';
import { useApi, useAksi } from '../../lib/useApi';
import SandboxPanel from '../../components/SandboxPanel';
import BlokSandbox from '../../components/BlokSandbox';
import { Alert, Badge, tgl } from '../../components/ui';

export default function SiswaTugas() {
  const { id } = useParams();
  const { data, memuat } = useApi(() => detailTugasSiswa(id), [id]);
  const [kode, setKode] = useState(null);
  const ref = useRef(null);
  const { galat, ok, sibuk, jalan } = useAksi();

  useEffect(() => { if (data && kode === null) setKode(data.kumpul?.kode ?? data.tugas.starter); }, [data, kode]);

  if (memuat) return <section className="wrap py-10">Memuat…</section>;
  if (!data) return (
    <section className="wrap py-10 grid gap-3">
      <h1 className="text-2xl font-bold">Tugas tidak tersedia</h1>
      <Link className="btn btn-primary w-fit" to="/siswa">Ke dashboard</Link>
    </section>
  );
  const { tugas, kelasNama, kumpul } = data;
  const dinilai = kumpul && kumpul.nilai != null;
  const blok = tugas.bahasa === 'blok';

  const kirim = () => jalan(async () => {
    const r = await ref.current.jalankan();
    if (r.error) throw new Error(blok ? 'Susunan blokmu belum bisa jalan. Perbaiki dulu sebelum dikumpulkan.' : 'Kodemu masih error. Perbaiki dulu sebelum dikumpulkan.');
    await kumpulkan(blok ? { tugasId: tugas.id, kode: ref.current.kode(), blok: ref.current.state(), output: r.logs }
      : { tugasId: tugas.id, kode, output: r.logs });
    return 'Tugas dikumpulkan. Guru akan menilainya.';
  });

  return (
    <section className="wrap py-10 grid gap-6">
      <div>
        <Link to={`/siswa`} className="text-sm text-brand no-underline">← Dashboard</Link>
        <h1 className="text-3xl font-extrabold mt-1">{tugas.judul}</h1>
        <p className="text-muted">{kelasNama} · {{ python: 'Python', js: 'JavaScript', blok: 'Susun blok' }[tugas.bahasa]}</p>
      </div>

      <div className="grid lg:grid-cols-[1fr_1.2fr] gap-6 items-start">
        <div className="grid gap-4">
          <article className="panel"><h2 className="text-xl font-bold mb-2">Soal</h2><p className="whitespace-pre-wrap">{tugas.deskripsi || 'Kerjakan sesuai arahan guru.'}</p></article>
          {kumpul && (
            <article className="panel grid gap-2" aria-labelledby="h-eval">
              <h2 id="h-eval" className="text-xl font-bold">Hasil dan evaluasi</h2>
              <p className="text-sm text-muted">Dikumpulkan {tgl(kumpul.waktu)}</p>
              {kumpul.otomatis != null && <p className="text-sm">Pemeriksaan otomatis: <Badge warna={kumpul.otomatis ? 'hijau' : 'kuning'}>{kumpul.otomatis ? 'Keluaran sesuai' : 'Keluaran belum sesuai'}</Badge></p>}
              {dinilai ? (
                <>
                  <p className="text-3xl font-extrabold text-navy">{kumpul.nilai}<span className="text-base text-muted font-semibold"> / 100</span></p>
                  <p className="text-sm"><strong>Komentar guru:</strong> {kumpul.komentar || '—'}</p>
                </>
              ) : <p className="text-sm"><Badge warna="kuning">Menunggu dinilai guru</Badge></p>}
            </article>
          )}
        </div>

        <div className="panel">
          <h2 className="text-xl font-bold mb-3">Sandbox</h2>
          {(() => {
            const tombolKirim = !dinilai && <button className="btn btn-ghost" disabled={sibuk} onClick={kirim}>{kumpul ? 'Kumpulkan ulang' : 'Kumpulkan'}</button>;
            if (blok) return <BlokSandbox ref={ref} state={kumpul?.blok || tugas.starterBlok || undefined} label="Editor blok jawaban" tombol={tombolKirim} />;
            return kode !== null && <SandboxPanel ref={ref} bahasa={tugas.bahasa} kode={kode} setKode={setKode} label="Editor jawaban" tombol={tombolKirim} />;
          })()}
          <div className="mt-3 grid gap-2"><Alert>{galat}</Alert><Alert jenis="ok">{ok}</Alert>
            {dinilai && <Alert jenis="info">Tugas sudah dinilai sehingga tidak bisa diubah lagi.</Alert>}</div>
        </div>
      </div>
    </section>
  );
}
