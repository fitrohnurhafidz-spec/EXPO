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
            header('Location: ' . legacy_url('/masuk'), true, 303);
            exit;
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

    http_response_code(404);
    exit;
}

$query = $_SERVER['QUERY_STRING'] ?? '';
$legacyRoute = legacy_url($requestPath);
if ($query !== '') {
    $legacyRoute .= '?' . $query;
}
header('Location: ' . $legacyRoute, true, 302);
exit;
