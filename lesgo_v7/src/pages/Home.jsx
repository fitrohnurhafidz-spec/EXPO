import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ELEMEN, ELEMEN_DESKRIPSI, JENJANG } from '../data/modules';
import { useKonten } from '../lib/konten';
import { useSelesai } from '../lib/store';

const gulirKe = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export default function Home() {
  const [pilih, setPilih] = useState('');
  const selesai = useSelesai();
  const { MODUL } = useKonten();
  const { state } = useLocation();

  useEffect(() => { if (state?.gulir) setTimeout(() => gulirKe(state.gulir), 50); }, [state]);

  const tampil = pilih ? MODUL.filter((m) => m.jenjang === pilih) : MODUL;
  const jml = (k) => MODUL.filter((m) => m.jenjang === k).length;
  const hitung = MODUL.filter((m) => selesai.includes(m.id)).length;

  return (
    <>
      <section className="bg-gradient-to-br from-navy to-brand text-white py-16 sm:py-20">
        <div className="wrap grid md:grid-cols-[1.1fr_.9fr] gap-12 items-center">
          <div>
            <h1 className="text-white text-4xl sm:text-5xl font-extrabold tracking-tight">Tulis kode pertamamu, lihat hasilnya langsung.</h1>
            <p className="text-lg text-blue-100 max-w-xl mt-4">LesGo memandu siswa SD, SMP, dan SMA belajar coding dan kecerdasan artifisial lewat modul singkat dengan editor kode di halaman yang sama.</p>
            <div className="flex flex-wrap gap-3 mt-6">
              <button className="btn bg-white text-navy hover:bg-sky" onClick={() => gulirKe('jenjang')}>Pilih jenjang</button>
              <Link className="btn border-white/70 text-white hover:bg-white/10" to="/modul/sd-1">Coba modul sampel</Link>
            </div>
          </div>
          <div className="bg-white text-ink rounded-2xl shadow-2xl overflow-hidden" aria-label="Contoh editor LesGo">
            <div className="flex items-center gap-1.5 px-4 py-2.5 bg-sky border-b border-line">
              {[0, 1, 2].map((i) => <span key={i} className="w-2.5 h-2.5 rounded-full bg-blue-300" />)}
              <em className="ml-2 not-italic text-xs text-muted font-mono">robot.js</em>
            </div>
            <pre className="m-0 p-4 font-mono text-sm leading-7 overflow-x-auto"><code className="!bg-transparent !p-0"><span className="text-slate-500">{'// Robot sapa'}</span>{'\n'}<span className="text-brand">console</span>{'.log('}<span className="text-teal-700">"Halo!"</span>{');\n'}<span className="text-brand">console</span>{'.log('}<span className="text-teal-700">"Namaku Robot"</span>{');'}</code></pre>
            <div className="bg-mist border-t border-line px-4 py-3 font-mono text-sm">
              <small className="block font-sans font-bold text-muted mb-1">Hasil</small>
              <div>Halo!</div><div>Namaku Robot</div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16" id="jenjang">
        <div className="wrap">
          <h2 className="text-3xl font-bold">Pilih jenjangmu</h2>
          <p className="text-muted">Materi disusun bertingkat sesuai kemampuan kognitif tiap jenjang.</p>
          <div className="grid md:grid-cols-3 gap-4 mt-6" role="group" aria-label="Jenjang">
            {Object.entries(JENJANG).map(([k, j]) => {
              const aktif = pilih === k;
              return (
                <button key={k} type="button" aria-pressed={aktif}
                  onClick={() => { setPilih(aktif ? '' : k); if (!aktif) gulirKe('modul'); }}
                  className={`text-left grid gap-1 p-5 rounded-2xl border-2 transition-colors cursor-pointer ${aktif ? 'border-brand bg-sky' : 'border-line bg-white hover:border-brand'}`}>
                  <span className="w-11 h-11 rounded-xl bg-brand text-white font-extrabold text-xl grid place-items-center mb-1" aria-hidden="true">{j.ikon}</span>
                  <span className="text-2xl font-extrabold text-navy">{j.nama}</span>
                  <span className="font-semibold text-brand text-sm">{j.kelas} · {j.fase}</span>
                  <span className="text-muted text-[0.95rem]">{j.metode}</span>
                  <span className="mt-2 font-bold text-sm text-navy">{jml(k)} modul</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 bg-mist border-y border-line" id="modul">
        <div className="wrap">
          <div className="flex flex-wrap justify-between items-end gap-4 mb-6">
            <div>
              <h2 className="text-3xl font-bold">{pilih ? `Modul ${JENJANG[pilih].nama}` : 'Daftar modul'}</h2>
              <p className="text-muted">{pilih ? `${tampil.length} modul tersedia. Klik jenjang yang sama untuk menampilkan semua.` : 'Pilih jenjang di atas untuk menyaring modul.'}</p>
            </div>
            <div className="min-w-[220px] text-sm font-semibold text-navy" aria-live="polite">
              {hitung} dari {MODUL.length} modul selesai
              <div className="h-2 bg-line rounded-full overflow-hidden mt-1.5"><i className="block h-full bg-brand rounded-full transition-all" style={{ width: `${(hitung / MODUL.length) * 100}%` }} /></div>
            </div>
          </div>
          <div className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
            {tampil.map((m) => {
              const j = JENJANG[m.jenjang];
              return (
                <article key={m.id} className="bg-white border border-line rounded-2xl p-5 flex flex-col gap-2 hover:border-brand">
                  <div className="flex justify-between items-center">
                    <span className="chip chip-blue">{j.nama} · {j.fase}</span>
                    {selesai.includes(m.id) && <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">Selesai</span>}
                  </div>
                  <h3 className="text-lg font-bold">{m.judul}</h3>
                  <p className="text-muted text-[0.95rem]">{m.ringkasan}</p>
                  <ul className="flex flex-wrap gap-1.5 list-none p-0 m-0 mt-1">
                    {[...new Set(m.indikator.map((i) => i.elemen))].map((el) => <li key={el} className="text-xs font-semibold text-navy bg-sky rounded-md px-2 py-0.5">{el}</li>)}
                  </ul>
                  <div className="mt-auto pt-3 flex justify-between items-center gap-2 text-sm">
                    <span className="text-muted">{m.durasi} · {m.level}{m.blok ? ' · Blok' : ''}{m.python ? ' · Python' : ''}</span>
                    <Link className="btn btn-primary btn-sm whitespace-nowrap shrink-0" aria-label={`Buka modul ${m.judul}`} to={`/modul/${m.id}`}>Buka modul</Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16" id="indikator">
        <div className="wrap">
          <h2 className="text-3xl font-bold">Indikator kurikulum di setiap modul</h2>
          <p className="text-muted">Setiap modul dipetakan ke fase dan elemen Capaian Pembelajaran Koding dan KA. Saat tugas lulus, indikatornya ditandai tercapai.</p>
          <div className="grid md:grid-cols-3 gap-5 mt-6">
            {Object.keys(ELEMEN).map((k) => (
              <div key={k} className="border-l-4 border-brand pl-4"><h3 className="font-bold">{ELEMEN[k]}</h3><p className="text-muted">{ELEMEN_DESKRIPSI[k]}</p></div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
