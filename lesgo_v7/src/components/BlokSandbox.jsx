import { forwardRef, lazy, Suspense, useImperativeHandle, useRef, useState } from 'react';
import { jalankanJS } from '../lib/runner';

const BlocklyEditor = lazy(() => import('./BlocklyEditor'));

/* Sandbox blok: dipakai guru SD (menyusun soal) dan siswa SD (mengerjakan soal). */
const BlokSandbox = forwardRef(function BlokSandbox({ state, label, tinggi, tombol }, ref) {
  const blok = useRef(null);
  const [hasil, setHasil] = useState({ teks: 'Susun blok, lalu tekan Jalankan.', galat: false });
  const [sibuk, setSibuk] = useState(false);

  async function jalankan() {
    const kode = blok.current?.kode() ?? '';
    if (!kode.trim()) {
      const r = { logs: [], error: 'Susun minimal satu blok dulu sebelum menjalankan.' };
      setHasil({ teks: r.error, galat: true });
      return r;
    }
    setSibuk(true);
    setHasil({ teks: 'Menjalankan…', galat: false });
    const r = await jalankanJS(kode, 3000);
    setHasil({ teks: r.error ? r.error : r.logs.join('\n') || '(Belum ada yang ditampilkan.)', galat: !!r.error });
    setSibuk(false);
    return r;
  }
  useImperativeHandle(ref, () => ({ jalankan, kode: () => blok.current?.kode() ?? '', state: () => blok.current?.state() }));

  return (
    <div>
      <Suspense fallback={<div className="blockly-box grid place-items-center text-muted">Memuat editor blok…</div>}>
        <BlocklyEditor ref={blok} state={state} label={label} tinggi={tinggi} />
      </Suspense>
      <div className="flex flex-wrap gap-2 my-3">
        <button type="button" className="btn btn-primary" disabled={sibuk} onClick={jalankan}>Jalankan</button>
        {tombol}
      </div>
      <pre aria-live="polite" className={`m-0 p-3.5 min-h-[80px] max-h-56 overflow-auto font-mono text-sm whitespace-pre-wrap border border-line rounded-lg ${hasil.galat ? 'text-red-700 bg-red-50' : 'bg-white'}`}>{hasil.teks}</pre>
      <p className="text-xs text-muted mt-2">Editor blok memakai mouse atau layar sentuh.</p>
    </div>
  );
});
export default BlokSandbox;
