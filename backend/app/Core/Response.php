<?php
declare(strict_types=1);

namespace App\Core;

final class Response
{
    public static function json(
        bool $success,
        string $message,
        mixed $data = null,
        int $statusCode = 200,
        ?array $meta = null,
        mixed $errors = null
    ): never {
        if (!headers_sent()) {
            http_response_code($statusCode);
            header('Content-Type: application/json; charset=utf-8');
        }

        echo json_encode([
            'success' => $success,
            'message' => $message,
            'data' => $data,
            'meta' => $meta,
            'errors' => $errors,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        exit;
    }

    public static function ok(mixed $data = null, string $message = 'OK', ?array $meta = null): never
    {
        self::json(true, $message, $data, 200, $meta);
    }

    public static function created(mixed $data = null, string $message = 'Data berhasil dibuat'): never
    {
        self::json(true, $message, $data, 201);
    }

    public static function error(string $message, int $statusCode = 400, mixed $errors = null): never
    {
        self::json(false, $message, null, $statusCode, null, $errors);
    }
}
