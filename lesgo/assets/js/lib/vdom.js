/* Mesin tampilan mini LesGo (pengganti React).
 *
 *  h(tag, props, ...anak)  membuat deskripsi elemen
 *  luar(node)              menyisipkan elemen DOM yang dikelola pihak lain (editor kode / blok)
 *  render(wadah, vnode)    menyelaraskan DOM dengan deskripsi: elemen lama dipakai ulang,
 *                          sehingga fokus, isi input, dan posisi gulir tidak hilang saat tampilan diperbarui
 *  buatApp(wadah, vista)   render yang dijadwalkan ulang lewat perbarui(), plus daftar "komponen berstatus"
 *
 * Aturan identitas anak mengikuti React: anak tanpa key dikenali dari urutannya di dalam induk
 * (atau di dalam arraynya), anak ber-key dikenali dari key-nya. Nilai null/false tetap memegang posisi. */

export const h = (tag, props, ...anak) => ({ tag, props: props || {}, anak });
export const luar = (node) => ({ luar: node });

const teks = (v) => typeof v === 'string' || typeof v === 'number';
const NAMA = { htmlFor: 'for', colSpan: 'colspan', autoComplete: 'autocomplete', noValidate: 'novalidate', tabIndex: 'tabindex', readOnly: 'readonly' };
const BOOL = new Set(['required', 'disabled', 'hidden', 'open', 'novalidate', 'readonly', 'multiple']);

function ratakan(daftar, awalan = '', hasil = []) {
  daftar.forEach((c, i) => {
    if (c == null || c === false || c === true) return;
    if (Array.isArray(c)) { ratakan(c, awalan + i + '.', hasil); return; }
    const kunci = typeof c === 'object' && c.props && c.props.key != null ? 'k' + c.props.key : i;
    hasil.push({ id: awalan + kunci, v: c });
  });
  return hasil;
}

function cocok(a, b) {
  if (teks(a)) return teks(b);
  if (teks(b)) return false;
  if (a.luar || b.luar) return a.luar === b.luar;
  return a.tag === b.tag;
}

function setProp(el, k, v) {
  if (k === 'key' || k === 'ref' || k === 'value' || k === 'checked') return;
  if (k === 'html') { if (el.innerHTML !== v) el.innerHTML = v; return; }
  if (k.length > 2 && k.startsWith('on')) {
    const n = k.slice(2).toLowerCase();
    el._e = el._e || {};
    if (!el._e[n]) el.addEventListener(n, (ev) => { const f = el._e[n]; if (f) f(ev); });
    el._e[n] = v || null;
    return;
  }
  if (k === 'class' || k === 'className') { const s = v || ''; if (el.className !== s) el.className = s; return; }
  if (k === 'style') {
    if (typeof v === 'string') el.style.cssText = v;
    else { el.removeAttribute('style'); Object.assign(el.style, v || {}); }
    return;
  }
  const nama = NAMA[k] || k;
  if (BOOL.has(nama)) { if (v) el.setAttribute(nama, ''); else el.removeAttribute(nama); return; }
  const aria = nama.startsWith('aria-');
  if (v == null || (v === false && !aria)) { el.removeAttribute(nama); return; }
  el.setAttribute(nama, v === true ? (aria ? 'true' : '') : String(v));
}

function setProps(el, lama, baru) {
  for (const k in lama) if (!(k in baru)) setProp(el, k, undefined);
  for (const k in baru) if (baru[k] !== lama[k]) setProp(el, k, baru[k]);
}

// value/checked dipasang setelah anak ada (penting untuk <select>) dan dibandingkan dengan DOM yang sebenarnya.
function akhiri(el, props) {
  if ('value' in props) {
    const s = props.value == null ? '' : String(props.value);
    if (el.value !== s) el.value = s;
  }
  if ('checked' in props) el.checked = !!props.checked;
}

function buat(v) {
  if (teks(v)) return document.createTextNode(String(v));
  if (v.luar) return v.luar;
  const el = document.createElement(v.tag);
  el._anak = [];
  setProps(el, {}, v.props);
  if (v.props.html === undefined) selaraskan(el, v.anak);
  akhiri(el, v.props);
  if (v.props.ref) v.props.ref(el);
  return el;
}

function perbaruiNode(l, v) {
  const dom = l.dom;
  if (teks(v)) { const s = String(v); if (dom.nodeValue !== s) dom.nodeValue = s; return dom; }
  if (v.luar) return dom;
  setProps(dom, l.v.props, v.props);
  if (v.props.html === undefined) selaraskan(dom, v.anak);
  akhiri(dom, v.props);
  return dom;
}

function selaraskan(el, anakBaru) {
  const lama = new Map((el._anak || []).map((x) => [x.id, x]));
  const baru = [];
  for (const { id, v } of ratakan(anakBaru)) {
    const l = lama.get(id);
    let dom;
    if (l && cocok(l.v, v)) { dom = perbaruiNode(l, v); lama.delete(id); } else dom = buat(v);
    baru.push({ id, v, dom });
  }
  const dipakai = new Set(baru.map((b) => b.dom));
  for (const l of lama.values()) if (!dipakai.has(l.dom) && l.dom.parentNode === el) el.removeChild(l.dom);
  let kursor = el.firstChild;
  for (const b of baru) {
    if (b.dom === kursor) kursor = kursor.nextSibling; else el.insertBefore(b.dom, kursor);
  }
  el._anak = baru;
}

export function render(wadah, vnode) {
  if (!wadah._anak) wadah._anak = [];
  selaraskan(wadah, [vnode]);
}

/* Daftar "komponen berstatus": objek yang dibuat sekali per kunci dan dibuang
 * (memanggil bongkar()) bila tidak dipakai lagi pada render berikutnya, seperti unmount di React. */
function registri() {
  let pakai = new Set();
  const peta = new Map();
  const tutup = (o) => { try { o && o.bongkar && o.bongkar(); } catch { /* abaikan */ } };
  return {
    ambil(kunci, buatObj) {
      pakai.add(kunci);
      if (!peta.has(kunci)) peta.set(kunci, buatObj());
      return peta.get(kunci);
    },
    selesai() {
      for (const [k, o] of [...peta]) if (!pakai.has(k)) { peta.delete(k); tutup(o); }
      pakai = new Set();
    },
    semua() { for (const o of peta.values()) tutup(o); peta.clear(); },
  };
}

export function buatApp(wadah, vista) {
  const reg = registri();
  let menunggu = false, mati = false;
  const gambar = () => { menunggu = false; if (mati) return; render(wadah, vista()); reg.selesai(); };
  return {
    perbarui() { if (!menunggu && !mati) { menunggu = true; queueMicrotask(gambar); } },
    sekarang() { gambar(); },
    ambil: (kunci, buatObj) => reg.ambil(kunci, buatObj),
    berhenti() { mati = true; reg.semua(); },
  };
}
