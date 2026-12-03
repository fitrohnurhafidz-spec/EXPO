import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { detailKelasSiswa, keluarKelas, masukUlang } from '../../api';
import { useApi, useAksi } from '../../lib/useApi';
import { JENJANG } from '../../data/modules';
import { IndikatorTags } from '../../components/PilihIndikator';
import { Alert, Badge, Field } from '../../components/ui';

export function statusTugas(c) {
  if (!c) return { teks: 'Belum dikumpulkan', warna: 'abu' };
  if (c.nilai != null) return { teks: `Nilai ${c.nilai}`, warna: 'hijau' };
  return { teks: 'Menunggu dinilai', warna: 'kuning' };
}

export default function SiswaKelas() {
  const { id } = useParams();
  const { data, memuat } = useApi(() => detailKelasSiswa(id), [id]);
  const [pw, setPw] = useState('');
  const { galat, sibuk, jalan } = useAksi();

  if (memuat) return <section className="wrap py-10">Memuat…</section>;
  if (!data) return (
    <section className="wrap py-10 grid gap-3">
      <h1 className="text-2xl font-bold">Kelas tidak tersedia</h1>
      <p className="text-muted">Kamu tidak lagi berada di kelas ini, atau kelas sudah dihapus guru.</p>
      <Link className="btn btn-primary w-fit" to="/siswa">Ke dashboard</Link>
    </section>
  );
  const { kelas, status, tugas } = data;

  return (
    <section className="wrap py-10 grid gap-6">
      <div>
        <Link to="/siswa" className="text-sm text-brand no-underline">← Dashboard</Link>
        <h1 className="text-3xl font-extrabold mt-1">{kelas.nama}</h1>
        <p className="text-muted">Guru: {kelas.guru} · Kode {kelas.kode} · Jenjang {JENJANG[kelas.jenjang].nama}</p>
        <div className="mt-2"><IndikatorTags daftar={kelas.indikator} /></div>
      </div>

      {status === 'menunggu' && (
        <div className="panel grid gap-2 max-w-xl">
          <Badge warna="kuning">Halaman tunggu kelas</Badge>
          <h2 className="text-xl font-bold">Menunggu persetujuan guru</h2>
          <p className="text-muted">Permintaanmu sudah terkirim. Beri tahu gurumu kode identitasmu agar bisa dicek. Halaman ini otomatis berubah saat guru menyetujui.</p>
          <button className="btn btn-text w-fit text-red-700 px-0" onClick={() => { if (confirm('Batalkan permintaan dan keluar?')) keluarKelas(kelas.id); }}>Batalkan permintaan</button>
        </div>
      )}

      {status === 'masukUlang' && (
        <form className="panel grid gap-3 max-w-xl" onSubmit={(e) => { e.preventDefault(); jalan(() => masukUlang({ kelasId: kelas.id, pw })); }}>
          <Badge warna="merah">Password kelas diganti</Badge>
          <h2 className="text-xl font-bold">Masuk ulang ke kelas</h2>
          <p className="text-muted">Guru mengganti password kelas. Masukkan password baru dari gurumu. Nilai dan tugasmu tidak berubah.</p>
          <Field label="Password kelas baru" type="password" autoComplete="off" value={pw} onChange={(e) => setPw(e.target.value)} required />
          <Alert>{galat}</Alert>
          <button className="btn btn-primary w-fit" disabled={sibuk}>Masuk ulang</button>
        </form>
      )}

      {status === 'aktif' && (
        <div>
          <h2 className="text-xl font-bold mb-3">Tugas</h2>
          {tugas.length === 0 ? <p className="text-muted">Belum ada tugas dari guru.</p> : (
            <div className="grid gap-3">
              {tugas.map((t) => { const s = statusTugas(t.kumpul); return (
                <Link key={t.id} to={`/siswa/tugas/${t.id}`} className="panel no-underline text-ink hover:border-brand flex flex-wrap items-center justify-between gap-3">
                  <div><h3 className="font-bold text-lg">{t.judul}</h3><p className="text-sm text-muted">{{ python: 'Python', js: 'JavaScript', blok: 'Susun blok' }[t.bahasa]}</p></div>
                  <Badge warna={s.warna}>{s.teks}</Badge>
                </Link>); })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
