<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/helpers.php';

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');

$requestPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$requestPath = is_string($requestPath) ? $requestPath : '/';
$basePath = lesgo_base_path();
if ($basePath !== '/' && ($requestPath === $basePath || str_starts_with($requestPath, $basePath . '/'))) {
    $requestPath = substr($requestPath, strlen($basePath));
}
$requestPath = $requestPath === '' ? '/' : $requestPath;
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

$routes = [
    '/' => ['file' => 'beranda.php', 'role' => null, 'post' => false],
    '/masuk' => ['file' => 'masuk.php', 'role' => null, 'post' => true, 'guestOnly' => true],
    '/daftar' => ['file' => 'daftar.php', 'role' => null, 'post' => true, 'guestOnly' => true],
    '/akun' => ['file' => 'akun.php', 'role' => 'signed-in', 'post' => true],
    '/siswa' => ['file' => 'siswa-dashboard.php', 'role' => 'siswa', 'post' => true],
    '/siswa/gabung' => ['file' => 'siswa-gabung.php', 'role' => 'siswa', 'post' => true],
    '/guru' => ['file' => 'guru-dashboard.php', 'role' => 'guru', 'post' => true],
    '/guru/buat' => ['file' => 'guru-buat.php', 'role' => 'guru', 'post' => true],
    '/admin' => ['file' => 'admin.php', 'role' => 'admin', 'post' => true],
];
$routeParams = [];
$route = $routes[$requestPath] ?? null;
$invalidDynamicRoute = false;
if ($route === null && preg_match('~^/(siswa/kelas|siswa/tugas|guru/kelas|modul)/(.+)$~', $requestPath, $matches)) {
    $segment = $matches[2];
    if ($matches[1] === 'modul' && preg_match('/^[A-Za-z0-9_-]+$/', $segment)) {
        $route = ['file' => 'modul.php', 'role' => null, 'post' => false];
        $routeParams['id'] = $segment;
    } elseif (ctype_digit($segment) && (int)$segment > 0) {
        $route = match ($matches[1]) {
            'siswa/kelas' => ['file' => 'siswa-kelas.php', 'role' => 'siswa', 'post' => true],
            'siswa/tugas' => ['file' => 'siswa-tugas.php', 'role' => 'siswa', 'post' => false],
            'guru/kelas' => ['file' => 'guru-kelas.php', 'role' => 'guru', 'post' => true],
            default => null,
        };
        $routeParams['id'] = (int)$segment;
    } else {
        $invalidDynamicRoute = true;
    }
}
if ($route === null && preg_match('~^/(?:siswa/(?:kelas|tugas)|guru/kelas|modul)(?:/|$)~', $requestPath)) {
    $invalidDynamicRoute = true;
}

if (!in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
    try {
        lesgo_require_csrf($_POST['csrf'] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    } catch (LesGoApiError $error) {
        http_response_code($error->status);
        header('Content-Type: text/plain; charset=utf-8');
        echo $error->getMessage();
        exit;
    }

    if ($requestPath === '/keluar' && $method === 'POST') {
        try {
            api_dispatch('auth.logout', []);
            flash_set('success', 'Kamu berhasil keluar.');
            redirect_to('/masuk', 303);
        } catch (LesGoApiError $error) {
            http_response_code($error->status);
            header('Content-Type: text/plain; charset=utf-8');
            echo $error->getMessage();
            exit;
        } catch (PDOException $error) {
            error_log('LesGo database error: ' . $error->getMessage());
            http_response_code(500);
            header('Content-Type: text/plain; charset=utf-8');
            echo 'Terjadi kesalahan saat mengakses database.';
            exit;
        }
    }

    if ($method === 'POST' && $route !== null && $route['post']) {
        $user = current_user();
        if (!empty($route['guestOnly']) && $user) {
            redirect_to('/' . $user['role'], 303);
        }
        if ($route['role'] === 'signed-in' && !$user) {
            redirect_to('/masuk', 303);
        }
        if (in_array($route['role'], ['siswa', 'guru', 'admin'], true) && !$user) {
            redirect_to('/masuk', 303);
        }
        if ($user && in_array($route['role'], ['siswa', 'guru', 'admin'], true) && $user['role'] !== $route['role']) {
            http_response_code(403);
            header('Content-Type: text/plain; charset=utf-8');
            echo 'Kamu tidak punya akses ke fitur ini.';
            exit;
        }
        if ($user && !empty($user['wajibGantiPw']) && $requestPath !== '/akun') {
            redirect_to('/akun', 303);
        }
        $pageParams = $routeParams;
        require __DIR__ . '/pages/' . $route['file'];
        exit;
    }

    if ($invalidDynamicRoute) {
        http_response_code(404);
        exit;
    }

    http_response_code(404);
    exit;
}

if ($invalidDynamicRoute) {
    http_response_code(404);
    exit;
}

if ($route !== null) {
    $user = current_user();
    if ($route['role'] === 'signed-in' && !$user) {
        redirect_to('/masuk', 302);
    }
    if ($user && !empty($user['wajibGantiPw']) && $requestPath !== '/akun') {
        redirect_to('/akun', 302);
    }
    if (!empty($route['guestOnly']) && $user) {
        redirect_to('/' . $user['role'], 302);
    }
    if (in_array($route['role'], ['siswa', 'guru', 'admin'], true) && !$user) {
        redirect_to('/masuk', 302);
    }
    if ($user && in_array($route['role'], ['siswa', 'guru', 'admin'], true) && $user['role'] !== $route['role']) {
        http_response_code(403);
        header('Content-Type: text/plain; charset=utf-8');
        echo 'Kamu tidak punya akses ke fitur ini.';
        exit;
    }
    if (!in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
        header('Allow: GET, HEAD');
        http_response_code(405);
        exit;
    }
    $pageParams = $routeParams;
    require __DIR__ . '/pages/' . $route['file'];
    exit;
}

$query = $_SERVER['QUERY_STRING'] ?? '';
$legacyRoute = legacy_url($requestPath);
if ($query !== '') {
    $legacyRoute .= '?' . $query;
}
header('Location: ' . $legacyRoute, true, 302);
exit;
