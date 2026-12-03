import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ajukanUlangGuru, buatKelas, kelasGuru } from '../../api';
import { useUser } from '../../lib/auth';
import { useApi, useAksi } from '../../lib/useApi';
import { Alert, Area, Badge, Field } from '../../components/ui';
import NotifList from '../../components/NotifList';
import PilihJenjang from '../../components/PilihJenjang';
import PilihIndikator, { IndikatorTags } from '../../components/PilihIndikator';
import { JENJANG } from '../../data/modules';

export default function GuruDashboard() {
  const user = useUser();
  if (user.status === 'menunggu') return (
    <section className="wrap py-14 max-w-2xl grid gap-3">
      <Badge warna="kuning">Menunggu verifikasi admin</Badge>
      <h1 className="text-3xl font-extrabold">Akunmu sedang diverifikasi</h1>
      <p className="text-muted">Admin memeriksa identitas, sekolah, dan kontakmu. Halaman ini otomatis terbuka begitu akunmu disetujui.</p>
      <NotifList daftar={user.notif} />
      <div className="panel text-sm grid gap-1">
        <div><strong>NIP/NUPTK:</strong> {user.verifikasi.nip}</div>
        <div><strong>Sekolah:</strong> {user.verifikasi.sekolah}</div>
        <div><strong>HP:</strong> {user.verifikasi.hp}</div>
        {user.kelasAwal && <div><strong>Kelas yang disiapkan:</strong> {user.kelasAwal.nama} ({JENJANG[user.kelasAwal.jenjang]?.nama || '-'}, kode {user.kelasAwal.kode})</div>}
      </div>
    </section>
  );
  if (user.status === 'ditolak') return (
    <section className="wrap py-14 max-w-2xl grid gap-3">
      <Badge warna="merah">Pendaftaran ditolak</Badge>
      <h1 className="text-3xl font-extrabold">Akun guru belum disetujui</h1>
      <p><strong>Alasan admin:</strong> {user.alasan}</p>
      <p className="text-muted">Hubungi admin bila ingin pengajuanmu dibuka kembali. Admin dapat membukanya tanpa kamu perlu mendaftar ulang.</p>
      <NotifList daftar={user.notif} />
    </section>
  );
  if (user.status === 'perbaikan') return <Perbaikan user={user} />;
  return <Disetujui user={user} />;
}

function Perbaikan({ user }) {
  const { galat, sibuk, jalan } = useAksi();
  const [f, setF] = useState({ ...user.verifikasi });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <section className="wrap py-14 max-w-2xl grid gap-4">
      <Badge warna="kuning">Perlu perbaikan data</Badge>
      <h1 className="text-3xl font-extrabold">Perbaiki data pendaftaranmu</h1>
      <Alert jenis="info"><strong>Catatan admin:</strong> {user.alasan}</Alert>
      <NotifList daftar={user.notif} />
      <form className="panel grid gap-4" noValidate onSubmit={(e) => { e.preventDefault(); jalan(() => ajukanUlangGuru(f)); }}>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="NIP / NUPTK" value={f.nip} onChange={set('nip')} required />
          <Field label="Nama sekolah" value={f.sekolah} onChange={set('sekolah')} required />
          <Field label="Nomor HP / WhatsApp" type="tel" value={f.hp} onChange={set('hp')} required />
        </div>
        <Area label="Keterangan tambahan" value={f.keterangan} onChange={set('keterangan')} />
        <Alert>{galat}</Alert>
        <button className="btn btn-primary w-fit" disabled={sibuk}>Ajukan ulang</button>
      </form>
    </section>
  );
}

function Disetujui({ user }) {
  const { data: daftar } = useApi(() => kelasGuru(), []);
  const { galat, ok, sibuk, jalan } = useAksi();
  const [f, setF] = useState({ nama: '', jenjang: '', indikator: [], kode: '', pw: '' });

  const kirim = async (e) => {
    e.preventDefault();
    if (await jalan(() => buatKelas(f).then(() => 'Kelas dibuat. Bagikan kode dan password-nya ke siswa.'))) setF({ nama: '', jenjang: '', indikator: [], kode: '', pw: '' });
  };

  return (
    <section className="wrap py-10 grid gap-8">
      <div>
        <h1 className="text-3xl font-extrabold">Halo, {user.nama}</h1>
        <p className="text-muted">Dashboard guru · {user.verifikasi.sekolah}</p>
      </div>
      <NotifList daftar={user.notif} />

      <form onSubmit={kirim} className="panel grid gap-4" noValidate>
        <h2 className="text-xl font-bold">Buat kelas baru</h2>
        <p className="text-sm text-muted -mt-2">Kamu bisa membuat lebih dari satu kelas. Password kelas tidak bisa dilihat lagi setelah dibuat, tetapi bisa direset kapan saja.</p>
        <PilihJenjang name="jenjang-kelas" legend="Jenjang kelas (wajib, pilih satu)" value={f.jenjang} onChange={(v) => setF({ ...f, jenjang: v })}
          hint="SD: soal sandbox berupa susunan blok. SMP dan SMA: soal sandbox berupa program yang diketik. Jenjang tidak bisa diubah setelah kelas dibuat." />
        <PilihIndikator legend="Indikator kurikulum kelas (wajib, boleh pilih lebih dari satu)" value={f.indikator} onChange={(v) => setF({ ...f, indikator: v })}
          hint="Indikator ini menjadi fokus capaian kelas dan tampil di halaman kelas untuk guru dan siswa." />
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Nama kelas" value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
          <Field label="Kode kelas" hint="4–12 huruf/angka" value={f.kode} onChange={(e) => setF({ ...f, kode: e.target.value })} required />
          <Field label="Password kelas" type="password" autoComplete="new-password" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} required />
        </div>
        <Alert>{galat}</Alert><Alert jenis="ok">{ok}</Alert>
        <button className="btn btn-primary w-fit" disabled={sibuk}>Buat kelas</button>
      </form>

      <div>
        <h2 className="text-xl font-bold mb-3">Kelasku</h2>
        {!daftar || daftar.length === 0 ? <p className="text-muted">Belum ada kelas. Buat kelas pertamamu di atas.</p> : (
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(280px,1fr))]">
            {daftar.map((k) => (
              <Link key={k.id} to={`/guru/kelas/${k.id}`} className="panel no-underline text-ink hover:border-brand grid gap-1">
                <div className="flex justify-between items-center gap-2"><h3 className="font-bold text-lg">{k.nama}</h3><span className="flex gap-1.5"><Badge>{JENJANG[k.jenjang].nama}</Badge>{k.menunggu > 0 && <Badge warna="kuning">{k.menunggu} menunggu</Badge>}</span></div>
                <p className="text-sm text-muted">Kode <code>{k.kode}</code></p>
                <IndikatorTags daftar={k.indikator} />
                <p className="text-sm mt-1">{k.aktif} siswa · {k.tugas} tugas</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
