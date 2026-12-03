import { useState } from 'react';
import { resetKonten, ubahKonten } from '../../api';
import { ELEMEN, JENJANG } from '../../data/modules';
import { useKonten } from '../../lib/konten';
import { useAksi } from '../../lib/useApi';
import { Alert, Area, Field, inputCls } from '../../components/ui';

const FASE = ['Fase C', 'Fase D', 'Fase E', 'Fase F'];
const LEVEL = ['Pemula', 'Dasar', 'Menengah'];

export default function Konten() {
  const { MODUL } = useKonten();
  const [id, setId] = useState(MODUL[0].id);
  const [versi, setVersi] = useState(0);
  const m = MODUL.find((x) => x.id === id);
  return (
    <div className="grid gap-4">
      <Alert jenis="info">Admin dapat mengubah judul, ringkasan, durasi, level, dan pemetaan indikator tiap modul. Isi materi dan kode contoh tetap di kode program.</Alert>
      <label className="block max-w-md"><span className="block text-sm font-semibold text-navy mb-1">Modul</span>
        <select className={inputCls} value={id} onChange={(e) => setId(e.target.value)}>
          {MODUL.map((x) => <option key={x.id} value={x.id}>{JENJANG[x.jenjang].nama} — {x.judul}</option>)}</select></label>
      <Form key={m.id + versi} m={m} setelahReset={() => setVersi((x) => x + 1)} />
    </div>
  );
}

function Form({ m, setelahReset }) {
  const [f, setF] = useState({ judul: m.judul, ringkasan: m.ringkasan, durasi: m.durasi, level: m.level, indikator: m.indikator.map((i) => ({ ...i })) });
  const s = useAksi(), r = useAksi();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const ubahInd = (i, k, v) => setF({ ...f, indikator: f.indikator.map((x, j) => (j === i ? { ...x, [k]: v } : x)) });
  return (
    <form className="panel grid gap-4" noValidate onSubmit={(e) => { e.preventDefault(); s.jalan(() => ubahKonten({ modulId: m.id, ...f }), 'Konten modul disimpan dan langsung tampil di beranda dan halaman modul.'); }}>
      <div className="grid sm:grid-cols-[1fr_160px_160px] gap-4">
        <Field label="Judul modul" value={f.judul} onChange={set('judul')} required />
        <Field label="Durasi" value={f.durasi} onChange={set('durasi')} />
        <label className="block"><span className="block text-sm font-semibold text-navy mb-1">Level</span>
          <select className={inputCls} value={f.level} onChange={set('level')}>{LEVEL.map((l) => <option key={l}>{l}</option>)}</select></label>
      </div>
      <Area label="Ringkasan" value={f.ringkasan} onChange={set('ringkasan')} rows={2} required />
      <fieldset className="grid gap-3">
        <legend className="text-sm font-semibold text-navy mb-1">Pemetaan indikator kurikulum</legend>
        {f.indikator.map((i, n) => (
          <div key={n} className="border border-line rounded-xl p-3 grid gap-3 bg-mist">
            <div className="grid sm:grid-cols-[1fr_140px_auto] gap-3 items-end">
              <label className="block"><span className="block text-sm font-semibold text-navy mb-1">Elemen {n + 1}</span>
                <select className={inputCls} value={i.elemen} onChange={(e) => ubahInd(n, 'elemen', e.target.value)}>{Object.values(ELEMEN).map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className="block"><span className="block text-sm font-semibold text-navy mb-1">Fase</span>
                <select className={inputCls} value={i.fase} onChange={(e) => ubahInd(n, 'fase', e.target.value)}>{FASE.map((x) => <option key={x}>{x}</option>)}</select></label>
              <button type="button" className="btn btn-text btn-sm text-red-700" aria-label={`Hapus indikator ${n + 1}`} onClick={() => setF({ ...f, indikator: f.indikator.filter((_, j) => j !== n) })}>Hapus</button>
            </div>
            <Area label="Deskripsi indikator" rows={2} value={i.deskripsi} onChange={(e) => ubahInd(n, 'deskripsi', e.target.value)} />
          </div>))}
        <button type="button" className="btn btn-ghost btn-sm w-fit" onClick={() => setF({ ...f, indikator: [...f.indikator, { elemen: Object.values(ELEMEN)[0], fase: f.indikator[0]?.fase || 'Fase D', deskripsi: '' }] })}>Tambah indikator</button>
      </fieldset>
      <Alert>{s.galat || r.galat}</Alert><Alert jenis="ok">{s.ok || r.ok}</Alert>
      <div className="flex gap-2">
        <button className="btn btn-primary" disabled={s.sibuk}>Simpan konten</button>
        <button type="button" className="btn btn-text" onClick={() => { if (confirm('Kembalikan modul ini ke konten bawaan?')) r.jalan(() => resetKonten(m.id)).then((ok) => ok && setelahReset()); }}>Kembalikan ke bawaan</button>
      </div>
    </form>
  );
}
