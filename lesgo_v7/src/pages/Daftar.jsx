import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { daftarGuru, daftarSiswa } from '../api';
import { rumahPeran, useUser } from '../lib/auth';
import { useAksi } from '../lib/useApi';
import { Alert, Area, Field, inputCls } from '../components/ui';
import PilihJenjang from '../components/PilihJenjang';
import PilihIndikator from '../components/PilihIndikator';

export default function Daftar() {
  const user = useUser();
  const nav = useNavigate();
  const [q, setQ] = useSearchParams();
  const peran = q.get('peran') === 'guru' ? 'guru' : 'siswa';
  const { galat, sibuk, jalan, setGalat } = useAksi();
  const [s, setS] = useState({ nama: '', email: '', pw: '', jenjang: '' });
  const [g, setG] = useState({ nama: '', email: '', pw: '', nip: '', sekolah: '', hp: '', keterangan: '', kNama: '', kJenjang: '', kIndikator: [], kKode: '', kPw: '' });
  if (user) return <Navigate to={rumahPeran(user)} replace />;

  const kirim = async (e) => {
    e.preventDefault();
    const ok = await jalan(() => peran === 'siswa' ? daftarSiswa(s)
      : daftarGuru({ ...g, kelasAwal: { nama: g.kNama, jenjang: g.kJenjang, indikator: g.kIndikator, kode: g.kKode, pw: g.kPw } }));
    if (ok) nav(peran === 'siswa' ? '/siswa' : '/guru');
  };
  const set = (o, fn, k) => (e) => fn({ ...o, [k]: e.target.value });

  return (
    <section className="wrap py-12 grid place-items-center">
      <form onSubmit={kirim} className="panel w-full max-w-xl grid gap-4" noValidate>
        <h1 className="text-3xl font-extrabold">Daftar akun</h1>
        <div className="flex rounded-lg border border-line overflow-hidden w-fit" role="group" aria-label="Peran">
          {[['siswa', 'Siswa'], ['guru', 'Guru']].map(([k, n]) => (
            <button key={k} type="button" aria-pressed={peran === k} onClick={() => { setQ({ peran: k }); setGalat(''); }}
              className={`px-5 py-2 font-semibold ${peran === k ? 'bg-brand text-white' : 'bg-white text-brand'}`}>{n}</button>
          ))}
        </div>

        {peran === 'siswa' ? (
          <>
            <Field label="Nama lengkap" value={s.nama} onChange={set(s, setS, 'nama')} required />
            <Field label="Email" type="email" value={s.email} onChange={set(s, setS, 'email')} required />
            <Field label="Password" type="password" autoComplete="new-password" hint="Minimal 6 karakter." value={s.pw} onChange={set(s, setS, 'pw')} required />
            <PilihJenjang name="jenjang" legend="Jenjang (pilih satu)" value={s.jenjang} onChange={(v) => setS({ ...s, jenjang: v })} hint="Kamu bisa menggantinya nanti di dashboard siswa." />
          </>
        ) : (
          <>
            <Alert jenis="info">Akun guru perlu disetujui admin setelah verifikasi data. Isi data dengan benar agar proses cepat.</Alert>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nama lengkap" value={g.nama} onChange={set(g, setG, 'nama')} required />
              <Field label="NIP / NUPTK" value={g.nip} onChange={set(g, setG, 'nip')} required />
              <Field label="Nama sekolah" value={g.sekolah} onChange={set(g, setG, 'sekolah')} required />
              <Field label="Nomor HP / WhatsApp" type="tel" value={g.hp} onChange={set(g, setG, 'hp')} required />
              <Field label="Email (sebaiknya email sekolah)" type="email" value={g.email} onChange={set(g, setG, 'email')} required />
              <Field label="Password" type="password" autoComplete="new-password" hint="Minimal 6 karakter." value={g.pw} onChange={set(g, setG, 'pw')} required />
            </div>
            <Area label="Keterangan tambahan (opsional)" hint="Mis. mata pelajaran yang diampu atau tautan profil sekolah." value={g.keterangan} onChange={set(g, setG, 'keterangan')} />
            <fieldset className="border border-line rounded-xl p-4 grid gap-3">
              <legend className="text-sm font-semibold text-navy px-1">Siapkan kelas pertama (opsional)</legend>
              <p className="text-xs text-muted -mt-1">Kelas dibuat otomatis begitu akunmu disetujui. Kamu juga bisa membuatnya nanti dari dashboard.</p>
              <label className="block"><span className="block text-sm font-semibold text-navy mb-1">Jenjang kelas</span>
                <select className={inputCls} value={g.kJenjang} onChange={set(g, setG, 'kJenjang')}>
                  <option value="">Pilih jenjang…</option><option value="sd">SD (soal berupa blok)</option><option value="smp">SMP (soal berupa program)</option><option value="sma">SMA (soal berupa program)</option>
                </select></label>
              <PilihIndikator legend="Indikator kurikulum kelas (boleh lebih dari satu)" value={g.kIndikator} onChange={(v) => setG({ ...g, kIndikator: v })} />
              <div className="grid sm:grid-cols-3 gap-3">
                <Field label="Nama kelas" value={g.kNama} onChange={set(g, setG, 'kNama')} />
                <Field label="Kode kelas" placeholder="mis. INF7A" value={g.kKode} onChange={set(g, setG, 'kKode')} />
                <Field label="Password kelas" type="password" autoComplete="new-password" value={g.kPw} onChange={set(g, setG, 'kPw')} />
              </div>
            </fieldset>
          </>
        )}
        <Alert>{galat}</Alert>
        <button className="btn btn-primary" disabled={sibuk}>Daftar</button>
        <p className="text-sm text-muted">Sudah punya akun? <Link to="/masuk" className="text-brand font-semibold">Masuk</Link></p>
      </form>
    </section>
  );
}
