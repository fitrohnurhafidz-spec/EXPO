import { lazy, Suspense, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { beriNilai, buatTugas, hapusKelas, hapusTugas, kelasLengkap, keluarkanSiswa, resetPasswordKelas, setujuiSiswa, tolakSiswa, ubahIndikatorKelas } from '../../api';
import { useApi, useAksi } from '../../lib/useApi';
import { JENJANG } from '../../data/modules';
import CodeEditor from '../../components/CodeEditor';
import SandboxPanel from '../../components/SandboxPanel';
import PilihIndikator, { IndikatorTags } from '../../components/PilihIndikator';
import BlokSandbox from '../../components/BlokSandbox';

const BlocklyEditor = lazy(() => import('../../components/BlocklyEditor'));
import { Alert, Area, Badge, Field, Tabs, inputCls, tgl } from '../../components/ui';

export default function GuruKelas() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data, memuat } = useApi(() => kelasLengkap(id), [id]);
  const [tab, setTab] = useState('siswa');

  if (memuat) return <section className="wrap py-10">Memuat…</section>;
  if (!data) return (
    <section className="wrap py-10 grid gap-3"><h1 className="text-2xl font-bold">Kelas tidak ditemukan</h1>
      <Link className="btn btn-primary w-fit" to="/guru">Ke dashboard</Link></section>
  );
  const { kelas } = data;
  return (
    <section className="wrap py-10">
      <Link to="/guru" className="text-sm text-brand no-underline">← Dashboard</Link>
      <h1 className="text-3xl font-extrabold mt-1">{kelas.nama}</h1>
      <p className="text-muted mb-5 flex flex-wrap items-center gap-2">Kode kelas <code>{kelas.kode}</code> <Badge>{JENJANG[kelas.jenjang].nama}</Badge>
        <span className="text-sm">{kelas.jenjang === 'sd' ? 'Soal sandbox berupa susunan blok' : 'Soal sandbox berupa program yang diketik'}</span></p>
      <div className="mb-5 -mt-3"><IndikatorTags daftar={kelas.indikator} /></div>
      <Tabs tab={tab} setTab={setTab} daftar={[['siswa', 'Siswa', 0], ['tunggu', 'Halaman tunggu', data.menunggu.length], ['tugas', 'Soal sandbox', 0], ['nilai', 'Penilaian', 0], ['atur', 'Pengaturan', 0]]} />
      {tab === 'siswa' && <TabSiswa d={data} />}
      {tab === 'tunggu' && <TabTunggu d={data} />}
      {tab === 'tugas' && <TabTugas d={data} />}
      {tab === 'nilai' && <TabNilai d={data} />}
      {tab === 'atur' && <TabAtur d={data} selesaiHapus={() => nav('/guru')} />}
    </section>
  );
}

const jj = (k) => (JENJANG[k] ? JENJANG[k].nama : '-');
const NAMA_BAHASA = { js: 'JavaScript', python: 'Python', blok: 'Blok' };

