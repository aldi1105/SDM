<?php
declare(strict_types=1);

namespace App\Middleware;

use App\Core\Request;

final class CorsMiddleware
{
    public static function handle(Request $request, array $corsConfig): void
    {
        $origin = $request->header('origin');
        $allowedOrigins = $corsConfig['allowed_origins'] ?? [];

        if ($origin !== null && (in_array('*', $allowedOrigins, true) || in_array($origin, $allowedOrigins, true))) {
            header("Access-Control-Allow-Origin: {$origin}");
            header('Vary: Origin');
        } elseif ($allowedOrigins !== []) {
            header('Access-Control-Allow-Origin: ' . $allowedOrigins[0]);
        }

        header('Access-Control-Allow-Methods: ' . implode(', ', $corsConfig['allowed_methods'] ?? ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']));
        header('Access-Control-Allow-Headers: ' . implode(', ', $corsConfig['allowed_headers'] ?? ['Content-Type', 'Authorization']));
        if (!empty($corsConfig['allow_credentials'])) {
            header('Access-Control-Allow-Credentials: true');
        }
        header('X-Content-Type-Options: nosniff');
        header('X-Frame-Options: DENY');

        if ($request->method() === 'OPTIONS') {
            http_response_code(204);
            exit;
        }
    }
}
