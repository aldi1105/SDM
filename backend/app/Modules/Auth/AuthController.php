<?php
declare(strict_types=1);

namespace App\Modules\Auth;

use App\Core\BaseController;
use App\Core\Request;
use App\Core\Validator;

final class AuthController extends BaseController
{
    private AuthService $service;

    public function __construct()
    {
        $this->service = new AuthService();
    }

    public function login(Request $request): never
    {
        $body = $request->body();
        // Support either 'identifier' or 'email'
        $identifier = trim((string) ($body['identifier'] ?? $body['email'] ?? ''));
        $data = Validator::validate([
            'identifier' => $identifier,
            'password' => $body['password'] ?? '',
        ], [
            'identifier' => 'required|string',
            'password' => 'required|string|min:6',
        ]);

        $result = $this->service->login($data['identifier'], (string) $data['password'], $request);
        $this->ok($result, 'Login berhasil');
    }

    public function refresh(Request $request): never
    {
        $data = Validator::validate($request->body(), [
            'refresh_token' => 'required|string',
        ]);

        $result = $this->service->refresh((string) $data['refresh_token'], $request);
        $this->ok($result, 'Token berhasil diperbarui');
    }

    public function logout(Request $request): never
    {
        $refreshToken = $request->body('refresh_token');
        $this->service->logout(is_string($refreshToken) ? $refreshToken : null, $request);
        $this->ok(null, 'Logout berhasil');
    }

    public function me(Request $request): never
    {
        $user = $request->user() ?? [];
        $this->ok($this->service->formatUser($user), 'Profil pengguna aktif');
    }

    public function changePassword(Request $request): never
    {
        $data = Validator::validate($request->body(), [
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:8',
        ]);

        $this->service->changePassword(
            (int) $request->userId(),
            (string) $data['current_password'],
            (string) $data['new_password'],
            $request
        );
        $this->ok(null, 'Kata sandi berhasil diperbarui');
    }
}
