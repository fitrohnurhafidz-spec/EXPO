import { lazy, Suspense, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { JENJANG } from '../data/modules';
import { useKonten } from '../lib/konten';
import { BLOK } from '../lib/blokState';
import { jalankanJS, jalankanPython } from '../lib/runner';
import { tandaiSelesai, useSelesai } from '../lib/store';
import CodeEditor from '../components/CodeEditor';

const BlocklyEditor = lazy(() => import('../components/BlocklyEditor'));

export default function ModulePage() {
  const { id } = useParams();
  const { MODUL, cariModul } = useKonten();
  const m = cariModul(id);
  return m ? <Isi key={m.id} m={m} semua={MODUL} /> : (
    <section className="wrap py-16">
      <h1 className="text-3xl font-bold">Modul tidak ditemukan</h1>
      <p className="text-muted mb-4">Periksa alamatnya, atau pilih modul dari daftar.</p>
      <Link className="btn btn-primary" to="/" state={{ gulir: 'modul' }}>Ke daftar modul</Link>
    </section>
  );
}

function Isi({ m, semua }) {
  const j = JENJANG[m.jenjang];
  const idx = semua.findIndex((x) => x.id === m.id);
  const sebelum = semua[idx - 1], sesudah = semua[idx + 1];
  const selesaiSemua = useSelesai();
  const sudahSelesai = selesaiSemua.includes(m.id);

  const [bahasa, setBahasa] = useState('js');
  const [mode, setMode] = useState(m.blok ? 'blok' : 'kode');
  const sumber = bahasa === 'python' ? m.python : m.js;
  const [kode, setKode] = useState(m.js.starter);
  const [hasil, setHasil] = useState({ teks: 'Tekan Jalankan untuk melihat hasil kodemu.', galat: false });
  const [verdict, setVerdict] = useState(null); // 'lulus' | 'gagal' | null
  const [sibuk, setSibuk] = useState(false);
  const [indikatorOk, setIndikatorOk] = useState(sudahSelesai);
  const blokRef = useRef(null);
  const tercapai = indikatorOk || sudahSelesai;
  const blok = BLOK[m.id];
  const pakaiBlok = m.blok && mode === 'blok' && bahasa === 'js';

  const ambilKode = () => (pakaiBlok ? blokRef.current?.kode() ?? '' : kode);

  async function eksekusi(periksa) {
    if (sibuk) return;
    setSibuk(true); setVerdict(null);
    setHasil({ teks: bahasa === 'python' ? 'Menjalankan Python… (pertama kali butuh beberapa detik untuk memuat)' : 'Menjalankan…', galat: false });
    const r = bahasa === 'python'
      ? await jalankanPython(ambilKode())
      : await jalankanJS(ambilKode(), 3000);
    const teks = r.logs.join('\n');
    if (r.error) {
      setHasil({ teks: (teks ? teks + '\n' : '') + r.error, galat: true });
      if (periksa) setVerdict('gagal');
    } else {
      let out = teks || '(Kode berjalan, tetapi belum ada yang ditampilkan.)';
      if (periksa) {
        const cocok = r.logs.length === m.expected.length && r.logs.every((b, i) => b.trim() === m.expected[i]);
        if (cocok) { setVerdict('lulus'); setIndikatorOk(true); tandaiSelesai(m.id); }
        else { setVerdict('gagal'); out += '\n\nHasil yang diharapkan:\n' + m.expected.join('\n'); }
      }
      setHasil({ teks: out, galat: false });
    }
    setSibuk(false);
  }

  function gantiBahasa(b) {
    setBahasa(b);
    setKode((b === 'python' ? m.python : m.js).starter);
    setVerdict(null);
  }
  function gantiMode(k) {
    if (k === 'kode' && pakaiBlok) setKode(blokRef.current?.kode() ?? '');
    if (k === 'blok') blokRef.current?.muat?.(blok.starter);
    setMode(k);
  }
  const reset = () => {
    if (pakaiBlok) blokRef.current?.muat(blok.starter); else setKode(sumber.starter);
    setVerdict(null);
    setHasil({ teks: 'Tekan Jalankan untuk melihat hasil kodemu.', galat: false });
  };
  const isiSolusi = () => { if (pakaiBlok) blokRef.current?.muat(blok.solusi); else setKode(sumber.solusi); };
  const petunjuk = pakaiBlok ? blok.petunjuk : sumber.petunjuk;

  return (
    <section className="wrap pt-8 pb-14">
      <nav className="text-sm text-muted mb-3" aria-label="Jejak halaman">
        <Link to="/" className="text-brand underline">Beranda</Link> / <Link to="/" state={{ gulir: 'modul' }} className="text-brand underline">Modul {j.nama}</Link> / <span>{m.judul}</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">{m.judul}</h1>
      <div className="flex flex-wrap gap-2 items-center mb-7">
        <span className="chip chip-blue">{j.nama} · {j.kelas}</span>
        <span className="chip">{j.fase}</span><span className="chip">{m.durasi}</span><span className="chip">{m.level}</span>
        {sudahSelesai && <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">Selesai</span>}
      </div>

      <div className="grid lg:grid-cols-[1fr_1.1fr] gap-6 items-start">
        <div className="grid gap-5">
          <article className="panel materi">
            <h2 className="text-xl font-bold mb-3">Materi</h2>
            {m.materi.map((p, i) => <p key={i} dangerouslySetInnerHTML={{ __html: p }} />)}
            {bahasa === 'python' && <p className="text-sm text-muted bg-sky rounded-lg p-3">Catatan Python: contoh kode di materi memakai JavaScript. Di Python, pakai <code>print()</code> dan lekukan 4 spasi, bukan kurung kurawal.</p>}
          </article>

          <aside className="panel bg-mist" aria-labelledby="h-ind">
            <h2 id="h-ind" className="text-xl font-bold">Indikator kurikulum</h2>
            <p className="text-muted text-sm">Ditandai tercapai saat tugas lulus.</p>
            <ul className="list-none p-0 mt-4 grid gap-3.5">
              {m.indikator.map((ind) => (
                <li key={ind.elemen} className="flex gap-3 items-start">
                  <span aria-hidden="true" className={`flex-none w-[22px] h-[22px] mt-0.5 rounded-full border-2 grid place-items-center text-white text-xs ${tercapai ? 'bg-emerald-600 border-emerald-600' : 'bg-white border-blue-300'}`}>{tercapai ? '✓' : ''}</span>
                  <div>
                    <strong>{ind.elemen}</strong> <span className="chip !text-[0.7rem] !py-0">{ind.fase}</span>
                    <p className="text-sm text-muted mt-1">{ind.deskripsi}</p>
                    <span className="sr-only">{tercapai ? 'Tercapai' : 'Belum tercapai'}</span>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <section className="panel lg:sticky lg:top-20" aria-labelledby="h-ed">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
            <h2 id="h-ed" className="text-xl font-bold">Editor</h2>
            <div className="flex gap-2 flex-wrap">
              {m.blok && bahasa === 'js' && (
                <div className="flex rounded-lg border border-line overflow-hidden" role="group" aria-label="Mode editor">
                  {[['blok', 'Blok'], ['kode', 'Kode']].map(([k, n]) => (
                    <button key={k} type="button" aria-pressed={mode === k} onClick={() => gantiMode(k)}
                      className={`px-3 py-1 text-sm font-semibold ${mode === k ? 'bg-brand text-white' : 'bg-white text-brand'}`}>{n}</button>
                  ))}
                </div>
              )}
              {m.python && (
                <div className="flex rounded-lg border border-line overflow-hidden" role="group" aria-label="Bahasa pemrograman">
                  {[['js', 'JavaScript'], ['python', 'Python']].map(([k, n]) => (
                    <button key={k} type="button" aria-pressed={bahasa === k} onClick={() => gantiBahasa(k)}
                      className={`px-3 py-1 text-sm font-semibold ${bahasa === k ? 'bg-brand text-white' : 'bg-white text-brand'}`}>{n}</button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {pakaiBlok ? (
            <Suspense fallback={<div className="blockly-box grid place-items-center text-muted">Memuat editor blok…</div>}>
              <BlocklyEditor ref={blokRef} state={blok.starter} />
            </Suspense>
          ) : (
            <CodeEditor value={kode} onChange={setKode} bahasa={bahasa} label="Editor kode" />
          )}

          {pakaiBlok && <p className="text-xs text-muted mt-2">Editor blok memakai mouse atau layar sentuh. Pengguna keyboard bisa beralih ke mode Kode.</p>}
          <div className="flex flex-wrap gap-2 my-4">
            <button className="btn btn-primary" disabled={sibuk} onClick={() => eksekusi(false)}>Jalankan</button>
            <button className="btn btn-ghost" disabled={sibuk} onClick={() => eksekusi(true)}>Periksa jawaban</button>
            <button className="btn btn-text" onClick={reset}>Reset</button>
          </div>

          <div className="border border-line rounded-lg overflow-hidden" aria-live="polite">
            <div className="flex justify-between items-center px-3.5 py-2 bg-sky text-sm"><strong>Hasil</strong>
              {verdict && <span className={`font-bold text-xs px-3 py-0.5 rounded-full ${verdict === 'lulus' ? 'text-emerald-700 bg-emerald-50' : 'text-red-700 bg-red-50'}`}>{verdict === 'lulus' ? 'Lulus! Semua hasil sesuai.' : 'Belum sesuai'}</span>}
            </div>
            <pre className={`m-0 p-3.5 min-h-[90px] max-h-64 overflow-auto font-mono text-sm whitespace-pre-wrap ${hasil.galat ? 'text-red-700 bg-red-50' : 'bg-white'}`}>{hasil.teks}</pre>
          </div>

          <details className="mt-4 text-sm">
            <summary className="cursor-pointer font-semibold text-brand">Butuh bantuan?</summary>
            <p className="mt-2">{petunjuk}</p>
            <button className="btn btn-text" onClick={isiSolusi}>Isi contoh solusi (untuk demo)</button>
          </details>
        </section>
      </div>

      <div className="flex justify-between flex-wrap gap-3 mt-9">
        {sebelum ? <Link className="btn btn-ghost" to={`/modul/${sebelum.id}`}>← {sebelum.judul}</Link> : <span />}
        {sesudah && <Link className="btn btn-ghost" to={`/modul/${sesudah.id}`}>{sesudah.judul} →</Link>}
      </div>
    </section>
  );
}
