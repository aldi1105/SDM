<?php
declare(strict_types=1);

return [
    'name' => 'SDM Pro HR & Payroll API',
    'env' => getenv('APP_ENV') ?: 'development',
    'debug' => (getenv('APP_DEBUG') ?: '1') === '1',
    'timezone' => 'Asia/Jakarta',
    'base_path' => '/api/v1',
    'cors' => [
        'allowed_origins' => array_filter(array_map('trim', explode(',', getenv('CORS_ORIGINS') ?: 'http://localhost:3000,http://127.0.0.1:3000,http://192.168.56.1:3000,http://10.60.4.63:3000,http://localhost'))),
        'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        'allowed_headers' => ['Content-Type', 'Authorization', 'X-Requested-With'],
        'allow_credentials' => true,
    ],
    'jwt' => [
        'secret' => getenv('JWT_SECRET') ?: 'sdm-pro-super-secret-jwt-key-change-in-production-2026!',
        'issuer' => 'sdm-pro-api',
        'access_ttl_seconds' => 3600,       // 1 hour
        'refresh_ttl_seconds' => 604800,    // 7 days
    ],
    'crypto' => [
        // 32-byte key derived cleanly if env not supplied
        'key' => getenv('APP_CRYPTO_KEY') ?: 'sdm-pro-aes256-gcm-field-key-2026',
    ],
    'security' => [
        'max_login_attempts' => 5,
        'lockout_minutes' => 15,
        'rate_limit_max_requests' => 120,
        'rate_limit_window_seconds' => 60,
    ],
    'pagination' => [
        'default_per_page' => 10,
        'max_per_page' => 100,
    ],
];
