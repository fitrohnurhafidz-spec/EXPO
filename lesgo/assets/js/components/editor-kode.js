/* Editor kode (setara CodeEditor di versi React). Memakai CodeMirror 5 bila berhasil dimuat,
 * dan <textarea> biasa sebagai cadangan bila pustaka tidak tersedia (mis. tanpa internet). */
const modeDari = (b) => (b === 'python' ? 'python' : { name: 'javascript' });

export function buatEditorKode({ nilai = '', bahasa = 'js', label = 'Editor kode', tinggi = '300px', saatUbah } = {}) {
  const el = document.createElement('div');
  const CM = typeof window.CodeMirror === 'function' ? window.CodeMirror : null;
  let cm = null, ta = null, mati = false;

  if (CM) {
    cm = CM(el, {
      value: nilai, mode: modeDari(bahasa), lineNumbers: true, styleActiveLine: true, smartIndent: true,
      indentUnit: 2, tabSize: 2, matchBrackets: true, autoCloseBrackets: true, inputStyle: 'contenteditable',
      extraKeys: { Tab: false, 'Shift-Tab': false }, // Tab tetap memindahkan fokus (aksesibilitas keyboard)
    });
    cm.setSize(null, tinggi);
    const input = cm.getInputField();
    input.setAttribute('aria-label', label);
    input.setAttribute('aria-multiline', 'true');
    input.setAttribute('role', 'textbox');
    cm.on('change', () => { if (saatUbah && !mati) saatUbah(cm.getValue()); });
    requestAnimationFrame(() => cm && cm.refresh());
  } else {
    ta = document.createElement('textarea');
    ta.className = 'editor-cadangan';
    ta.style.height = tinggi;
    ta.value = nilai;
    ta.spellcheck = false;
    ta.setAttribute('aria-label', label);
    ta.addEventListener('input', () => { if (saatUbah && !mati) saatUbah(ta.value); });
    el.appendChild(ta);
  }

  return {
    el,
    nilai: () => (cm ? cm.getValue() : ta.value),
    isi(v) { if (cm) { cm.setValue(v); requestAnimationFrame(() => cm && cm.refresh()); } else ta.value = v; },
    segarkan() { if (cm) cm.refresh(); },
    bahasa(b) { if (cm) cm.setOption('mode', modeDari(b)); },
    bongkar() { mati = true; cm = null; },
  };
}
