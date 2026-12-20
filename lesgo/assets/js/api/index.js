/* JSON API client. All persistent state is owned by the PHP/MySQL backend. */
const API_URL = new URL(window.LESGO_KONFIG?.apiUrl || 'api/index.php', window.location.href);
const syncChannel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('lesgo.sync');

syncChannel?.addEventListener('message', () => {
  window.dispatchEvent(new Event('lesgo:db'));
  window.dispatchEvent(new CustomEvent('lesgo:sesi', { detail: { refresh: true } }));
});

function emitSessionChange(user, refresh = false) {
  window.dispatchEvent(new CustomEvent('lesgo:sesi', { detail: { user, refresh } }));
}

async function request(action, method = 'GET', data = {}) {
  const url = new URL(API_URL);
  url.searchParams.set('action', action);
  const headers = { Accept: 'application/json' };
  const options = {
    method,
    credentials: 'same-origin',
    headers,
  };
  if (method === 'GET') {
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    });
  } else {
    headers['Content-Type'] = 'application/json';
    headers['X-CSRF-Token'] = document.querySelector('meta[name="csrf-token"]')?.content || '';
    options.body = JSON.stringify(data);
  }
  const response = await fetch(url, options);
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('Server mengirim respons yang tidak dapat dibaca.');
  }
  if (!response.ok) throw new Error(result.error || `Permintaan gagal (${response.status}).`);
  if (method !== 'GET') {
    window.dispatchEvent(new Event('lesgo:db'));
    syncChannel?.postMessage('changed');
  }
  return result;
}

export async function sesiUser() {
  return request('auth.session');
}

export async function daftarSiswa(data) {
  const user = await request('auth.registerStudent', 'POST', data);
  emitSessionChange(user);
  return user;
}

export async function daftarGuru(data) {
  const user = await request('auth.registerTeacher', 'POST', data);
  emitSessionChange(user);
  return user;
}

export async function masuk(data) {
  const user = await request('auth.login', 'POST', data);
  emitSessionChange(user);
  return user;
}

export async function keluar() {
  await request('auth.logout', 'POST');
  emitSessionChange(null);
}

export async function hapusNotif(id) {
  await request('notifications.delete', 'DELETE', { id });
  emitSessionChange(await sesiUser());
}

export async function ubahJenjang(jenjang) {
  return request('student.grade', 'PATCH', { jenjang });
}

export async function gabungKelas(data) {
  return request('student.joinClass', 'POST', data);
}

export async function masukUlang(data) {
  return request('student.rejoinClass', 'POST', data);
}

export async function keluarKelas(kelasId) {
  return request('student.leaveClass', 'DELETE', { kelasId });
}

export async function kelasSiswa() {
  return request('student.classes');
}

export async function detailKelasSiswa(id) {
  return request('student.class', 'GET', { id });
}

export async function detailTugasSiswa(id) {
  return request('student.task', 'GET', { id });
}

export async function kumpulkan(data) {
  return request('student.submitTask', 'POST', data);
}

export async function buatKelas(data) {
  return request('teacher.createClass', 'POST', data);
}

export async function kelasGuru() {
  return request('teacher.classes');
}

export async function kelasLengkap(id) {
  return request('teacher.class', 'GET', { id });
}

export async function setujuiSiswa(id) {
  return request('teacher.approveMember', 'POST', { id });
}

export async function tolakSiswa(id) {
  return request('teacher.removeMember', 'DELETE', { id });
}

export async function keluarkanSiswa(id) {
  return request('teacher.kickMember', 'DELETE', { id });
}

export async function resetPasswordKelas(data) {
  return request('teacher.classPassword', 'PATCH', data);
}

export async function ubahNamaKelas(data) {
  return request('teacher.renameClass', 'PATCH', data);
}

export async function ubahIndikatorKelas(data) {
  return request('teacher.classIndicators', 'PUT', data);
}

export async function hapusKelas(id) {
  return request('teacher.deleteClass', 'DELETE', { id });
}

export async function buatTugas(data) {
  return request('teacher.createTask', 'POST', data);
}

export async function hapusTugas(id) {
  return request('teacher.deleteTask', 'DELETE', { id });
}

export async function beriNilai(data) {
  return request('teacher.gradeSubmission', 'PATCH', data);
}

export async function ubahPassword(data) {
  await request('account.password', 'PATCH', data);
  emitSessionChange(await sesiUser());
}

export async function ajukanUlangGuru(data) {
  await request('teacher.resubmit', 'PATCH', data);
  emitSessionChange(await sesiUser());
}

export async function ringkasanAdmin() {
  return request('admin.summary');
}

export async function daftarGuruAdmin() {
  return request('admin.teachers');
}

export async function daftarPengguna() {
  return request('admin.users');
}

export async function daftarKelasAdmin() {
  return request('admin.classes');
}

export async function putuskanGuru(data) {
  return request('admin.reviewTeacher', 'POST', data);
}

export async function nonaktifkanUser(data) {
  return request('admin.userStatus', 'PATCH', { ...data, aktif: false });
}

export async function aktifkanUser(id) {
  return request('admin.userStatus', 'PATCH', { id, aktif: true });
}

export async function hapusUser(id) {
  return request('admin.deleteUser', 'DELETE', { id });
}

export async function resetPasswordUser(data) {
  return request('admin.resetPassword', 'POST', data);
}

export async function tambahAdmin(data) {
  return request('admin.createAdmin', 'POST', data);
}

export async function hapusKelasAdmin(id) {
  return request('admin.deleteClass', 'DELETE', { id });
}

export async function logAudit() {
  return request('admin.audit');
}

export async function ubahKonten(data) {
  return request('admin.updateModuleContent', 'PATCH', data);
}

export async function resetKonten(id) {
  return request('admin.resetModuleContent', 'DELETE', { id });
}

export async function daftarModul() {
  return request('modules.list');
}

export async function daftarProgres() {
  return request('progress.publicList');
}

export async function simpanProgres(id) {
  return request('progress.complete', 'POST', { id });
}
