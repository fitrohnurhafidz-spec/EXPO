import { jalankanJS, jalankanPython } from './lib/runner.js';
import { h, render } from './lib/vdom.js';

const form = document.querySelector('[data-teacher-task-form]');

/* Memeriksa solusi kode di browser lalu mengisi kunci keluaran formulir. */
async function periksaSolusiKode() {
  const bahasa = form.querySelector('[name="bahasa"]')?.value || 'js';
  const kode = form.querySelector('[name="solusi"]').value;
  const hasil = bahasa === 'python' ? await jalankanPython(kode) : await jalankanJS(kode, 3000);
  const status = form.querySelector('[data-solution-status]');
  if (hasil.error) {
    status.textContent = 'Solusi masih error: ' + hasil.error;
    return;
  }
  form.querySelector('[name="expected"]').value = hasil.logs.join('\n');
  status.textContent = 'Kunci keluaran terisi dari hasil solusimu.';
}

/* Menyimpan susunan Blockly awal dan solusi sebelum form dikirim ke server. */
async function pasangEditorBlok() {
  const { buatEditorBlok } = await import('./components/editor-blok.js');
  const { buatSandboxBlok } = await import('./components/sandbox-blok.js');
  const { muatBlockly } = await import('./lib/muat.js');
  await muatBlockly();
  const starter = buatEditorBlok({ tinggi: 260, label: 'Susunan blok awal untuk siswa' });
  let sandbox;
  const tampilkanSolusi = () => {
    if (sandbox) {
      render(document.getElementById('task-solution-editor'), sandbox.vista({
        tombol: h('button', { type: 'button', class: 'btn btn-ghost', onClick: isiKunci }, 'Jalankan solusi dan isi kunci'),
      }));
    }
  };
  sandbox = buatSandboxBlok({
    perbarui: tampilkanSolusi,
    label: 'Blok solusi',
    tinggi: 300,
  });
  document.getElementById('task-starter-editor').replaceChildren(starter.el);
  tampilkanSolusi();
  form.addEventListener('submit', () => {
    const state = starter.state();
    form.querySelector('[name="starterBlok"]').value = state ? JSON.stringify(state) : '';
  });
  async function isiKunci() {
    const result = await sandbox.jalankan();
    const status = form.querySelector('[data-solution-status]');
    if (result.error) {
      status.textContent = 'Solusi masih error: ' + result.error;
      return;
    }
    form.querySelector('[name="expected"]').value = result.logs.join('\n');
    status.textContent = 'Kunci keluaran terisi dari hasil solusimu.';
  }
  window.addEventListener('pagehide', () => {
    starter.bongkar();
    sandbox.bongkar();
  }, { once: true });
}

/* Mengaktifkan editor/form solusi yang sesuai dengan jenjang kelas. */
async function mulaiFormSoal() {
  if (!form) return;
  if (form.dataset.blockTask === 'true') {
    await pasangEditorBlok();
    return;
  }
  form.querySelector('[data-run-solution]').addEventListener('click', periksaSolusiKode);
}

mulaiFormSoal().catch((error) => {
  console.error('Gagal memuat editor soal:', error);
  const status = form?.querySelector('[data-solution-status]');
  if (status) status.textContent = 'Editor soal tidak dapat dimuat. Muat ulang halaman.';
});
