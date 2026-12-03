import { forwardRef, useImperativeHandle, useState } from 'react';
import CodeEditor from './CodeEditor';
import { jalankanJS, jalankanPython } from '../lib/runner';

/* Editor + sandbox yang dipakai guru (membuat soal) dan siswa (mengerjakan soal). */
const SandboxPanel = forwardRef(function SandboxPanel({ bahasa, kode, setKode, label, tombol }, ref) {
  const [hasil, setHasil] = useState({ teks: 'Tekan Jalankan untuk melihat hasil.', galat: false });
  const [sibuk, setSibuk] = useState(false);

  async function jalankan() {
    setSibuk(true);
    setHasil({ teks: bahasa === 'python' ? 'Menjalankan Python… (pertama kali butuh beberapa detik)' : 'Menjalankan…', galat: false });
    const r = bahasa === 'python' ? await jalankanPython(kode) : await jalankanJS(kode, 3000);
    const teks = r.logs.join('\n');
    setHasil({ teks: r.error ? (teks ? teks + '\n' : '') + r.error : teks || '(Belum ada yang ditampilkan.)', galat: !!r.error });
    setSibuk(false);
    return r;
  }
  useImperativeHandle(ref, () => ({ jalankan }));

  return (
    <div>
      <CodeEditor value={kode} onChange={setKode} bahasa={bahasa} label={label} tinggi="220px" />
      <div className="flex flex-wrap gap-2 my-3">
        <button type="button" className="btn btn-primary" disabled={sibuk} onClick={jalankan}>Jalankan</button>
        {tombol}
      </div>
      <pre aria-live="polite" className={`m-0 p-3.5 min-h-[80px] max-h-56 overflow-auto font-mono text-sm whitespace-pre-wrap border border-line rounded-lg ${hasil.galat ? 'text-red-700 bg-red-50' : 'bg-white'}`}>{hasil.teks}</pre>
    </div>
  );
});
export default SandboxPanel;
