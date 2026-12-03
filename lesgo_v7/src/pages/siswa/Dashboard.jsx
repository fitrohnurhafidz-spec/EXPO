import { useState } from 'react';
import { Link } from 'react-router-dom';
import { gabungKelas, keluarKelas, kelasSiswa, ubahJenjang } from '../../api';
import { useUser } from '../../lib/auth';
import { useApi, useAksi } from '../../lib/useApi';
import { JENJANG } from '../../data/modules';
import { Alert, Badge, Field, inputCls, salin } from '../../components/ui';
import NotifList from '../../components/NotifList';

export default function SiswaDashboard() {
  const user = useUser();
  const { data: kelas } = useApi(() => kelasSiswa(), []);
  const jj = useAksi();
  const gb = useAksi();
  const [gabung, setGabung] = useState({ kode: '', pw: '' });
  const [jenjang, setJenjang] = useState(user.jenjang);
  const [tersalin, setTersalin] = useState(false);

  const kirimGabung = async (e) => {
    e.preventDefault();
    if (await gb.jalan(() => gabungKelas(gabung).then((r) => r.pesan))) setGabung({ kode: '', pw: '' });
  };

  return (
    <section className="wrap py-10 grid gap-8">
      <div>
        <h1 className="text-3xl font-extrabold">Halo, {user.nama}</h1>
        <p className="text-muted">Dashboard siswa</p>
      </div>

      <NotifList daftar={user.notif} />

      <div className="grid md:grid-cols-2 gap-6">
        <div className="panel grid gap-4 content-start">
          <h2 className="text-xl font-bold">Profil dan identitas</h2>
          <div>
            <span className="block text-sm font-semibold text-navy mb-1">Kode identitas siswa</span>
            <div className="flex items-center gap-2">
              <code className="text-lg font-bold px-3 py-1.5">{user.kodeSiswa}</code>
              <button className="btn btn-ghost btn-sm" onClick={() => { salin(user.kodeSiswa); setTersalin(true); setTimeout(() => setTersalin(false), 1500); }}>{tersalin ? 'Tersalin' : 'Salin'}</button>
            </div>
            <p className="text-xs text-muted mt-1">Guru melihat kode ini di halaman tunggu kelas untuk memastikan kamu benar siswanya.</p>
          </div>
          <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); jj.jalan(() => ubahJenjang(jenjang), 'Jenjang diperbarui.'); }}>
            <label htmlFor="jenjang" className="text-sm font-semibold text-navy">Jenjang</label>
            <div className="flex gap-2">
              <select id="jenjang" className={inputCls} value={jenjang} onChange={(e) => setJenjang(e.target.value)}>
                {Object.entries(JENJANG).map(([k, j]) => <option key={k} value={k}>{j.nama} ({j.kelas})</option>)}
              </select>
              <button className="btn btn-primary" disabled={jj.sibuk || jenjang === user.jenjang}>Simpan</button>
            </div>
            <Alert>{jj.galat}</Alert><Alert jenis="ok">{jj.ok}</Alert>
            <p className="text-xs text-muted">Jenjang tampil pada data siswa yang dilihat guru. Hanya boleh satu jenjang.</p>
          </form>
        </div>

        <form className="panel grid gap-4 content-start" onSubmit={kirimGabung} noValidate>
          <h2 className="text-xl font-bold">Masuk ke kelas</h2>
          <p className="text-sm text-muted -mt-2">Minta kode dan password kelas dari gurumu. Setelah mengirim, kamu menunggu persetujuan guru.</p>
          <Field label="Kode kelas" value={gabung.kode} onChange={(e) => setGabung({ ...gabung, kode: e.target.value })} required />
          <Field label="Password kelas" type="password" autoComplete="off" value={gabung.pw} onChange={(e) => setGabung({ ...gabung, pw: e.target.value })} required />
          <Alert>{gb.galat}</Alert><Alert jenis="ok">{gb.ok}</Alert>
          <button className="btn btn-primary" disabled={gb.sibuk}>Kirim permintaan</button>
        </form>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-3">Kelasku</h2>
        {!kelas || kelas.length === 0 ? <p className="text-muted">Kamu belum tergabung di kelas mana pun. Kamu boleh masuk ke lebih dari satu kelas.</p> : (
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
            {kelas.map((k) => (
              <article key={k.kelasId} className="panel grid gap-2">
                <div className="flex justify-between items-center gap-2">
                  <h3 className="font-bold text-lg">{k.nama} <Badge>{JENJANG[k.jenjang].nama}</Badge></h3>
                  {k.status === 'menunggu' ? <Badge warna="kuning">Menunggu persetujuan</Badge>
                    : k.masukUlang ? <Badge warna="merah">Masuk ulang</Badge> : <Badge warna="hijau">Aktif</Badge>}
                </div>
                <p className="text-sm text-muted">Guru: {k.guru} · Kode {k.kode}</p>
                <div className="flex justify-between items-center mt-2">
                  <Link className="btn btn-primary btn-sm" to={`/siswa/kelas/${k.kelasId}`}>{k.status === 'menunggu' ? 'Halaman tunggu' : k.masukUlang ? 'Masuk ulang' : 'Buka kelas'}</Link>
                  <button className="btn btn-text btn-sm text-red-700" aria-label={`Keluar kelas ${k.nama}`} onClick={() => { if (confirm(`Keluar dari kelas ${k.nama}?`)) keluarKelas(k.kelasId); }}>Keluar kelas</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <p className="text-sm text-muted">Ingin latihan sendiri? <Link to="/" state={{ gulir: 'modul' }} className="text-brand font-semibold">Buka modul belajar</Link>.</p>
    </section>
  );
}
