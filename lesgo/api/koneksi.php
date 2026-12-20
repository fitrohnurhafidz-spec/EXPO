<?php
declare(strict_types=1);

require_once __DIR__ . '/env.php';

function pdo(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $host = lesgo_env('DB_HOST');
        $name = lesgo_env('DB_NAME');
        $user = lesgo_env('DB_USER');
        $password = lesgo_env('DB_PASS');
        if ($host === null || $host === '' || $name === null || $name === '' || $user === null || $user === '' || $password === null) {
            throw new RuntimeException('DB_HOST, DB_NAME, DB_USER, dan DB_PASS wajib diatur di .env atau environment.');
        }

        $dsn = 'mysql:host=' . $host . ';dbname=' . $name . ';charset=utf8mb4';
        $pdo = new PDO($dsn, $user, $password, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_STRINGIFY_FETCHES => false,
        ]);
    }
    return $pdo;
}
