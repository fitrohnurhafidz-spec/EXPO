<?php
declare(strict_types=1);

function lesgo_env(string $name, ?string $default = null): ?string
{
    static $loaded = false;

    if (!$loaded) {
        $loaded = true;
        $path = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . '.env';
        if (is_file($path)) {
            $lines = file($path, FILE_IGNORE_NEW_LINES);
            if ($lines === false) {
                throw new RuntimeException('Tidak dapat membaca file konfigurasi .env.');
            }

            foreach ($lines as $line) {
                $line = trim($line);
                if ($line === '' || str_starts_with($line, '#')) {
                    continue;
                }
                if (str_starts_with($line, 'export ')) {
                    $line = substr($line, 7);
                }

                $separator = strpos($line, '=');
                if ($separator === false) {
                    continue;
                }
                $key = trim(substr($line, 0, $separator));
                $value = trim(substr($line, $separator + 1));
                if (!preg_match('/^[A-Z_][A-Z0-9_]*$/', $key) || getenv($key) !== false) {
                    continue;
                }

                if (strlen($value) >= 2 && $value[0] === '"' && $value[strlen($value) - 1] === '"') {
                    $value = stripcslashes(substr($value, 1, -1));
                } elseif (strlen($value) >= 2 && $value[0] === "'" && $value[strlen($value) - 1] === "'") {
                    $value = substr($value, 1, -1);
                }

                putenv($key . '=' . $value);
                $_ENV[$key] = $value;
                $_SERVER[$key] = $value;
            }
        }
    }

    $value = getenv($name);
    return $value === false ? $default : $value;
}