function TabSiswa({ d }) {
  if (!d.aktif.length) return <p className="text-muted">Belum ada siswa di kelas ini. Setujui permintaan di halaman tunggu.</p>;
  return (
    <div className="overflow-x-auto"><table className="w-full text-sm border border-line rounded-xl overflow-hidden">
      <thead className="bg-sky text-left"><tr>{['Nama', 'Jenjang', 'Kode identitas', 'Status', ''].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
      <tbody>{d.aktif.map((s) => (
        <tr key={s.anggotaId} className="border-t border-line">
          <td className="p-3 font-semibold">{s.nama}<div className="text-xs text-muted font-normal">{s.email}</div></td>
          <td className="p-3">{jj(s.jenjang)}</td><td className="p-3"><code>{s.kodeSiswa}</code></td>
          <td className="p-3">{s.masukUlang ? <Badge warna="kuning">Belum masuk ulang</Badge> : <Badge warna="hijau">Aktif</Badge>}</td>
          <td className="p-3 text-right"><button className="btn btn-text btn-sm text-red-700" aria-label={`Keluarkan ${s.nama} dari kelas`} onClick={() => { if (confirm(`Keluarkan ${s.nama} dari kelas?`)) keluarkanSiswa(s.anggotaId); }}>Keluarkan</button></td>
        </tr>))}</tbody>
    </table></div>
  );
}

function TabTunggu({ d }) {
  const { galat, jalan } = useAksi();
  if (!d.menunggu.length) return <p className="text-muted">Tidak ada siswa yang menunggu persetujuan.</p>;
  return (
    <div className="grid gap-3">
      <Alert jenis="info">Cocokkan kode identitas dengan yang disebutkan siswa sebelum menyetujui.</Alert>
      <Alert>{galat}</Alert>
      {d.menunggu.map((s) => (
        <div key={s.anggotaId} className="panel flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold">{s.nama}</h3>
            <p className="text-sm text-muted">Jenjang {jj(s.jenjang)} · Kode identitas <code>{s.kodeSiswa}</code> · {tgl(s.waktu)}</p>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-primary btn-sm" aria-label={`Setujui ${s.nama}`} onClick={() => jalan(() => setujuiSiswa(s.anggotaId))}>Setujui</button>
            <button className="btn btn-ghost btn-sm" aria-label={`Tolak ${s.nama}`} onClick={() => jalan(() => tolakSiswa(s.anggotaId))}>Tolak</button>
          </div>
        </div>))}
    </div>
  );
}

function TabTugas({ d }) {
  const sd = d.kelas.jenjang === 'sd';
  const [buka, setBuka] = useState(false);
  const kosong = { judul: '', deskripsi: '', bahasa: 'js', starter: '', solusi: '', expected: '' };
  const [f, setF] = useState(kosong);
  const ref = useRef(null);        // sandbox solusi (kode atau blok)
  const awalRef = useRef(null);    // susunan blok awal (hanya SD)
  const { galat, ok, sibuk, jalan } = useAksi();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const isiKunci = () => jalan(async () => {
    const r = await ref.current.jalankan();
    if (r.error) throw new Error('Solusi masih error: ' + r.error);
    setF((x) => ({ ...x, expected: r.logs.join('\n') }));
    return 'Kunci keluaran terisi dari hasil solusimu.';
  });
  const simpan = async (e) => {
    e.preventDefault();
    const starterBlok = sd ? awalRef.current?.state() : null;
    if (await jalan(() => buatTugas({ kelasId: d.kelas.id, ...f, starterBlok }).then(() => 'Soal dibuat dan langsung tampil di kelas.'))) { setF(kosong); setBuka(false); }
  };
  const tombolKunci = <button type="button" className="btn btn-ghost" disabled={sibuk} onClick={isiKunci}>Jalankan solusi dan isi kunci</button>;

  return (
    <div className="grid gap-5">
      {!buka ? <button className="btn btn-primary w-fit" onClick={() => setBuka(true)}>Buat soal baru</button> : (
        <form onSubmit={simpan} className="panel grid gap-4" noValidate>
          <h2 className="text-xl font-bold">{sd ? 'Soal sandbox blok (SD)' : 'Soal sandbox program'}</h2>
          <div className={sd ? '' : 'grid sm:grid-cols-[1fr_200px] gap-4'}>
            <Field label="Judul soal" value={f.judul} onChange={set('judul')} required />
            {!sd && <label className="block"><span className="block text-sm font-semibold text-navy mb-1">Bahasa</span>
              <select className={inputCls} value={f.bahasa} onChange={set('bahasa')}><option value="js">JavaScript</option><option value="python">Python</option></select></label>}
          </div>
          <Area label="Deskripsi / perintah soal" rows={4} value={f.deskripsi} onChange={set('deskripsi')} />
          {sd ? (
            <>
              <div><span className="block text-sm font-semibold text-navy mb-1">Susunan blok awal untuk siswa (opsional)</span>
                <Suspense fallback={<p className="text-muted">Memuat editor blok…</p>}><BlocklyEditor ref={awalRef} tinggi={260} label="Susunan blok awal untuk siswa" /></Suspense></div>
              <div><span className="block text-sm font-semibold text-navy mb-1">Blok solusi (hanya untukmu, tidak dikirim ke siswa)</span>
                <BlokSandbox ref={ref} tinggi={300} label="Blok solusi" tombol={tombolKunci} /></div>
            </>
          ) : (
            <>
              <div><span className="block text-sm font-semibold text-navy mb-1">Kode awal untuk siswa (opsional)</span>
                <CodeEditor value={f.starter} onChange={(v) => setF((x) => ({ ...x, starter: v }))} bahasa={f.bahasa} label="Kode awal untuk siswa" tinggi="150px" /></div>
              <div><span className="block text-sm font-semibold text-navy mb-1">Kode solusi (hanya untukmu, tidak dikirim ke siswa)</span>
                <SandboxPanel ref={ref} bahasa={f.bahasa} kode={f.solusi} setKode={(v) => setF((x) => ({ ...x, solusi: v }))} label="Kode solusi" tombol={tombolKunci} /></div>
            </>
          )}
          <Area label="Kunci keluaran (satu baris per keluaran)" hint="Dipakai untuk pemeriksaan otomatis. Kosongkan bila soal dinilai manual sepenuhnya." value={f.expected} onChange={set('expected')} />
          <Alert>{galat}</Alert><Alert jenis="ok">{ok}</Alert>
          <div className="flex gap-2"><button className="btn btn-primary" disabled={sibuk}>Simpan soal</button><button type="button" className="btn btn-text" onClick={() => setBuka(false)}>Batal</button></div>
        </form>
      )}
      {!buka && <Alert jenis="ok">{ok}</Alert>}
      {d.tugas.length === 0 ? (!buka && <p className="text-muted">Belum ada soal. Klik "Buat soal baru" untuk membuat latihan sandbox bagi siswa.</p>) : d.tugas.map((t) => (
        <div key={t.id} className="panel flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="font-bold">{t.judul}</h3>
            <p className="text-sm text-muted">{NAMA_BAHASA[t.bahasa]} · {t.expected.length ? 'Pemeriksaan otomatis aktif' : 'Dinilai manual'} · {d.kumpul.filter((c) => c.tugasId === t.id).length}/{d.aktif.length} terkumpul</p></div>
          <button className="btn btn-text btn-sm text-red-700" aria-label={`Hapus soal ${t.judul}`} onClick={() => { if (confirm(`Hapus soal "${t.judul}" beserta semua jawaban siswa?`)) hapusTugas(t.id); }}>Hapus</button>
        </div>))}
    </div>
  );
}

function TabNilai({ d }) {
  const [tid, setTid] = useState(d.tugas[0]?.id || '');
  const [pilih, setPilih] = useState(null);
  if (!d.tugas.length) return <p className="text-muted">Buat soal terlebih dahulu di tab Soal sandbox.</p>;
  const t = d.tugas.find((x) => x.id === tid) || d.tugas[0];
  const baris = d.aktif.map((s) => ({ s, c: d.kumpul.find((c) => c.tugasId === t.id && c.siswaId === s.siswaId) }));
  const terpilih = baris.find((b) => b.c && b.c.id === pilih);

  return (
    <div className="grid gap-4">
      <label className="block max-w-sm"><span className="block text-sm font-semibold text-navy mb-1">Soal</span>
        <select className={inputCls} value={t.id} onChange={(e) => { setTid(e.target.value); setPilih(null); }}>{d.tugas.map((x) => <option key={x.id} value={x.id}>{x.judul}</option>)}</select></label>
      <div className="grid lg:grid-cols-[1fr_1.2fr] gap-5 items-start">
        <div className="overflow-x-auto"><table className="w-full text-sm border border-line rounded-xl overflow-hidden">
          <thead className="bg-sky text-left"><tr><th className="p-3">Siswa</th><th className="p-3">Status</th><th className="p-3" /></tr></thead>
          <tbody>{baris.length === 0 && <tr><td className="p-3 text-muted" colSpan={3}>Belum ada siswa aktif.</td></tr>}
            {baris.map(({ s, c }) => (
              <tr key={s.siswaId} className="border-t border-line">
                <td className="p-3 font-semibold">{s.nama}<div className="text-xs text-muted font-normal">{jj(s.jenjang)}</div></td>
                <td className="p-3">{!c ? <Badge warna="abu">Belum mengumpulkan</Badge> : c.nilai != null ? <Badge warna="hijau">Nilai {c.nilai}</Badge> : <Badge warna="kuning">Perlu dinilai</Badge>}</td>
                <td className="p-3 text-right">{c && <button className="btn btn-ghost btn-sm" aria-label={`${c.nilai != null ? 'Lihat' : 'Nilai'} jawaban ${s.nama}`} onClick={() => setPilih(c.id)}>{c.nilai != null ? 'Lihat' : 'Nilai'}</button>}</td>
              </tr>))}</tbody>
        </table></div>
        {terpilih && <Penilaian key={terpilih.c.id} s={terpilih.s} c={terpilih.c} t={t} />}
      </div>
    </div>
  );
}

function Penilaian({ s, c, t }) {
  const [nilai, setNilai] = useState(c.nilai ?? (c.otomatis ? '100' : ''));
  const [komentar, setKomentar] = useState(c.komentar || '');
  const { galat, ok, sibuk, jalan } = useAksi();
  return (
    <form className="panel grid gap-3" onSubmit={(e) => { e.preventDefault(); jalan(() => beriNilai({ kumpulId: c.id, nilai, komentar }), 'Nilai tersimpan dan terlihat oleh siswa.'); }} noValidate>
      <h3 className="text-lg font-bold">{s.nama} — {t.judul}</h3>
      <p className="text-xs text-muted">Dikumpulkan {tgl(c.waktu)}</p>
      {c.blok && (
        <div><span className="block text-sm font-semibold text-navy mb-1">Susunan blok jawaban</span>
          <Suspense fallback={<p className="text-muted">Memuat blok…</p>}><BlocklyEditor readOnly state={c.blok} tinggi={260} label="Susunan blok jawaban siswa" /></Suspense></div>
      )}
      <div><span className="block text-sm font-semibold text-navy mb-1">{c.blok ? 'Kode hasil blok' : 'Kode jawaban'}</span>
        <pre className="m-0 p-3 bg-mist border border-line rounded-lg font-mono text-sm overflow-auto max-h-56">{c.kode}</pre></div>
      <div><span className="block text-sm font-semibold text-navy mb-1">Keluaran saat dikumpulkan</span>
        <pre className="m-0 p-3 bg-white border border-line rounded-lg font-mono text-sm overflow-auto max-h-32">{c.output.join('\n') || '(kosong)'}</pre></div>
      {c.otomatis != null && <p className="text-sm">Pemeriksaan otomatis: <Badge warna={c.otomatis ? 'hijau' : 'kuning'}>{c.otomatis ? 'Sesuai kunci' : 'Tidak sesuai kunci'}</Badge></p>}
      <Field label="Nilai (0–100)" type="number" min="0" max="100" value={nilai} onChange={(e) => setNilai(e.target.value)} required />
      <Area label="Komentar / evaluasi" value={komentar} onChange={(e) => setKomentar(e.target.value)} />
      <Alert>{galat}</Alert><Alert jenis="ok">{ok}</Alert>
      <button className="btn btn-primary w-fit" disabled={sibuk}>Simpan nilai</button>
    </form>
  );
}

function TabAtur({ d, selesaiHapus }) {
  const [pw, setPw] = useState('');
  const r = useAksi();
  const h = useAksi();
  const ind = useAksi();
  const [indikator, setIndikator] = useState(d.kelas.indikator);
  return (
    <div className="grid gap-6 max-w-3xl">
      <form className="panel grid gap-3" onSubmit={(e) => { e.preventDefault(); ind.jalan(() => ubahIndikatorKelas({ kelasId: d.kelas.id, indikator }), 'Indikator kurikulum kelas diperbarui.'); }} noValidate>
        <h2 className="text-xl font-bold">Indikator kurikulum</h2>
        <PilihIndikator legend="Indikator yang menjadi fokus kelas (minimal satu)" value={indikator} onChange={setIndikator} />
        <Alert>{ind.galat}</Alert><Alert jenis="ok">{ind.ok}</Alert>
        <button className="btn btn-primary w-fit" disabled={ind.sibuk}>Simpan indikator</button>
      </form>
      <form className="panel grid gap-3" onSubmit={async (e) => { e.preventDefault(); if (await r.jalan(() => resetPasswordKelas({ kelasId: d.kelas.id, pw }), 'Password kelas diganti. Siswa diminta masuk ulang dengan password baru; data mereka tidak berubah.')) setPw(''); }} noValidate>
        <h2 className="text-xl font-bold">Reset password kelas</h2>
        <p className="text-sm text-muted">Lupa password kelas? Tetapkan yang baru. Siswa yang sudah ada harus masuk ulang dengan password baru, tanpa perlu persetujuan lagi, dan nilai mereka tetap.</p>
        <Field label="Password kelas baru" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} required />
        <Alert>{r.galat}</Alert><Alert jenis="ok">{r.ok}</Alert>
        <button className="btn btn-primary w-fit" disabled={r.sibuk}>Ganti password</button>
      </form>
      <div className="panel grid gap-3 border-red-200">
        <h2 className="text-xl font-bold text-red-700">Hapus kelas</h2>
        <p className="text-sm text-muted">Menghapus kelas akan mengeluarkan semua siswa secara otomatis dan menghapus soal serta nilai di kelas ini. Tindakan ini tidak bisa dibatalkan.</p>
        <Alert>{h.galat}</Alert>
        <button className="btn bg-red-600 text-white hover:bg-red-700 w-fit" onClick={async () => { if (confirm(`Hapus kelas "${d.kelas.nama}"? Semua siswa akan keluar otomatis.`)) { if (await h.jalan(() => hapusKelas(d.kelas.id))) selesaiHapus(); } }}>Hapus kelas</button>
      </div>
    </div>
  );
}
