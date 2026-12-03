export const inputCls = 'w-full border-2 border-line rounded-lg px-3 py-2 bg-white focus:border-brand outline-none';

export function Field({ label, hint, ...p }) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-navy mb-1">{label}</span>
      <input className={inputCls} {...p} />
      {hint && <span className="block text-xs text-muted mt-1">{hint}</span>}
    </label>
  );
}
export function Area({ label, hint, ...p }) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-navy mb-1">{label}</span>
      <textarea className={inputCls} rows={3} {...p} />
      {hint && <span className="block text-xs text-muted mt-1">{hint}</span>}
    </label>
  );
}
export function Alert({ jenis = 'galat', children }) {
  if (!children) return null;
  const cls = jenis === 'galat' ? 'bg-red-50 text-red-700 border-red-200' : jenis === 'info' ? 'bg-sky text-navy border-line' : 'bg-emerald-50 text-emerald-800 border-emerald-200';
  return <div role={jenis === 'galat' ? 'alert' : 'status'} className={`border rounded-lg px-3.5 py-2.5 text-sm ${cls}`}>{children}</div>;
}
export function Badge({ warna = 'biru', children }) {
  const c = { biru: 'bg-sky text-brand-600', hijau: 'bg-emerald-50 text-emerald-700', kuning: 'bg-amber-100 text-amber-800', merah: 'bg-red-50 text-red-700', abu: 'bg-slate-100 text-slate-600' }[warna];
  return <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full ${c}`}>{children}</span>;
}
export function Tabs({ tab, setTab, daftar }) {
  return (
    <div className="tabbar flex flex-wrap gap-1 border-b border-line mb-5" role="group" aria-label="Bagian halaman">
      {daftar.map(([k, n, jml]) => (
        <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}
          className={`px-4 py-2 font-semibold text-sm border-b-2 -mb-px ${tab === k ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-navy'}`}>
          {n}{jml ? <span className="ml-1.5 bg-brand text-white text-xs rounded-full px-1.5 py-0.5"><span className="sr-only">(</span>{jml}<span className="sr-only"> menunggu)</span></span> : null}
        </button>
      ))}
    </div>
  );
}
export const salin = (teks) => { try { navigator.clipboard.writeText(teks); } catch { /* abaikan */ } };
export const tgl = (iso) => (iso ? new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '');
