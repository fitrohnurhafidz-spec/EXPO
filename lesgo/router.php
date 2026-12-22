<?php
declare(strict_types=1);

$uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$uriPath = is_string($uriPath) ? rawurldecode($uriPath) : '/';
// berkas internal (SQL, tes, kode pustaka) tidak boleh diunduh lewat web
if (preg_match('~(?:^|/)\.(?:env(?:\.[^/]*)?|git)(?:/|$)~i', $uriPath) || preg_match('~^/(?:database|tests|includes|pages|docs)/|^/api/(?:lib|env|koneksi|buat_admin)\.php$~i', $uriPath)) {
    http_response_code(403);
    exit;
}
$candidate = __DIR__ . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, ltrim($uriPath, '/\\'));
$realRoot = realpath(__DIR__);
$realCandidate = realpath($candidate);

if ($realRoot !== false && $realCandidate !== false) {
    $rootPrefix = rtrim($realRoot, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
    if (strpos($realCandidate, $rootPrefix) === 0 && is_file($realCandidate)) {
        return false;
    }
    if (strpos($realCandidate, $rootPrefix) === 0 && is_dir($realCandidate) && is_file($realCandidate . DIRECTORY_SEPARATOR . 'index.php')) {
        $scriptName = rtrim($uriPath, '/') . '/index.php';
        $_SERVER['SCRIPT_NAME'] = $scriptName === '//index.php' ? '/index.php' : $scriptName;
        require $realCandidate . DIRECTORY_SEPARATOR . 'index.php';
        return true;
    }
}

require __DIR__ . '/index.php';
