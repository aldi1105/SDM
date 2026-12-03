<?php
declare(strict_types=1);

namespace App\Core;

final class CryptoService
{
    private const PREFIX = 'enc:v1:';
    private string $key;

    public function __construct(?string $rawKey = null)
    {
        $config = require __DIR__ . '/../../config/app.php';
        $secret = $rawKey ?? ($config['crypto']['key'] ?? 'sdm-pro-default-key');
        $this->key = hash('sha256', $secret, true);
    }

    public function encrypt(?string $plaintext): ?string
    {
        if ($plaintext === null || $plaintext === '') {
            return null;
        }
        if (str_starts_with($plaintext, self::PREFIX)) {
            return $plaintext;
        }
        if (!function_exists('openssl_encrypt')) {
            return $plaintext;
        }

        $iv = random_bytes(12);
        $tag = '';
        $ciphertext = openssl_encrypt(
            $plaintext,
            'aes-256-gcm',
            $this->key,
            OPENSSL_RAW_DATA,
            $iv,
            $tag,
            '',
            16
        );

        if ($ciphertext === false) {
            return $plaintext;
        }

        return self::PREFIX . base64_encode($iv . $tag . $ciphertext);
    }

    public function decrypt(?string $value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }
        if (!str_starts_with($value, self::PREFIX)) {
            return $value;
        }
        if (!function_exists('openssl_decrypt')) {
            return null;
        }

        $raw = base64_decode(substr($value, strlen(self::PREFIX)), true);
        if ($raw === false || strlen($raw) < 28) {
            return null;
        }

        $iv = substr($raw, 0, 12);
        $tag = substr($raw, 12, 16);
        $ciphertext = substr($raw, 28);

        $plain = openssl_decrypt(
            $ciphertext,
            'aes-256-gcm',
            $this->key,
            OPENSSL_RAW_DATA,
            $iv,
            $tag
        );

        return $plain === false ? null : $plain;
    }

    public function mask(?string $value, int $visibleEnd = 4): ?string
    {
        $plain = $this->decrypt($value);
        if ($plain === null || $plain === '') {
            return null;
        }
        $len = strlen($plain);
        if ($len <= $visibleEnd) {
            return str_repeat('*', $len);
        }
        return str_repeat('*', max(4, $len - $visibleEnd)) . substr($plain, -$visibleEnd);
    }
}
