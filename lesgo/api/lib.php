<?php
declare(strict_types=1);

require_once __DIR__ . '/koneksi.php';

final class LesGoApiError extends RuntimeException
{
    public function __construct(public readonly int $status, string $message)
    {
        parent::__construct($message);
    }
}

function api_fail(int $status, string $message): never
{
    throw new LesGoApiError($status, $message);
}

function api_json(mixed $value, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    exit;
}

function api_input(): array
{
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        return $_GET;
    }
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    try {
        $data = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        api_fail(400, 'Format JSON tidak valid.');
    }
    if (!is_array($data)) {
        api_fail(400, 'Isi permintaan harus berupa objek JSON.');
    }
    return $data;
}

function api_method(string $expected): void
{
    $method = $_SERVER['LESGO_API_METHOD'] ?? ($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if ($method !== $expected) {
        header('Allow: ' . $expected);
        api_fail(405, 'Metode permintaan tidak didukung.');
    }
}

function api_text(mixed $value): string
{
    return trim(is_scalar($value) ? (string)$value : '');
}

function api_decode(?string $value, mixed $fallback = null): mixed
{
    if ($value === null || $value === '') {
        return $fallback;
    }
    return json_decode($value, true, 512, JSON_THROW_ON_ERROR);
}

function api_encode(mixed $value): string
{
    return json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
}

function api_db(): PDO
{
    return pdo();
}

/* Menentukan jalur aplikasi agar halaman, API, dan editor memakai cookie yang sama. */
function lesgo_base_path(): string
{
    $scriptPath = str_replace('\\', '/', (string)($_SERVER['SCRIPT_NAME'] ?? ''));
    if (preg_match('~^(.*)/(?:api|app)/index\.php$~', $scriptPath, $matches)) {
        return $matches[1] === '' ? '/' : $matches[1];
    }
    $directory = str_replace('\\', '/', dirname($scriptPath));
    return $directory === '.' || $directory === '/' ? '/' : rtrim($directory, '/');
}

/* Memulai sesi PHP dengan nama dan cakupan cookie yang sama di seluruh aplikasi. */
function lesgo_start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $basePath = lesgo_base_path();
    $isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    session_name('lesgo_session');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => $basePath === '/' ? '/' : $basePath . '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

/* Mengambil atau membuat token CSRF untuk sesi aktif. */
function lesgo_csrf_token(): string
{
    if (!isset($_SESSION['csrf']) || !is_string($_SESSION['csrf']) || !preg_match('/^[a-f0-9]{64}$/', $_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

/* Menolak perubahan data yang tidak membawa token CSRF yang sesuai. */
function lesgo_require_csrf(mixed $token): void
{
    if (!is_string($token) || !hash_equals(lesgo_csrf_token(), $token)) {
        api_fail(403, 'Sesi formulir kedaluwarsa. Muat ulang halaman.');
    }
}

function api_require_user(?string $role = null, bool $approvedTeacher = false): array
{
    $stmt = api_db()->prepare('SELECT id_pengguna, nama, peran, status_akun, status_verifikasi FROM pengguna WHERE id_pengguna = ?');
    $stmt->execute([$_SESSION['user_id'] ?? 0]);
    $user = $stmt->fetch();
    if (!$user || $user['status_akun'] !== 'aktif') {
        unset($_SESSION['user_id']);
        api_fail(401, 'Silakan masuk terlebih dahulu.');
    }
    if ($role !== null && $user['peran'] !== $role) {
        api_fail(403, 'Kamu tidak punya akses ke fitur ini.');
    }
    if ($approvedTeacher && $user['status_verifikasi'] !== 'disetujui') {
        api_fail(403, 'Akun guru belum disetujui admin.');
    }
    return $user;
}

function api_user(int $id): ?array
{
    $db = api_db();
    $stmt = $db->prepare(
        'SELECT u.id_pengguna, u.nama, u.email, u.peran, u.id_jenjang, j.kode_jenjang,
                u.kode_siswa, u.status_akun, u.alasan_nonaktif, u.status_verifikasi,
                u.alasan_verifikasi, u.wajib_ganti_sandi, u.tanggal_daftar,
                g.sekolah, g.no_hp, g.keterangan, g.cek_identitas, g.cek_sekolah,
                g.cek_kontak, g.kelas_awal
         FROM pengguna u
         LEFT JOIN jenjang j ON j.id_jenjang = u.id_jenjang
         LEFT JOIN data_guru g ON g.id_pengguna = u.id_pengguna
         WHERE u.id_pengguna = ?'
    );
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) {
        return null;
    }

    $notifStmt = $db->prepare('SELECT id_notifikasi, teks, waktu FROM notifikasi WHERE id_pengguna = ? ORDER BY waktu, id_notifikasi');
    $notifStmt->execute([$id]);
    $notifications = array_map(
        static fn(array $item): array => ['id' => (int)$item['id_notifikasi'], 'teks' => $item['teks'], 'waktu' => $item['waktu']],
        $notifStmt->fetchAll()
    );

    $result = [
        'id' => (int)$row['id_pengguna'],
        'role' => $row['peran'],
        'nama' => $row['nama'],
        'email' => $row['email'],
        'jenjang' => $row['kode_jenjang'],
        'kodeSiswa' => $row['kode_siswa'],
        'nonaktif' => $row['status_akun'] === 'nonaktif',
        'alasanNonaktif' => $row['alasan_nonaktif'] ?? '',
        'wajibGantiPw' => (bool)$row['wajib_ganti_sandi'],
        'dibuat' => $row['tanggal_daftar'],
        'notif' => $notifications,
    ];

    if ($row['peran'] === 'guru') {
        $kelasAwal = api_decode($row['kelas_awal'], null);
        if (is_array($kelasAwal)) {
            unset($kelasAwal['pwHash']);
        }
        $result += [
            'status' => $row['status_verifikasi'],
            'alasan' => $row['alasan_verifikasi'] ?? '',
            'verifikasi' => [
                'sekolah' => $row['sekolah'],
                'hp' => $row['no_hp'],
                'keterangan' => $row['keterangan'] ?? '',
            ],
            'cek' => [
                'identitas' => (bool)$row['cek_identitas'],
                'sekolah' => (bool)$row['cek_sekolah'],
                'kontak' => (bool)$row['cek_kontak'],
            ],
            'kelasAwal' => $kelasAwal,
        ];
    }
    return $result;
}

function api_notify(int $userId, string $message): void
{
    $stmt = api_db()->prepare('INSERT INTO notifikasi (id_pengguna, teks) VALUES (?, ?)');
    $stmt->execute([$userId, $message]);
}

function api_audit(array $admin, string $action, string $target, string $detail = ''): void
{
    $stmt = api_db()->prepare(
        'INSERT INTO log_audit (id_admin, nama_admin, aksi, target, rincian) VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->execute([(int)$admin['id_pengguna'], $admin['nama'], $action, $target, $detail]);
}

function api_email(string $email): bool
{
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

function api_element_codes(array $items): array
{
    if (!$items) {
        api_fail(422, 'Pilih minimal satu indikator kurikulum.');
    }
    $db = api_db();
    $stmt = $db->query('SELECT kode_elemen, nama_elemen FROM elemen');
    $byCode = [];
    $byName = [];
    foreach ($stmt->fetchAll() as $row) {
        $byCode[$row['kode_elemen']] = $row['kode_elemen'];
        $byName[$row['nama_elemen']] = $row['kode_elemen'];
    }
    $codes = [];
    foreach ($items as $item) {
        if (!is_string($item) || (!isset($byCode[$item]) && !isset($byName[$item]))) {
            api_fail(422, 'Indikator kurikulum tidak dikenal.');
        }
        $code = $byCode[$item] ?? $byName[$item];
        if (!in_array($code, $codes, true)) {
            $codes[] = $code;
        }
    }
    return array_values(array_intersect(['BK', 'LE', 'PP'], $codes));
}

function api_element_names(array $codes): array
{
    if (!$codes) {
        return [];
    }
    $db = api_db();
    $stmt = $db->prepare('SELECT nama_elemen FROM elemen WHERE kode_elemen = ?');
    $names = [];
    foreach ($codes as $code) {
        $stmt->execute([$code]);
        $name = $stmt->fetchColumn();
        if ($name !== false) {
            $names[] = $name;
        }
    }
    return $names;
}

function api_class_indicators(int $classId): array
{
    $stmt = api_db()->prepare('SELECT kode_elemen FROM kelas_elemen WHERE id_kelas = ?');
    $stmt->execute([$classId]);
    $codes = array_column($stmt->fetchAll(), 'kode_elemen');
    return array_values(array_intersect(['BK', 'LE', 'PP'], $codes));
}

function api_class_row(int $classId): ?array
{
    $stmt = api_db()->prepare(
        'SELECT k.id_kelas, k.id_guru, k.nama_kelas, k.kode_kelas, k.versi_sandi, k.tanggal_dibuat, k.diarsipkan,
                j.kode_jenjang, u.nama AS nama_guru
         FROM kelas k
         JOIN jenjang j ON j.id_jenjang = k.id_jenjang
         JOIN pengguna u ON u.id_pengguna = k.id_guru
         WHERE k.id_kelas = ?'
    );
    $stmt->execute([$classId]);
    return $stmt->fetch() ?: null;
}

function api_create_class(int $teacherId, array $data, bool $passwordIsHash = false): int
{
    $db = api_db();
    $name = api_text($data['nama'] ?? '');
    $grade = api_text($data['jenjang'] ?? '');
    $code = strtoupper(api_text($data['kode'] ?? ''));
    $password = api_text($passwordIsHash ? ($data['pwHash'] ?? '') : ($data['pw'] ?? ''));
    if ($name === '') {
        api_fail(422, 'Nama kelas wajib diisi.');
    }
    if (!in_array($grade, ['sd', 'smp', 'sma'], true)) {
        api_fail(422, 'Pilih jenjang kelas: SD, SMP, atau SMA.');
    }
    if (!preg_match('/^[A-Z0-9]{4,12}$/', $code)) {
        api_fail(422, 'ID kelas 4–12 karakter, hanya huruf dan angka.');
    }
    if (!$passwordIsHash && strlen($password) < 4) {
        api_fail(422, 'Password kelas minimal 4 karakter.');
    }
    $indicators = api_element_codes(is_array($data['indikator'] ?? null) ? $data['indikator'] : []);
    $gradeStmt = $db->prepare('SELECT id_jenjang FROM jenjang WHERE kode_jenjang = ?');
    $gradeStmt->execute([$grade]);
    $gradeId = $gradeStmt->fetchColumn();
    if ($gradeId === false) {
        api_fail(422, 'Jenjang tidak ditemukan.');
    }

    $stmt = $db->prepare(
        'INSERT INTO kelas (id_guru, nama_kelas, id_jenjang, kode_kelas, kata_sandi_kelas)
         VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $teacherId,
        $name,
        (int)$gradeId,
        $code,
        $passwordIsHash ? $password : password_hash($password, PASSWORD_DEFAULT),
    ]);
    $classId = (int)$db->lastInsertId();
    $indicatorStmt = $db->prepare('INSERT INTO kelas_elemen (id_kelas, kode_elemen) VALUES (?, ?)');
    foreach ($indicators as $indicator) {
        $indicatorStmt->execute([$classId, $indicator]);
    }
    return $classId;
}

function api_class_summary(array $row): array
{
    $classId = (int)$row['id_kelas'];
    $stmt = api_db()->prepare(
        "SELECT
          SUM(status = 'aktif') AS aktif,
          SUM(status = 'menunggu') AS menunggu
         FROM anggota_kelas WHERE id_kelas = ?"
    );
    $stmt->execute([$classId]);
    $counts = $stmt->fetch() ?: [];
    $taskStmt = api_db()->prepare('SELECT COUNT(*) FROM tugas WHERE id_kelas = ?');
    $taskStmt->execute([$classId]);
    return [
        'id' => $classId,
        'nama' => $row['nama_kelas'],
        'jenjang' => $row['kode_jenjang'],
        'indikator' => api_class_indicators($classId),
        'kode' => $row['kode_kelas'],
        'dibuat' => $row['tanggal_dibuat'],
        'arsip' => (bool)$row['diarsipkan'],
        'aktif' => (int)($counts['aktif'] ?? 0),
        'menunggu' => (int)($counts['menunggu'] ?? 0),
        'tugas' => (int)$taskStmt->fetchColumn(),
    ];
}

function api_task_row(int $taskId): ?array
{
    $stmt = api_db()->prepare(
        'SELECT id_tugas, id_kelas, judul, deskripsi, bahasa, kode_awal, blok_awal, kunci_keluaran, tanggal_dibuat
         FROM tugas WHERE id_tugas = ?'
    );
    $stmt->execute([$taskId]);
    $row = $stmt->fetch();
    if (!$row) {
        return null;
    }
    return [
        'id' => (int)$row['id_tugas'],
        'kelasId' => (int)$row['id_kelas'],
        'judul' => $row['judul'],
        'deskripsi' => $row['deskripsi'] ?? '',
        'bahasa' => $row['bahasa'],
        'starter' => $row['kode_awal'] ?? '',
        'starterBlok' => api_decode($row['blok_awal']),
        'expected' => api_decode($row['kunci_keluaran'], []),
        'dibuat' => $row['tanggal_dibuat'],
    ];
}

function api_submission_row(int $submissionId): ?array
{
    $stmt = api_db()->prepare(
        'SELECT id_pengumpulan, id_tugas, id_siswa, kode, blok, keluaran, lulus_otomatis,
                nilai, komentar, tanggal_kirim, tanggal_dinilai
         FROM pengumpulan_tugas WHERE id_pengumpulan = ?'
    );
    $stmt->execute([$submissionId]);
    $row = $stmt->fetch();
    if (!$row) {
        return null;
    }
    return [
        'id' => (int)$row['id_pengumpulan'],
        'tugasId' => (int)$row['id_tugas'],
        'siswaId' => (int)$row['id_siswa'],
        'kode' => $row['kode'],
        'blok' => api_decode($row['blok']),
        'output' => api_decode($row['keluaran'], []),
        'otomatis' => $row['lulus_otomatis'] === null ? null : (bool)$row['lulus_otomatis'],
        'nilai' => $row['nilai'] === null ? null : (float)$row['nilai'],
        'komentar' => $row['komentar'] ?? '',
        'waktu' => $row['tanggal_kirim'],
        'dinilaiPada' => $row['tanggal_dinilai'],
    ];
}

function api_module(int $moduleId): ?array
{
    $db = api_db();
    $stmt = $db->prepare(
        'SELECT m.id_modul, m.kode_modul, m.judul, m.ringkasan, m.durasi, m.level,
                m.ada_blok, m.trial, m.materi, m.kunci_keluaran, m.urutan,
                j.kode_jenjang, c.judul AS judul_override, c.ringkasan AS ringkasan_override,
                c.durasi AS durasi_override, c.level AS level_override
         FROM modul m
         JOIN jenjang j ON j.id_jenjang = m.id_jenjang
         LEFT JOIN konten_modul c ON c.id_modul = m.id_modul
         WHERE m.id_modul = ?'
    );
    $stmt->execute([$moduleId]);
    $row = $stmt->fetch();
    if (!$row) {
        return null;
    }

    $indStmt = $db->prepare(
        'SELECT e.nama_elemen, i.fase, i.deskripsi
         FROM indikator_kurikulum i JOIN elemen e ON e.kode_elemen = i.kode_elemen
         WHERE i.id_modul = ? ORDER BY i.id_indikator'
    );
    $indStmt->execute([$moduleId]);
    $indicators = array_map(
        static fn(array $item): array => ['elemen' => $item['nama_elemen'], 'fase' => $item['fase'], 'deskripsi' => $item['deskripsi']],
        $indStmt->fetchAll()
    );
    $overrideStmt = $db->prepare(
        'SELECT e.nama_elemen, i.fase, i.deskripsi
         FROM konten_modul_indikator i JOIN elemen e ON e.kode_elemen = i.kode_elemen
         WHERE i.id_modul = ? ORDER BY i.id_konten_indikator'
    );
    $overrideStmt->execute([$moduleId]);
    $overrideIndicators = array_map(
        static fn(array $item): array => ['elemen' => $item['nama_elemen'], 'fase' => $item['fase'], 'deskripsi' => $item['deskripsi']],
        $overrideStmt->fetchAll()
    );
    if ($overrideIndicators) {
        $indicators = $overrideIndicators;
    }

    $lessonStmt = $db->prepare('SELECT bahasa, kode_awal, kode_solusi, petunjuk FROM latihan_modul WHERE id_modul = ?');
    $lessonStmt->execute([$moduleId]);
    $lessons = [];
    foreach ($lessonStmt->fetchAll() as $lesson) {
        $lessons[$lesson['bahasa']] = [
            'starter' => $lesson['kode_awal'],
            'solusi' => $lesson['kode_solusi'],
            'petunjuk' => $lesson['petunjuk'] ?? '',
        ];
    }
    return [
        'id' => $row['kode_modul'],
        'jenjang' => $row['kode_jenjang'],
        'judul' => $row['judul_override'] ?? $row['judul'],
        'ringkasan' => $row['ringkasan_override'] ?? $row['ringkasan'],
        'durasi' => $row['durasi_override'] ?? $row['durasi'],
        'level' => $row['level_override'] ?? $row['level'],
        'materi' => api_decode($row['materi'], []),
        'expected' => api_decode($row['kunci_keluaran'], []),
        'blok' => (bool)$row['ada_blok'],
        'trial' => (bool)$row['trial'],
        'indikator' => $indicators,
        'js' => $lessons['js'] ?? null,
        'python' => $lessons['python'] ?? null,
    ];
}

function api_modules(?array $viewer): array
{
    $stmt = api_db()->query('SELECT id_modul FROM modul ORDER BY id_jenjang, urutan');
    $modules = [];
    foreach ($stmt->fetchAll() as $row) {
        $module = api_module((int)$row['id_modul']);
        if ($module !== null && api_module_allowed($module, $viewer)) {
            $modules[] = $module;
        }
    }
    return $modules;
}

function api_student_submission_for_task(int $taskId, int $studentId): ?array
{
    $stmt = api_db()->prepare('SELECT id_pengumpulan FROM pengumpulan_tugas WHERE id_tugas = ? AND id_siswa = ?');
    $stmt->execute([$taskId, $studentId]);
    $id = $stmt->fetchColumn();
    return $id === false ? null : api_submission_row((int)$id);
}

function api_class_membership(int $classId, int $studentId): ?array
{
    $stmt = api_db()->prepare(
        'SELECT a.id_anggota, a.status, a.versi_sandi, a.arsip_siswa, k.diarsipkan, k.versi_sandi AS versi_kelas
         FROM anggota_kelas a JOIN kelas k ON k.id_kelas = a.id_kelas
         WHERE a.id_kelas = ? AND a.id_siswa = ?'
    );
    $stmt->execute([$classId, $studentId]);
    return $stmt->fetch() ?: null;
}

function api_class_task_list(int $classId, ?int $studentId = null): array
{
    $stmt = api_db()->prepare('SELECT id_tugas FROM tugas WHERE id_kelas = ? ORDER BY tanggal_dibuat, id_tugas');
    $stmt->execute([$classId]);
    $tasks = [];
    foreach ($stmt->fetchAll() as $item) {
        $task = api_task_row((int)$item['id_tugas']);
        if ($studentId !== null) {
            $task['kumpul'] = api_student_submission_for_task($task['id'], $studentId);
            unset($task['expected'], $task['kelasId']);
        }
        $tasks[] = $task;
    }
    return $tasks;
}

function api_class_members(int $classId, string $status): array
{
    $stmt = api_db()->prepare(
        'SELECT a.id_anggota, a.id_siswa, a.status, a.versi_sandi, a.tanggal_gabung,
                u.nama, u.email, u.kode_siswa, j.kode_jenjang, k.versi_sandi AS versi_kelas
         FROM anggota_kelas a
         JOIN pengguna u ON u.id_pengguna = a.id_siswa
         LEFT JOIN jenjang j ON j.id_jenjang = u.id_jenjang
         JOIN kelas k ON k.id_kelas = a.id_kelas
         WHERE a.id_kelas = ? AND a.status = ?
         ORDER BY a.tanggal_gabung, a.id_anggota'
    );
    $stmt->execute([$classId, $status]);
    return array_map(static function (array $row): array {
        return [
            'anggotaId' => (int)$row['id_anggota'],
            'siswaId' => (int)$row['id_siswa'],
            'nama' => $row['nama'],
            'email' => $row['email'],
            'jenjang' => $row['kode_jenjang'],
            'kodeSiswa' => $row['kode_siswa'],
            'waktu' => $row['tanggal_gabung'],
            'masukUlang' => $row['status'] === 'aktif' && (int)$row['versi_sandi'] !== (int)$row['versi_kelas'],
        ];
    }, $stmt->fetchAll());
}

function api_class_submissions(int $classId): array
{
    $stmt = api_db()->prepare(
        'SELECT p.id_pengumpulan FROM pengumpulan_tugas p
         JOIN tugas t ON t.id_tugas = p.id_tugas WHERE t.id_kelas = ?
         ORDER BY p.tanggal_kirim, p.id_pengumpulan'
    );
    $stmt->execute([$classId]);
    $rows = [];
    foreach ($stmt->fetchAll() as $row) {
        $submission = api_submission_row((int)$row['id_pengumpulan']);
        if ($submission !== null) {
            $rows[] = $submission;
        }
    }
    return $rows;
}

function api_delete_class(int $classId, string $reason): array
{
    $db = api_db();
    $class = api_class_row($classId);
    if (!$class) {
        api_fail(404, 'Kelas tidak ditemukan.');
    }
    $stmt = $db->prepare('SELECT id_siswa FROM anggota_kelas WHERE id_kelas = ?');
    $stmt->execute([$classId]);
    foreach ($stmt->fetchAll() as $row) {
        api_notify((int)$row['id_siswa'], 'Kelas ' . $class['nama_kelas'] . ' ' . $reason . '. Kamu otomatis keluar dari kelas.');
    }
    $delete = $db->prepare('DELETE FROM kelas WHERE id_kelas = ?');
    $delete->execute([$classId]);
    return $class;
}

function api_module_id(string $code): int
{
    $stmt = api_db()->prepare('SELECT id_modul FROM modul WHERE kode_modul = ?');
    $stmt->execute([$code]);
    $id = $stmt->fetchColumn();
    if ($id === false) {
        api_fail(404, 'Modul tidak ditemukan.');
    }
    return (int)$id;
}

/* Kelas yang diarsipkan guru hanya boleh dibaca: tolak semua aksi ubah. */
function api_block_archived(array $class): void
{
    if (!empty($class['diarsipkan'])) {
        api_fail(409, 'Kelas ini sudah diarsipkan dan tidak bisa diubah.');
    }
}

/* Kelas dianggap arsip bagi siswa bila diarsipkan guru ATAU siswa sudah naik jenjang. */
function api_member_archived(array $membership): bool
{
    return !empty($membership['diarsipkan']) || !empty($membership['arsip_siswa']);
}

/* Siswa boleh membuka isi kelas bila sudah disetujui dan (kelas arsip, atau sandi kelas masih cocok). */
function api_member_can_open(?array $membership): bool
{
    if (!$membership || $membership['status'] !== 'aktif') {
        return false;
    }
    return api_member_archived($membership) || (int)$membership['versi_sandi'] === (int)$membership['versi_kelas'];
}

const API_JENJANG_BERIKUT = ['sd' => 'smp', 'smp' => 'sma'];

/* Pengunjung saat ini: null = tamu. Dipakai untuk membatasi daftar modul. */
function api_viewer(): ?array
{
    $id = (int)($_SESSION['user_id'] ?? 0);
    if ($id < 1) {
        return null;
    }
    $stmt = api_db()->prepare(
        "SELECT u.peran, j.kode_jenjang FROM pengguna u
         LEFT JOIN jenjang j ON j.id_jenjang = u.id_jenjang
         WHERE u.id_pengguna = ? AND u.status_akun = 'aktif'"
    );
    $stmt->execute([$id]);
    return $stmt->fetch() ?: null;
}

/* Aturan akses modul: tamu = modul trial, siswa = jenjangnya, guru dan admin = semua. */
function api_module_allowed(array $module, ?array $viewer): bool
{
    if ($viewer === null) {
        return !empty($module['trial']);
    }
    if ($viewer['peran'] === 'siswa') {
        return $module['jenjang'] === $viewer['kode_jenjang'];
    }
    return true;
}

/* Naikkan siswa satu jenjang. Kelas lama jadi arsip milik siswa itu saja (kelas guru tidak berubah). */
function api_promote_student(int $studentId): string
{
    $db = api_db();
    $stmt = $db->prepare(
        "SELECT u.nama, j.kode_jenjang FROM pengguna u
         LEFT JOIN jenjang j ON j.id_jenjang = u.id_jenjang
         WHERE u.id_pengguna = ? AND u.peran = 'siswa'"
    );
    $stmt->execute([$studentId]);
    $student = $stmt->fetch();
    if (!$student) {
        api_fail(404, 'Siswa tidak ditemukan.');
    }
    $next = API_JENJANG_BERIKUT[$student['kode_jenjang'] ?? ''] ?? null;
    if ($next === null) {
        api_fail(409, 'Siswa sudah di jenjang tertinggi (SMA) atau belum punya jenjang.');
    }
    $db->beginTransaction();
    $db->prepare('UPDATE pengguna SET id_jenjang = (SELECT id_jenjang FROM jenjang WHERE kode_jenjang = ?) WHERE id_pengguna = ?')
        ->execute([$next, $studentId]);
    $db->prepare("DELETE FROM anggota_kelas WHERE id_siswa = ? AND status = 'menunggu'")->execute([$studentId]);
    $db->prepare('UPDATE anggota_kelas SET arsip_siswa = 1 WHERE id_siswa = ?')->execute([$studentId]);
    $db->prepare("UPDATE rekomendasi_jenjang SET status = 'disetujui', tanggal_putus = CURRENT_TIMESTAMP WHERE id_siswa = ? AND status = 'menunggu'")
        ->execute([$studentId]);
    api_notify($studentId, 'Selamat! Kamu naik ke jenjang ' . strtoupper($next) . '. Kelas lamamu kini jadi arsip yang bisa dibaca.');
    $db->commit();
    return $next;
}

function api_dispatch(string $action, array $data): mixed
{
    $db = api_db();
    switch ($action) {
        case 'auth.session':
            api_method('GET');
            $id = (int)($_SESSION['user_id'] ?? 0);
            if ($id < 1) {
                return null;
            }
            $user = api_user($id);
            if (!$user || $user['nonaktif']) {
                unset($_SESSION['user_id']);
                return null;
            }
            return $user;

        case 'auth.registerStudent':
            api_method('POST');
            $name = api_text($data['nama'] ?? '');
            $email = strtolower(api_text($data['email'] ?? ''));
            $password = api_text($data['pw'] ?? '');
            $grade = api_text($data['jenjang'] ?? '');
            if ($name === '') {
                api_fail(422, 'Nama wajib diisi.');
            }
            if (!api_email($email)) {
                api_fail(422, 'Format email tidak valid.');
            }
            if (strlen($password) < 6) {
                api_fail(422, 'Password minimal 6 karakter.');
            }
            if (!in_array($grade, ['sd', 'smp', 'sma'], true)) {
                api_fail(422, 'Pilih satu jenjang: SD, SMP, atau SMA.');
            }
            $gradeStmt = $db->prepare('SELECT id_jenjang FROM jenjang WHERE kode_jenjang = ?');
            $gradeStmt->execute([$grade]);
            $gradeId = $gradeStmt->fetchColumn();
            if ($gradeId === false) {
                api_fail(422, 'Jenjang tidak ditemukan.');
            }
            $studentCode = '';
            $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
            do {
                $studentCode = 'LG-';
                for ($i = 0; $i < 6; $i++) {
                    $studentCode .= $alphabet[random_int(0, strlen($alphabet) - 1)];
                }
                $codeStmt = $db->prepare('SELECT 1 FROM pengguna WHERE kode_siswa = ?');
                $codeStmt->execute([$studentCode]);
            } while ($codeStmt->fetchColumn());
            $stmt = $db->prepare(
                "INSERT INTO pengguna (nama, email, kata_sandi, peran, id_jenjang, kode_siswa)
                 VALUES (?, ?, ?, 'siswa', ?, ?)"
            );
            $stmt->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT), (int)$gradeId, $studentCode]);
            session_regenerate_id(true);
            $_SESSION['user_id'] = (int)$db->lastInsertId();
            return api_user((int)$_SESSION['user_id']);

        case 'auth.registerTeacher':
            api_method('POST');
            $name = api_text($data['nama'] ?? '');
            $email = strtolower(api_text($data['email'] ?? ''));
            $password = api_text($data['pw'] ?? '');
            $school = api_text($data['sekolah'] ?? '');
            $phone = api_text($data['hp'] ?? '');
            if ($name === '' || $school === '' || $phone === '') {
                api_fail(422, 'Nama, sekolah, dan nomor HP wajib diisi.');
            }
            if (!api_email($email)) {
                api_fail(422, 'Format email tidak valid.');
            }
            if (strlen($password) < 6) {
                api_fail(422, 'Password minimal 6 karakter.');
            }
            $initial = $data['kelasAwal'] ?? null;
            $initialData = null;
            if (is_array($initial) && (api_text($initial['nama'] ?? '') !== '' || api_text($initial['kode'] ?? '') !== '' || api_text($initial['pw'] ?? '') !== '')) {
                $initialName = api_text($initial['nama'] ?? '');
                $initialGrade = api_text($initial['jenjang'] ?? '');
                $initialCode = strtoupper(api_text($initial['kode'] ?? ''));
                $initialPassword = api_text($initial['pw'] ?? '');
                if ($initialName === '') {
                    api_fail(422, 'Nama kelas pertama wajib diisi.');
                }
                if (!in_array($initialGrade, ['sd', 'smp', 'sma'], true)) {
                    api_fail(422, 'Pilih jenjang untuk kelas pertama.');
                }
                if (!preg_match('/^[A-Z0-9]{4,12}$/', $initialCode)) {
                    api_fail(422, 'ID kelas 4–12 karakter, hanya huruf dan angka.');
                }
                if (strlen($initialPassword) < 4) {
                    api_fail(422, 'Password kelas minimal 4 karakter.');
                }
                $initialData = [
                    'nama' => $initialName,
                    'jenjang' => $initialGrade,
                    'indikator' => api_element_codes(is_array($initial['indikator'] ?? null) ? $initial['indikator'] : []),
                    'kode' => $initialCode,
                    'pwHash' => password_hash($initialPassword, PASSWORD_DEFAULT),
                ];
            }
            $db->beginTransaction();
            try {
                $stmt = $db->prepare(
                    "INSERT INTO pengguna (nama, email, kata_sandi, peran, status_verifikasi)
                     VALUES (?, ?, ?, 'guru', 'menunggu')"
                );
                $stmt->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
                $teacherId = (int)$db->lastInsertId();
                $teacher = $db->prepare(
                    'INSERT INTO data_guru (id_pengguna, sekolah, no_hp, keterangan, kelas_awal) VALUES (?, ?, ?, ?, ?)'
                );
                $teacher->execute([$teacherId, $school, $phone, api_text($data['keterangan'] ?? ''), $initialData === null ? null : api_encode($initialData)]);
                $db->commit();
            } catch (Throwable $error) {
                $db->rollBack();
                throw $error;
            }
            session_regenerate_id(true);
            $_SESSION['user_id'] = $teacherId;
            return api_user($teacherId);

        case 'auth.login':
            api_method('POST');
            $email = strtolower(api_text($data['email'] ?? ''));
            $password = api_text($data['pw'] ?? '');
            $stmt = $db->prepare('SELECT id_pengguna, kata_sandi, status_akun, alasan_nonaktif FROM pengguna WHERE email = ?');
            $stmt->execute([$email]);
            $row = $stmt->fetch();
            if (!$row || !password_verify($password, $row['kata_sandi'])) {
                api_fail(401, 'Email atau password salah.');
            }
            if ($row['status_akun'] !== 'aktif') {
                $reason = $row['alasan_nonaktif'] ? ': ' . $row['alasan_nonaktif'] : '';
                api_fail(403, 'Akun ini dinonaktifkan' . $reason . '. Hubungi admin.');
            }
            session_regenerate_id(true);
            $_SESSION['user_id'] = (int)$row['id_pengguna'];
            return api_user((int)$row['id_pengguna']);

        case 'auth.logout':
            api_method('POST');
            unset($_SESSION['user_id']);
            return null;

        case 'account.password':
            api_method('PATCH');
            $user = api_require_user();
            $stmt = $db->prepare('SELECT kata_sandi FROM pengguna WHERE id_pengguna = ?');
            $stmt->execute([(int)$user['id_pengguna']]);
            $current = $stmt->fetchColumn();
            $old = api_text($data['lama'] ?? '');
            $new = api_text($data['baru'] ?? '');
            $repeat = api_text($data['ulang'] ?? '');
            if (!$current || !password_verify($old, $current)) {
                api_fail(422, 'Password saat ini salah.');
            }
            if (strlen($new) < 6) {
                api_fail(422, 'Password baru minimal 6 karakter.');
            }
            if ($new === $old) {
                api_fail(422, 'Password baru harus berbeda dari yang lama.');
            }
            if ($new !== $repeat) {
                api_fail(422, 'Ulangi password baru dengan tepat sama.');
            }
            $update = $db->prepare('UPDATE pengguna SET kata_sandi = ?, wajib_ganti_sandi = 0 WHERE id_pengguna = ?');
            $update->execute([password_hash($new, PASSWORD_DEFAULT), (int)$user['id_pengguna']]);
            return null;

        case 'teacher.resubmit':
            api_method('PATCH');
            $user = api_require_user();
            if ($user['peran'] !== 'guru' || $user['status_verifikasi'] !== 'perbaikan') {
                api_fail(403, 'Pengajuan ulang hanya untuk akun guru yang diminta memperbaiki data.');
            }
            $school = api_text($data['sekolah'] ?? '');
            $phone = api_text($data['hp'] ?? '');
            if ($school === '' || $phone === '') {
                api_fail(422, 'Sekolah dan nomor HP wajib diisi.');
            }
            $db->beginTransaction();
            $stmt = $db->prepare(
                "UPDATE data_guru SET sekolah = ?, no_hp = ?, keterangan = ?
                 WHERE id_pengguna = ?"
            );
            $stmt->execute([$school, $phone, api_text($data['keterangan'] ?? ''), (int)$user['id_pengguna']]);
            $status = $db->prepare("UPDATE pengguna SET status_verifikasi = 'menunggu', alasan_verifikasi = NULL WHERE id_pengguna = ?");
            $status->execute([(int)$user['id_pengguna']]);
            $db->commit();
            return null;

        case 'notifications.delete':
            api_method('DELETE');
            $user = api_require_user();
            $stmt = $db->prepare('DELETE FROM notifikasi WHERE id_notifikasi = ? AND id_pengguna = ?');
            $stmt->execute([(int)($data['id'] ?? 0), (int)$user['id_pengguna']]);
            return null;

        case 'student.joinClass':
            api_method('POST');
            $user = api_require_user('siswa');
            $code = strtoupper(api_text($data['kode'] ?? ''));
            $stmt = $db->prepare('SELECT id_kelas, nama_kelas, kata_sandi_kelas, versi_sandi, diarsipkan FROM kelas WHERE kode_kelas = ?');
            $stmt->execute([$code]);
            $class = $stmt->fetch();
            if (!$class || !password_verify(api_text($data['pw'] ?? ''), $class['kata_sandi_kelas'])) {
                api_fail(422, 'ID kelas atau password salah.');
            }
            if ($class['diarsipkan']) {
                api_fail(409, 'Kelas ini sudah diarsipkan dan tidak menerima siswa baru.');
            }
            $membership = api_class_membership((int)$class['id_kelas'], (int)$user['id_pengguna']);
            if ($membership) {
                if ($membership['status'] === 'menunggu') {
                    api_fail(409, 'Permintaanmu sudah dikirim. Tunggu persetujuan guru.');
                }
                if ((int)$membership['versi_sandi'] === (int)$class['versi_sandi']) {
                    api_fail(409, 'Kamu sudah berada di kelas ini.');
                }
                $update = $db->prepare('UPDATE anggota_kelas SET versi_sandi = ? WHERE id_anggota = ?');
                $update->execute([(int)$class['versi_sandi'], (int)$membership['id_anggota']]);
                return ['status' => 'aktif', 'pesan' => 'Berhasil masuk ulang ke kelas ' . $class['nama_kelas'] . '.'];
            }
            $insert = $db->prepare(
                "INSERT INTO anggota_kelas (id_kelas, id_siswa, status, versi_sandi)
                 VALUES (?, ?, 'menunggu', ?)"
            );
            $insert->execute([(int)$class['id_kelas'], (int)$user['id_pengguna'], (int)$class['versi_sandi']]);
            return ['status' => 'menunggu', 'pesan' => 'Permintaan masuk ke kelas ' . $class['nama_kelas'] . ' dikirim. Tunggu persetujuan guru.'];

        case 'student.rejoinClass':
            api_method('POST');
            $user = api_require_user('siswa');
            $classId = (int)($data['kelasId'] ?? 0);
            $membership = api_class_membership($classId, (int)$user['id_pengguna']);
            $class = api_class_row($classId);
            if (!$membership || !$class) {
                api_fail(404, 'Kelas tidak ditemukan.');
            }
            if (api_member_archived($membership)) {
                api_fail(409, 'Kelas arsip tidak bisa dimasuki ulang.');
            }
            $stmt = $db->prepare('SELECT kata_sandi_kelas, versi_sandi FROM kelas WHERE id_kelas = ?');
            $stmt->execute([$classId]);
            $row = $stmt->fetch();
            if (!$row || !password_verify(api_text($data['pw'] ?? ''), $row['kata_sandi_kelas'])) {
                api_fail(422, 'Password kelas salah.');
            }
            $update = $db->prepare('UPDATE anggota_kelas SET versi_sandi = ? WHERE id_anggota = ?');
            $update->execute([(int)$row['versi_sandi'], (int)$membership['id_anggota']]);
            return null;

        case 'student.leaveClass':
            api_method('DELETE');
            $user = api_require_user('siswa');
            $membership = api_class_membership((int)($data['kelasId'] ?? 0), (int)$user['id_pengguna']);
            if ($membership && api_member_archived($membership)) {
                api_fail(409, 'Kelas arsip tidak bisa ditinggalkan atau dihapus.');
            }
            $stmt = $db->prepare('DELETE FROM anggota_kelas WHERE id_kelas = ? AND id_siswa = ?');
            $stmt->execute([(int)($data['kelasId'] ?? 0), (int)$user['id_pengguna']]);
            return null;

        case 'student.classes':
            api_method('GET');
            $user = api_require_user('siswa');
            $stmt = $db->prepare(
                'SELECT k.id_kelas, k.nama_kelas, k.versi_sandi, k.diarsipkan, a.arsip_siswa, a.status, a.versi_sandi AS versi_anggota,
                        u.nama AS nama_guru, j.kode_jenjang
                 FROM anggota_kelas a
                 JOIN kelas k ON k.id_kelas = a.id_kelas
                 JOIN pengguna u ON u.id_pengguna = k.id_guru
                 JOIN jenjang j ON j.id_jenjang = k.id_jenjang
                 WHERE a.id_siswa = ? ORDER BY a.tanggal_gabung, a.id_anggota'
            );
            $stmt->execute([(int)$user['id_pengguna']]);
            $classes = [];
            foreach ($stmt->fetchAll() as $row) {
                $classes[] = [
                    'kelasId' => (int)$row['id_kelas'],
                    'nama' => $row['nama_kelas'],
                    'jenjang' => $row['kode_jenjang'],
                    'indikator' => api_class_indicators((int)$row['id_kelas']),
                    'guru' => $row['nama_guru'],
                    'status' => $row['status'],
                    'arsip' => (bool)($row['diarsipkan'] || $row['arsip_siswa']),
                    'masukUlang' => !$row['diarsipkan'] && !$row['arsip_siswa'] && $row['status'] === 'aktif' && (int)$row['versi_anggota'] !== (int)$row['versi_sandi'],
                ];
            }
            return $classes;

        case 'student.class':
            api_method('GET');
            $user = api_require_user('siswa');
            $classId = (int)($data['id'] ?? 0);
            $class = api_class_row($classId);
            $membership = api_class_membership($classId, (int)$user['id_pengguna']);
            if (!$class || !$membership) {
                return null;
            }
            $info = [
                'id' => (int)$class['id_kelas'],
                'nama' => $class['nama_kelas'],
                'jenjang' => $class['kode_jenjang'],
                'indikator' => api_class_indicators($classId),
                'guru' => $class['nama_guru'],
            ];
            if ($membership['status'] === 'menunggu') {
                return ['kelas' => $info, 'status' => 'menunggu', 'tugas' => []];
            }
            if (!api_member_can_open($membership)) {
                return ['kelas' => $info, 'status' => 'masukUlang', 'tugas' => []];
            }
            $info['arsip'] = api_member_archived($membership);
            return ['kelas' => $info, 'status' => 'aktif', 'tugas' => api_class_task_list($classId, (int)$user['id_pengguna'])];

        case 'student.task':
            api_method('GET');
            $user = api_require_user('siswa');
            $task = api_task_row((int)($data['id'] ?? 0));
            if (!$task) {
                return null;
            }
            $membership = api_class_membership($task['kelasId'], (int)$user['id_pengguna']);
            if (!api_member_can_open($membership)) {
                return null;
            }
            $submission = api_student_submission_for_task($task['id'], (int)$user['id_pengguna']);
            $hasKey = !empty($task['expected']);
            unset($task['expected'], $task['kelasId']);
            $class = api_class_row((int)api_task_row((int)($data['id'] ?? 0))['kelasId']);
            return [
                'tugas' => $task + ['adaKunci' => $hasKey],
                'arsip' => api_member_archived($membership),
                'kelasNama' => $class['nama_kelas'],
                'kumpul' => $submission,
            ];

        case 'student.submitTask':
            api_method('POST');
            $user = api_require_user('siswa');
            $taskId = (int)($data['tugasId'] ?? 0);
            $task = api_task_row($taskId);
            if (!$task) {
                api_fail(404, 'Tugas tidak ditemukan.');
            }
            $membership = api_class_membership($task['kelasId'], (int)$user['id_pengguna']);
            if (!api_member_can_open($membership)) {
                api_fail(403, 'Kamu tidak punya akses ke tugas ini.');
            }
            if (api_member_archived($membership)) {
                api_fail(409, 'Kelas ini arsip, tugas tidak bisa dikumpulkan lagi.');
            }
            $existing = api_student_submission_for_task($taskId, (int)$user['id_pengguna']);
            if ($existing && $existing['nilai'] !== null) {
                api_fail(409, 'Tugas sudah dinilai guru dan tidak bisa diubah lagi.');
            }
            $blocks = $data['blok'] ?? null;
            if ($task['bahasa'] === 'blok' && (!is_array($blocks) || empty($blocks['blocks']))) {
                api_fail(422, 'Susun minimal satu blok sebelum mengumpulkan.');
            }
            $output = is_array($data['output'] ?? null) ? array_map('strval', $data['output']) : [];
            $expected = $task['expected'];
            $automatic = null;
            if ($expected) {
                $trimmed = array_map(static fn($line): string => trim((string)$line), $output);
                $automatic = $trimmed === $expected;
            }
            $stmt = $db->prepare(
                'INSERT INTO pengumpulan_tugas
                   (id_tugas, id_siswa, kode, blok, keluaran, lulus_otomatis, nilai, komentar, tanggal_kirim, tanggal_dinilai)
                 VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, CURRENT_TIMESTAMP, NULL)
                 ON DUPLICATE KEY UPDATE kode = VALUES(kode), blok = VALUES(blok), keluaran = VALUES(keluaran),
                   lulus_otomatis = VALUES(lulus_otomatis), tanggal_kirim = CURRENT_TIMESTAMP'
            );
            $stmt->execute([
                $taskId,
                (int)$user['id_pengguna'],
                (string)($data['kode'] ?? ''),
                $blocks === null ? null : api_encode($blocks),
                api_encode($output),
                $automatic === null ? null : (int)$automatic,
            ]);
            return api_student_submission_for_task($taskId, (int)$user['id_pengguna']);

        case 'teacher.classes':
            api_method('GET');
            $user = api_require_user('guru');
            if ($user['status_verifikasi'] !== 'disetujui') {
                return [];
            }
            $stmt = $db->prepare('SELECT id_kelas FROM kelas WHERE id_guru = ? ORDER BY tanggal_dibuat, id_kelas');
            $stmt->execute([(int)$user['id_pengguna']]);
            $classes = [];
            foreach ($stmt->fetchAll() as $row) {
                $class = api_class_row((int)$row['id_kelas']);
                if ($class) {
                    $classes[] = api_class_summary($class);
                }
            }
            return $classes;

        case 'teacher.createClass':
            api_method('POST');
            $user = api_require_user('guru', true);
            return api_create_class((int)$user['id_pengguna'], $data);

        case 'teacher.class':
            api_method('GET');
            $user = api_require_user('guru', true);
            $classId = (int)($data['id'] ?? 0);
            $class = api_class_row($classId);
            if (!$class || (int)$class['id_guru'] !== (int)$user['id_pengguna']) {
                return null;
            }
            return [
                'kelas' => api_class_summary($class),
                'aktif' => api_class_members($classId, 'aktif'),
                'menunggu' => api_class_members($classId, 'menunggu'),
                'tugas' => api_class_task_list($classId),
                'kumpul' => api_class_submissions($classId),
            ];

        case 'teacher.approveMember':
            api_method('POST');
            $user = api_require_user('guru', true);
            $memberId = (int)($data['id'] ?? 0);
            $stmt = $db->prepare(
                "SELECT a.id_anggota, a.id_siswa, k.id_kelas, k.nama_kelas, k.versi_sandi, k.diarsipkan
                 FROM anggota_kelas a JOIN kelas k ON k.id_kelas = a.id_kelas
                 WHERE a.id_anggota = ? AND k.id_guru = ? AND a.status = 'menunggu'"
            );
            $stmt->execute([$memberId, (int)$user['id_pengguna']]);
            $row = $stmt->fetch();
            if (!$row) {
                api_fail(404, 'Data tidak ditemukan.');
            }
            api_block_archived($row);
            $update = $db->prepare("UPDATE anggota_kelas SET status = 'aktif', versi_sandi = ? WHERE id_anggota = ?");
            $update->execute([(int)$row['versi_sandi'], $memberId]);
            api_notify((int)$row['id_siswa'], 'Kamu disetujui masuk ke kelas ' . $row['nama_kelas'] . '.');
            return null;

        case 'teacher.removeMember':
            api_method('DELETE');
            $user = api_require_user('guru', true);
            $memberId = (int)($data['id'] ?? 0);
            $stmt = $db->prepare(
                'SELECT a.id_anggota, a.id_siswa, k.nama_kelas, k.diarsipkan
                 FROM anggota_kelas a JOIN kelas k ON k.id_kelas = a.id_kelas
                 WHERE a.id_anggota = ? AND k.id_guru = ?'
            );
            $stmt->execute([$memberId, (int)$user['id_pengguna']]);
            $row = $stmt->fetch();
            if (!$row) {
                api_fail(404, 'Data tidak ditemukan.');
            }
            api_block_archived($row);
            $delete = $db->prepare('DELETE FROM anggota_kelas WHERE id_anggota = ?');
            $delete->execute([$memberId]);
            api_notify((int)$row['id_siswa'], 'Permintaan masuk ke kelas ' . $row['nama_kelas'] . ' tidak disetujui.');
            return null;

        case 'teacher.kickMember':
            api_method('DELETE');
            $user = api_require_user('guru', true);
            $memberId = (int)($data['id'] ?? 0);
            $stmt = $db->prepare(
                "SELECT a.id_anggota, a.id_siswa, k.nama_kelas, k.diarsipkan
                 FROM anggota_kelas a JOIN kelas k ON k.id_kelas = a.id_kelas
                 WHERE a.id_anggota = ? AND k.id_guru = ? AND a.status = 'aktif'"
            );
            $stmt->execute([$memberId, (int)$user['id_pengguna']]);
            $row = $stmt->fetch();
            if (!$row) {
                api_fail(404, 'Data tidak ditemukan.');
            }
            api_block_archived($row);
            $delete = $db->prepare('DELETE FROM anggota_kelas WHERE id_anggota = ?');
            $delete->execute([$memberId]);
            api_notify((int)$row['id_siswa'], 'Kamu dikeluarkan dari kelas ' . $row['nama_kelas'] . '.');
            return null;

        case 'teacher.renameClass':
            api_method('PATCH');
            $user = api_require_user('guru', true);
            $name = api_text($data['nama'] ?? '');
            if ($name === '') {
                api_fail(422, 'Nama kelas wajib diisi.');
            }
            $class = api_class_row((int)($data['kelasId'] ?? 0));
            if (!$class || (int)$class['id_guru'] !== (int)$user['id_pengguna']) {
                api_fail(404, 'Kelas tidak ditemukan.');
            }
            api_block_archived($class);
            $stmt = $db->prepare('UPDATE kelas SET nama_kelas = ? WHERE id_kelas = ?');
            $stmt->execute([$name, (int)$class['id_kelas']]);
            return null;

        case 'teacher.classIndicators':
            api_method('PUT');
            $user = api_require_user('guru', true);
            $classId = (int)($data['kelasId'] ?? 0);
            $class = api_class_row($classId);
            if (!$class || (int)$class['id_guru'] !== (int)$user['id_pengguna']) {
                api_fail(404, 'Kelas tidak ditemukan.');
            }
            api_block_archived($class);
            $codes = api_element_codes(is_array($data['indikator'] ?? null) ? $data['indikator'] : []);
            $db->beginTransaction();
            $delete = $db->prepare('DELETE FROM kelas_elemen WHERE id_kelas = ?');
            $delete->execute([$classId]);
            $insert = $db->prepare('INSERT INTO kelas_elemen (id_kelas, kode_elemen) VALUES (?, ?)');
            foreach ($codes as $code) {
                $insert->execute([$classId, $code]);
            }
            $db->commit();
            return null;

        case 'teacher.classPassword':
            api_method('PATCH');
            $user = api_require_user('guru', true);
            $classId = (int)($data['kelasId'] ?? 0);
            $password = api_text($data['pw'] ?? '');
            if (strlen($password) < 4) {
                api_fail(422, 'Password kelas minimal 4 karakter.');
            }
            $class = api_class_row($classId);
            if (!$class || (int)$class['id_guru'] !== (int)$user['id_pengguna']) {
                api_fail(404, 'Kelas tidak ditemukan.');
            }
            api_block_archived($class);
            $stmt = $db->prepare('UPDATE kelas SET kata_sandi_kelas = ?, versi_sandi = versi_sandi + 1 WHERE id_kelas = ?');
            $stmt->execute([password_hash($password, PASSWORD_DEFAULT), $classId]);
            $members = $db->prepare("SELECT id_siswa FROM anggota_kelas WHERE id_kelas = ? AND status = 'aktif'");
            $members->execute([$classId]);
            foreach ($members->fetchAll() as $member) {
                api_notify((int)$member['id_siswa'], 'Password kelas ' . $class['nama_kelas'] . ' diganti guru. Masuk ulang dengan password baru; datamu tetap aman.');
            }
            return null;

        case 'teacher.deleteClass':
            api_method('DELETE');
            $user = api_require_user('guru', true);
            $classId = (int)($data['id'] ?? 0);
            $class = api_class_row($classId);
            if (!$class || (int)$class['id_guru'] !== (int)$user['id_pengguna']) {
                api_fail(404, 'Kelas tidak ditemukan.');
            }
            api_block_archived($class);
            $db->beginTransaction();
            api_delete_class($classId, 'dihapus oleh guru');
            $db->commit();
            return null;

        case 'teacher.createTask':
            api_method('POST');
            $user = api_require_user('guru', true);
            $classId = (int)($data['kelasId'] ?? 0);
            $class = api_class_row($classId);
            if (!$class || (int)$class['id_guru'] !== (int)$user['id_pengguna']) {
                api_fail(404, 'Kelas tidak ditemukan.');
            }
            api_block_archived($class);
            $title = api_text($data['judul'] ?? '');
            if ($title === '') {
                api_fail(422, 'Judul soal wajib diisi.');
            }
            $language = $class['kode_jenjang'] === 'sd' ? 'blok' : api_text($data['bahasa'] ?? '');
            if (!in_array($language, ['js', 'python', 'blok'], true) || ($class['kode_jenjang'] !== 'sd' && $language === 'blok')) {
                api_fail(422, 'Pilih bahasa: JavaScript atau Python.');
            }
            $expected = array_values(array_filter(
                array_map('trim', explode("\n", (string)($data['expected'] ?? ''))),
                static fn(string $line): bool => $line !== ''
            ));
            $starterBlocks = $language === 'blok' && is_array($data['starterBlok'] ?? null) ? $data['starterBlok'] : null;
            $stmt = $db->prepare(
                'INSERT INTO tugas (id_kelas, judul, deskripsi, bahasa, kode_awal, blok_awal, kunci_keluaran)
                 VALUES (?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                $classId,
                $title,
                api_text($data['deskripsi'] ?? ''),
                $language,
                $language === 'blok' ? '' : (string)($data['starter'] ?? ''),
                $starterBlocks === null ? null : api_encode($starterBlocks),
                api_encode($expected),
            ]);
            return (int)$db->lastInsertId();

        case 'teacher.deleteTask':
            api_method('DELETE');
            $user = api_require_user('guru', true);
            $task = api_task_row((int)($data['id'] ?? 0));
            if (!$task) {
                api_fail(404, 'Soal tidak ditemukan.');
            }
            $class = api_class_row($task['kelasId']);
            if (!$class || (int)$class['id_guru'] !== (int)$user['id_pengguna']) {
                api_fail(404, 'Soal tidak ditemukan.');
            }
            api_block_archived($class);
            $stmt = $db->prepare('DELETE FROM tugas WHERE id_tugas = ?');
            $stmt->execute([$task['id']]);
            return null;

        case 'teacher.gradeSubmission':
            api_method('PATCH');
            $user = api_require_user('guru', true);
            $submissionId = (int)($data['kumpulId'] ?? 0);
            $value = $data['nilai'] ?? null;
            if ($value === '' || !is_numeric($value) || (float)$value < 0 || (float)$value > 100) {
                api_fail(422, 'Nilai harus berupa angka 0–100.');
            }
            $stmt = $db->prepare(
                'SELECT p.id_pengumpulan, k.diarsipkan FROM pengumpulan_tugas p
                 JOIN tugas t ON t.id_tugas = p.id_tugas
                 JOIN kelas k ON k.id_kelas = t.id_kelas
                 WHERE p.id_pengumpulan = ? AND k.id_guru = ?'
            );
            $stmt->execute([$submissionId, (int)$user['id_pengguna']]);
            $submission = $stmt->fetch();
            if (!$submission) {
                api_fail(404, 'Pengumpulan tidak ditemukan.');
            }
            api_block_archived($submission);
            $update = $db->prepare(
                'UPDATE pengumpulan_tugas SET nilai = ?, komentar = ?, tanggal_dinilai = CURRENT_TIMESTAMP
                 WHERE id_pengumpulan = ?'
            );
            $update->execute([(float)$value, api_text($data['komentar'] ?? ''), $submissionId]);
            return null;

        case 'teacher.archiveClass':
            api_method('PATCH');
            $user = api_require_user('guru', true);
            $class = api_class_row((int)($data['id'] ?? 0));
            if (!$class || (int)$class['id_guru'] !== (int)$user['id_pengguna']) {
                api_fail(404, 'Kelas tidak ditemukan.');
            }
            api_block_archived($class);
            $db->beginTransaction();
            $db->prepare('UPDATE kelas SET diarsipkan = 1, tanggal_arsip = CURRENT_TIMESTAMP WHERE id_kelas = ?')->execute([(int)$class['id_kelas']]);
            $members = $db->prepare('SELECT id_siswa FROM anggota_kelas WHERE id_kelas = ?');
            $members->execute([(int)$class['id_kelas']]);
            foreach ($members->fetchAll() as $member) {
                api_notify((int)$member['id_siswa'], 'Kelas ' . $class['nama_kelas'] . ' diarsipkan guru. Isinya masih bisa dibaca, tapi tidak bisa diubah.');
            }
            $db->commit();
            return null;

        case 'teacher.recommendPromotion':
            api_method('POST');
            $user = api_require_user('guru', true);
            $studentId = (int)($data['siswaId'] ?? 0);
            $stmt = $db->prepare(
                "SELECT j.kode_jenjang FROM anggota_kelas a
                 JOIN kelas k ON k.id_kelas = a.id_kelas
                 JOIN pengguna u ON u.id_pengguna = a.id_siswa
                 LEFT JOIN jenjang j ON j.id_jenjang = u.id_jenjang
                 WHERE a.id_siswa = ? AND k.id_guru = ? AND a.status = 'aktif'
                   AND a.arsip_siswa = 0 AND k.diarsipkan = 0"
            );
            $stmt->execute([$studentId, (int)$user['id_pengguna']]);
            $grade = $stmt->fetchColumn();
            if ($grade === false) {
                api_fail(404, 'Siswa bukan anggota aktif kelasmu.');
            }
            if (!isset(API_JENJANG_BERIKUT[$grade])) {
                api_fail(409, 'Siswa sudah di jenjang tertinggi.');
            }
            $dup = $db->prepare("SELECT 1 FROM rekomendasi_jenjang WHERE id_siswa = ? AND id_guru = ? AND status = 'menunggu'");
            $dup->execute([$studentId, (int)$user['id_pengguna']]);
            if ($dup->fetchColumn()) {
                api_fail(409, 'Rekomendasi untuk siswa ini sudah dikirim. Tunggu keputusan admin.');
            }
            $db->prepare('INSERT INTO rekomendasi_jenjang (id_siswa, id_guru, catatan) VALUES (?, ?, ?)')
                ->execute([$studentId, (int)$user['id_pengguna'], api_text($data['catatan'] ?? '')]);
            return null;

        case 'modules.list':
            api_method('GET');
            return api_modules(api_viewer());

        case 'progress.list':
            api_method('GET');
            $user = api_require_user('siswa');
            $stmt = $db->prepare(
                'SELECT m.kode_modul FROM progres_belajar p JOIN modul m ON m.id_modul = p.id_modul
                 WHERE p.id_pengguna = ? AND p.tanggal_selesai IS NOT NULL ORDER BY p.tanggal_selesai, m.urutan'
            );
            $stmt->execute([(int)$user['id_pengguna']]);
            return array_column($stmt->fetchAll(), 'kode_modul');

        case 'progress.complete':
            api_method('POST');
            $user = api_require_user('siswa');
            $moduleId = api_module_id(api_text($data['id'] ?? ''));
            $module = api_module($moduleId);
            if (!$module || !api_module_allowed($module, api_viewer())) {
                api_fail(403, 'Modul ini tidak tersedia untuk jenjangmu.');
            }
            $stmt = $db->prepare(
                'INSERT INTO progres_belajar (id_pengguna, id_modul, tanggal_selesai)
                     VALUES (?, ?, CURRENT_DATE)
                 ON DUPLICATE KEY UPDATE tanggal_selesai = COALESCE(tanggal_selesai, CURRENT_DATE)'
            );
            $stmt->execute([(int)$user['id_pengguna'], $moduleId]);
            return null;

        case 'admin.summary':
            api_method('GET');
            api_require_user('admin');
            $counts = [];
            $stmt = $db->query(
                "SELECT
                  (SELECT COUNT(*) FROM pengguna WHERE peran = 'guru' AND status_verifikasi = 'menunggu') AS guruMenunggu,
                  (SELECT COUNT(*) FROM pengguna WHERE peran = 'guru' AND status_verifikasi = 'disetujui') AS guruDisetujui,
                  (SELECT COUNT(*) FROM pengguna WHERE peran = 'guru' AND status_verifikasi = 'perbaikan') AS guruPerbaikan,
                  (SELECT COUNT(*) FROM pengguna WHERE peran = 'guru' AND status_verifikasi = 'ditolak') AS guruDitolak,
                  (SELECT COUNT(*) FROM pengguna WHERE peran = 'siswa') AS siswa,
                  (SELECT COUNT(*) FROM pengguna WHERE peran = 'admin') AS admin,
                  (SELECT COUNT(*) FROM pengguna WHERE status_akun = 'nonaktif') AS nonaktif,
                  (SELECT COUNT(*) FROM kelas) AS kelas,
                  (SELECT COUNT(*) FROM tugas) AS tugas,
                  (SELECT COUNT(*) FROM pengumpulan_tugas) AS kumpul"
            );
            $counts = $stmt->fetch() ?: [];
            return array_map('intval', $counts);

        case 'admin.teachers':
            api_method('GET');
            api_require_user('admin');
            $stmt = $db->query("SELECT id_pengguna FROM pengguna WHERE peran = 'guru' ORDER BY tanggal_daftar DESC");
            $teachers = [];
            foreach ($stmt->fetchAll() as $row) {
                $teacher = api_user((int)$row['id_pengguna']);
                if ($teacher !== null) {
                    $teachers[] = $teacher;
                }
            }
            return $teachers;

        case 'admin.reviewTeacher':
            api_method('POST');
            $admin = api_require_user('admin');
            $teacherId = (int)($data['id'] ?? 0);
            $action = api_text($data['aksi'] ?? '');
            $reason = api_text($data['alasan'] ?? '');
            $stmt = $db->prepare(
                "SELECT u.id_pengguna, u.nama, u.status_verifikasi, g.sekolah, g.kelas_awal
                 FROM pengguna u JOIN data_guru g ON g.id_pengguna = u.id_pengguna
                 WHERE u.id_pengguna = ? AND u.peran = 'guru'"
            );
            $stmt->execute([$teacherId]);
            $teacher = $stmt->fetch();
            if (!$teacher) {
                api_fail(404, 'Akun guru tidak ditemukan.');
            }
            if ($action === 'setuju') {
                $checks = $data['cek'] ?? [];
                if (empty($checks['identitas']) || empty($checks['sekolah']) || empty($checks['kontak'])) {
                    api_fail(422, 'Centang ketiga verifikasi sebelum menyetujui.');
                }
                $db->beginTransaction();
                $update = $db->prepare(
                    "UPDATE pengguna SET status_verifikasi = 'disetujui', alasan_verifikasi = NULL WHERE id_pengguna = ?"
                );
                $update->execute([$teacherId]);
                $checkUpdate = $db->prepare(
                    'UPDATE data_guru SET cek_identitas = 1, cek_sekolah = 1, cek_kontak = 1 WHERE id_pengguna = ?'
                );
                $checkUpdate->execute([$teacherId]);
                $initial = api_decode($teacher['kelas_awal']);
                if (is_array($initial)) {
                    try {
                        api_create_class($teacherId, $initial, true);
                    } catch (PDOException $error) {
                        if ($error->getCode() !== '23000') {
                            throw $error;
                        }
                        api_notify($teacherId, 'Kelas pertama tidak dibuat karena ID kelas sudah dipakai. Buat kelas dari dashboard.');
                    } catch (LesGoApiError $error) {
                        if ($error->status !== 409) {
                            throw $error;
                        }
                        api_notify($teacherId, 'Kelas pertama tidak dibuat karena ID kelas sudah dipakai. Buat kelas dari dashboard.');
                    }
                    $clear = $db->prepare('UPDATE data_guru SET kelas_awal = NULL WHERE id_pengguna = ?');
                    $clear->execute([$teacherId]);
                }
                api_notify($teacherId, 'Akun gurumu disetujui. Selamat mengajar!');
                api_audit($admin, 'Setujui guru', $teacher['nama'], 'Verifikasi identitas, sekolah, dan kontak (' . $teacher['sekolah'] . ')');
                $db->commit();
            } elseif ($action === 'perbaikan' || $action === 'tolak') {
                if ($reason === '') {
                    api_fail(422, $action === 'perbaikan' ? 'Tulis data apa yang perlu diperbaiki.' : 'Tulis alasan penolakan.');
                }
                $status = $action === 'perbaikan' ? 'perbaikan' : 'ditolak';
                $update = $db->prepare('UPDATE pengguna SET status_verifikasi = ?, alasan_verifikasi = ? WHERE id_pengguna = ?');
                $update->execute([$status, $reason, $teacherId]);
                api_notify(
                    $teacherId,
                    $action === 'perbaikan'
                        ? 'Admin meminta perbaikan data pendaftaranmu: ' . $reason
                        : 'Pendaftaran gurumu ditolak: ' . $reason
                );
                api_audit($admin, $action === 'perbaikan' ? 'Minta perbaikan data guru' : 'Tolak guru', $teacher['nama'], $reason);
            } elseif ($action === 'buka') {
                if ($teacher['status_verifikasi'] !== 'ditolak') {
                    api_fail(422, 'Hanya pengajuan yang ditolak yang bisa dibuka kembali.');
                }
                $update = $db->prepare(
                    "UPDATE pengguna SET status_verifikasi = 'menunggu', alasan_verifikasi = NULL WHERE id_pengguna = ?"
                );
                $update->execute([$teacherId]);
                api_notify($teacherId, 'Pengajuanmu dibuka kembali dan menunggu verifikasi.');
                api_audit($admin, 'Buka kembali pengajuan guru', $teacher['nama']);
            } else {
                api_fail(422, 'Aksi tidak dikenal.');
            }
            return null;

        case 'admin.users':
            api_method('GET');
            api_require_user('admin');
            $stmt = $db->query('SELECT id_pengguna FROM pengguna ORDER BY tanggal_daftar DESC');
            $users = [];
            foreach ($stmt->fetchAll() as $row) {
                $item = api_user((int)$row['id_pengguna']);
                if ($item === null) {
                    continue;
                }
                if ($item['role'] === 'guru') {
                    $count = $db->prepare('SELECT COUNT(*) FROM kelas WHERE id_guru = ?');
                    $count->execute([$item['id']]);
                } elseif ($item['role'] === 'siswa') {
                    $count = $db->prepare('SELECT COUNT(*) FROM anggota_kelas WHERE id_siswa = ?');
                    $count->execute([$item['id']]);
                } else {
                    $item['jmlKelas'] = 0;
                    $users[] = $item;
                    continue;
                }
                $item['jmlKelas'] = (int)$count->fetchColumn();
                $users[] = $item;
            }
            return $users;

        case 'admin.createAdmin':
            api_method('POST');
            $admin = api_require_user('admin');
            $name = api_text($data['nama'] ?? '');
            $email = strtolower(api_text($data['email'] ?? ''));
            $password = api_text($data['pw'] ?? '');
            if ($name === '') {
                api_fail(422, 'Nama wajib diisi.');
            }
            if (!api_email($email)) {
                api_fail(422, 'Format email tidak valid.');
            }
            if (strlen($password) < 6) {
                api_fail(422, 'Password sementara minimal 6 karakter.');
            }
            $stmt = $db->prepare(
                "INSERT INTO pengguna (nama, email, kata_sandi, peran, wajib_ganti_sandi)
                 VALUES (?, ?, ?, 'admin', 1)"
            );
            $stmt->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
            api_audit($admin, 'Tambah admin', $name, $email);
            return null;

        case 'admin.userStatus':
            api_method('PATCH');
            $admin = api_require_user('admin');
            $targetId = (int)($data['id'] ?? 0);
            if ($targetId === (int)$admin['id_pengguna']) {
                api_fail(403, 'Kamu tidak bisa melakukan ini pada akunmu sendiri.');
            }
            $stmt = $db->prepare('SELECT nama, peran FROM pengguna WHERE id_pengguna = ?');
            $stmt->execute([$targetId]);
            $target = $stmt->fetch();
            if (!$target) {
                api_fail(404, 'Akun tidak ditemukan.');
            }
            $active = !empty($data['aktif']);
            if (!$active && api_text($data['alasan'] ?? '') === '') {
                api_fail(422, 'Tulis alasan penonaktifan.');
            }
            $update = $db->prepare('UPDATE pengguna SET status_akun = ?, alasan_nonaktif = ? WHERE id_pengguna = ?');
            $update->execute([$active ? 'aktif' : 'nonaktif', $active ? null : api_text($data['alasan']), $targetId]);
            api_audit(
                $admin,
                $active ? 'Aktifkan akun' : 'Nonaktifkan akun',
                $target['nama'] . ' (' . $target['peran'] . ')',
                $active ? '' : api_text($data['alasan'])
            );
            return null;

        case 'admin.resetPassword':
            api_method('POST');
            $admin = api_require_user('admin');
            $targetId = (int)($data['id'] ?? 0);
            if ($targetId === (int)$admin['id_pengguna']) {
                api_fail(403, 'Kamu tidak bisa melakukan ini pada akunmu sendiri.');
            }
            $password = api_text($data['pwBaru'] ?? '');
            if (strlen($password) < 6) {
                api_fail(422, 'Password sementara minimal 6 karakter.');
            }
            $stmt = $db->prepare('SELECT nama, peran FROM pengguna WHERE id_pengguna = ?');
            $stmt->execute([$targetId]);
            $target = $stmt->fetch();
            if (!$target) {
                api_fail(404, 'Akun tidak ditemukan.');
            }
            $update = $db->prepare('UPDATE pengguna SET kata_sandi = ?, wajib_ganti_sandi = 1 WHERE id_pengguna = ?');
            $update->execute([password_hash($password, PASSWORD_DEFAULT), $targetId]);
            api_audit($admin, 'Reset password akun', $target['nama'] . ' (' . $target['peran'] . ')', 'Pengguna wajib menggantinya saat masuk');
            return null;

        case 'admin.deleteUser':
            api_method('DELETE');
            $admin = api_require_user('admin');
            $targetId = (int)($data['id'] ?? 0);
            if ($targetId === (int)$admin['id_pengguna']) {
                api_fail(403, 'Kamu tidak bisa melakukan ini pada akunmu sendiri.');
            }
            $stmt = $db->prepare('SELECT nama, peran, email FROM pengguna WHERE id_pengguna = ?');
            $stmt->execute([$targetId]);
            $target = $stmt->fetch();
            if (!$target) {
                api_fail(404, 'Akun tidak ditemukan.');
            }
            $db->beginTransaction();
            if ($target['peran'] === 'guru') {
                $classes = $db->prepare('SELECT id_kelas FROM kelas WHERE id_guru = ?');
                $classes->execute([$targetId]);
                foreach ($classes->fetchAll() as $class) {
                    api_delete_class((int)$class['id_kelas'], 'dihapus karena akun guru dihapus admin');
                }
            }
            api_audit($admin, 'Hapus akun', $target['nama'] . ' (' . $target['peran'] . ')', $target['email']);
            $delete = $db->prepare('DELETE FROM pengguna WHERE id_pengguna = ?');
            $delete->execute([$targetId]);
            $db->commit();
            return null;

        case 'admin.classes':
            api_method('GET');
            api_require_user('admin');
            $stmt = $db->query('SELECT id_kelas FROM kelas ORDER BY tanggal_dibuat DESC');
            $classes = [];
            foreach ($stmt->fetchAll() as $row) {
                $class = api_class_row((int)$row['id_kelas']);
                if (!$class) {
                    continue;
                }
                $summary = api_class_summary($class);
                $summary['guru'] = $class['nama_guru'];
                $summary['dibuat'] = $class['tanggal_dibuat'];
                $classes[] = $summary;
            }
            return $classes;

        case 'admin.deleteClass':
            api_method('DELETE');
            $admin = api_require_user('admin');
            $classId = (int)($data['id'] ?? 0);
            $class = api_class_row($classId);
            if (!$class) {
                api_fail(404, 'Kelas tidak ditemukan.');
            }
            $db->beginTransaction();
            api_delete_class($classId, 'dihapus oleh admin');
            api_audit($admin, 'Hapus kelas', $class['nama_kelas'] . ' (' . $class['kode_kelas'] . ')');
            $db->commit();
            return null;

        case 'admin.promotions':
            api_method('GET');
            api_require_user('admin');
            $rows = $db->query(
                "SELECT r.id_rekomendasi, r.id_siswa, r.catatan, r.tanggal_dibuat,
                        s.nama AS nama_siswa, j.kode_jenjang, g.nama AS nama_guru
                 FROM rekomendasi_jenjang r
                 JOIN pengguna s ON s.id_pengguna = r.id_siswa
                 JOIN pengguna g ON g.id_pengguna = r.id_guru
                 LEFT JOIN jenjang j ON j.id_jenjang = s.id_jenjang
                 WHERE r.status = 'menunggu' ORDER BY r.tanggal_dibuat"
            )->fetchAll();
            return array_map(static fn(array $r): array => [
                'id' => (int)$r['id_rekomendasi'],
                'siswaId' => (int)$r['id_siswa'],
                'siswa' => $r['nama_siswa'],
                'jenjang' => $r['kode_jenjang'],
                'tujuan' => API_JENJANG_BERIKUT[$r['kode_jenjang'] ?? ''] ?? null,
                'guru' => $r['nama_guru'],
                'catatan' => $r['catatan'] ?? '',
                'waktu' => $r['tanggal_dibuat'],
            ], $rows);

        case 'admin.promoteStudent':
            api_method('POST');
            $admin = api_require_user('admin');
            $studentId = (int)($data['id'] ?? 0);
            $next = api_promote_student($studentId);
            api_audit($admin, 'Naikkan jenjang siswa', 'ID pengguna ' . $studentId, 'Menjadi ' . strtoupper($next));
            return null;

        case 'admin.rejectPromotion':
            api_method('POST');
            $admin = api_require_user('admin');
            $stmt = $db->prepare("UPDATE rekomendasi_jenjang SET status = 'ditolak', tanggal_putus = CURRENT_TIMESTAMP WHERE id_rekomendasi = ? AND status = 'menunggu'");
            $stmt->execute([(int)($data['id'] ?? 0)]);
            if ($stmt->rowCount() === 0) {
                api_fail(404, 'Rekomendasi tidak ditemukan.');
            }
            api_audit($admin, 'Tolak rekomendasi naik jenjang', 'ID rekomendasi ' . (int)($data['id'] ?? 0));
            return null;

        case 'admin.setTrialModule':
            api_method('POST');
            $admin = api_require_user('admin');
            $code = api_text($data['id'] ?? '');
            $moduleId = api_module_id($code);
            $gradeId = $db->prepare('SELECT id_jenjang FROM modul WHERE id_modul = ?');
            $gradeId->execute([$moduleId]);
            $db->beginTransaction();
            // nonaktifkan trial lama di jenjang yang sama dulu, supaya selalu tepat 1 per jenjang
            $db->prepare('UPDATE modul SET trial = 0 WHERE id_jenjang = ?')->execute([(int)$gradeId->fetchColumn()]);
            $db->prepare('UPDATE modul SET trial = 1 WHERE id_modul = ?')->execute([$moduleId]);
            api_audit($admin, 'Tetapkan modul trial', $code);
            $db->commit();
            return null;

        case 'admin.audit':
            api_method('GET');
            api_require_user('admin');
            $stmt = $db->query(
                'SELECT waktu, nama_admin, aksi, target, rincian
                 FROM log_audit ORDER BY waktu DESC, id_log DESC LIMIT 500'
            );
            return array_map(
                static fn(array $row): array => [
                    'waktu' => $row['waktu'],
                    'admin' => $row['nama_admin'],
                    'aksi' => $row['aksi'],
                    'target' => $row['target'] ?? '',
                    'rincian' => $row['rincian'] ?? '',
                ],
                $stmt->fetchAll()
            );

        case 'admin.updateModuleContent':
            api_method('PATCH');
            $admin = api_require_user('admin');
            $moduleCode = api_text($data['modulId'] ?? '');
            $moduleId = api_module_id($moduleCode);
            $title = api_text($data['judul'] ?? '');
            $summary = api_text($data['ringkasan'] ?? '');
            $duration = api_text($data['durasi'] ?? '');
            $level = api_text($data['level'] ?? '');
            $indicators = is_array($data['indikator'] ?? null) ? $data['indikator'] : [];
            if ($title === '' || $summary === '') {
                api_fail(422, 'Judul dan ringkasan wajib diisi.');
            }
            if (!$indicators) {
                api_fail(422, 'Modul wajib punya minimal satu indikator.');
            }
            foreach ($indicators as $item) {
                if (!is_array($item)) {
                    api_fail(422, 'Setiap indikator wajib punya elemen, fase, dan deskripsi.');
                }
                if (api_text($item['fase'] ?? '') === '' || api_text($item['deskripsi'] ?? '') === '') {
                    api_fail(422, 'Setiap indikator wajib punya elemen, fase, dan deskripsi.');
                }
            }
            api_element_codes(array_map(static fn(array $item): mixed => $item['elemen'] ?? null, $indicators));
            $db->beginTransaction();
            $upsert = $db->prepare(
                'INSERT INTO konten_modul (id_modul, id_admin, judul, ringkasan, durasi, level)
                 VALUES (?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE id_admin = VALUES(id_admin), judul = VALUES(judul),
                   ringkasan = VALUES(ringkasan), durasi = VALUES(durasi), level = VALUES(level)'
            );
            $upsert->execute([$moduleId, (int)$admin['id_pengguna'], $title, $summary, $duration, $level]);
            $delete = $db->prepare('DELETE FROM konten_modul_indikator WHERE id_modul = ?');
            $delete->execute([$moduleId]);
            $insert = $db->prepare(
                'INSERT INTO konten_modul_indikator (id_modul, kode_elemen, fase, deskripsi) VALUES (?, ?, ?, ?)'
            );
            foreach ($indicators as $item) {
                $insert->execute([$moduleId, api_element_codes([$item['elemen']])[0], api_text($item['fase']), api_text($item['deskripsi'])]);
            }
            api_audit($admin, 'Ubah konten modul', $moduleCode, $title);
            $db->commit();
            return null;

        case 'admin.resetModuleContent':
            api_method('DELETE');
            $admin = api_require_user('admin');
            $moduleCode = api_text($data['id'] ?? '');
            $moduleId = api_module_id($moduleCode);
            $stmt = $db->prepare('DELETE FROM konten_modul WHERE id_modul = ?');
            $stmt->execute([$moduleId]);
            api_audit($admin, 'Kembalikan konten modul ke bawaan', $moduleCode);
            return null;

        case 'progress.publicList':
            api_method('GET');
            $id = (int)($_SESSION['user_id'] ?? 0);
            if ($id < 1) {
                return [];
            }
            $user = api_require_user();
            if ($user['peran'] !== 'siswa') {
                return [];
            }
            $stmt = $db->prepare(
                'SELECT m.kode_modul FROM progres_belajar p JOIN modul m ON m.id_modul = p.id_modul
                 WHERE p.id_pengguna = ? AND p.tanggal_selesai IS NOT NULL ORDER BY p.tanggal_selesai, m.urutan'
            );
            $stmt->execute([(int)$user['id_pengguna']]);
            return array_column($stmt->fetchAll(), 'kode_modul');

        default:
            api_fail(404, 'Endpoint tidak ditemukan.');
    }
}
