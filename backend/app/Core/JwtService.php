<?php
declare(strict_types=1);

namespace App\Core;

use App\Core\Exceptions\UnauthorizedException;

final class JwtService
{
    private string $secret;
    private string $issuer;
    private int $accessTtl;

    public function __construct(array $config)
    {
        $this->secret = $config['secret'];
        $this->issuer = $config['issuer'] ?? 'sdm-pro-api';
        $this->accessTtl = (int) ($config['access_ttl_seconds'] ?? 3600);
    }

    public function issueAccessToken(array $user): string
    {
        $now = time();
        $payload = [
            'iss' => $this->issuer,
            'iat' => $now,
            'exp' => $now + $this->accessTtl,
            'sub' => (int) $user['id'],
            'role' => $user['role_code'] ?? '',
            'jti' => bin2hex(random_bytes(8)),
        ];

        $headerB64 = $this->base64UrlEncode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
        $payloadB64 = $this->base64UrlEncode(json_encode($payload));
        $signature = hash_hmac('sha256', "{$headerB64}.{$payloadB64}", $this->secret, true);
        $sigB64 = $this->base64UrlEncode($signature);

        return "{$headerB64}.{$payloadB64}.{$sigB64}";
    }

    public function verify(string $token): array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            throw new UnauthorizedException('Format token tidak valid');
        }

        [$headerB64, $payloadB64, $sigB64] = $parts;
        $expectedSig = $this->base64UrlEncode(
            hash_hmac('sha256', "{$headerB64}.{$payloadB64}", $this->secret, true)
        );

        if (!hash_equals($expectedSig, $sigB64)) {
            throw new UnauthorizedException('Tanda tangan token tidak valid');
        }

        $payload = json_decode($this->base64UrlDecode($payloadB64), true);
        if (!is_array($payload)) {
            throw new UnauthorizedException('Payload token rusak');
        }

        if (($payload['exp'] ?? 0) < time()) {
            throw new UnauthorizedException('Token akses telah kedaluwarsa');
        }

        return $payload;
    }

    private function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private function base64UrlDecode(string $data): string
    {
        $remainder = strlen($data) % 4;
        if ($remainder > 0) {
            $data .= str_repeat('=', 4 - $remainder);
        }
        return base64_decode(strtr($data, '-_', '+/')) ?: '';
    }
}
