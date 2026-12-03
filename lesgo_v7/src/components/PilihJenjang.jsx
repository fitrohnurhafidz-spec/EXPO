import { JENJANG } from '../data/modules';

/* Pilihan satu jenjang (SD/SMP/SMA) berbentuk kartu radio. */
export default function PilihJenjang({ name, value, onChange, legend, hint }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-navy mb-1">{legend}</legend>
      <div className="grid grid-cols-3 gap-3">
        {Object.entries(JENJANG).map(([k, j]) => (
          <label key={k} className={`cursor-pointer border-2 rounded-xl p-3 text-center focus-within:outline focus-within:outline-[3px] focus-within:outline-brand ${value === k ? 'border-brand bg-sky' : 'border-line hover:border-brand'}`}>
            <input type="radio" name={name} value={k} checked={value === k} onChange={(e) => onChange(e.target.value)} className="sr-only" />
            <span className="block text-xl font-extrabold text-navy">{j.nama}</span>
            <span className="block text-xs text-muted">{j.kelas}</span>
          </label>
        ))}
      </div>
      {hint && <span className="block text-xs text-muted mt-1">{hint}</span>}
    </fieldset>
  );
}
