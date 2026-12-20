<?php
declare(strict_types=1);

require_once __DIR__ . '/lib.php';

lesgo_start_session();
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');

try {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $origin = $_SERVER['HTTP_ORIGIN'] ?? null;
    if ($origin !== null) {
        $originAuthority = (string)parse_url($origin, PHP_URL_HOST);
        $originPort = parse_url($origin, PHP_URL_PORT);
        if ($originPort !== null) {
            $originAuthority .= ':' . $originPort;
        }
        if (strcasecmp($originAuthority, $_SERVER['HTTP_HOST'] ?? '') !== 0) {
            api_fail(403, 'Origin permintaan tidak diizinkan.');
        }
    }

    if (!in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
        lesgo_require_csrf($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    }

    $action = api_text($_GET['action'] ?? '');
    $data = api_input();
    unset($data['action']);
    api_json(api_dispatch($action, $data));
} catch (LesGoApiError $error) {
    api_json(['error' => $error->getMessage()], $error->status);
} catch (PDOException $error) {
    error_log('LesGo database error: ' . $error->getMessage());
    if ($error->getCode() === '23000') {
        api_json(['error' => 'Data tersebut sudah terdaftar atau melanggar relasi database.'], 409);
    }
    api_json(['error' => 'Terjadi kesalahan saat mengakses database.'], 500);
} catch (Throwable $error) {
    error_log('LesGo API error: ' . $error->getMessage());
    api_json(['error' => 'Terjadi kesalahan pada server.'], 500);
}
