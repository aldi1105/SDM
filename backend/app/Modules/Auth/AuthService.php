<?php
declare(strict_types=1);

namespace App\Modules\Auth;

use App\Core\AuditLogger;
use App\Core\Database;
use App\Core\Exceptions\TooManyRequestsException;
use App\Core\Exceptions\UnauthorizedException;
use App\Core\Exceptions\ValidationException;
use App\Core\JwtService;
use App\Core\Request;
use PDO;

final class AuthService
{
    private PDO $pdo;
    private array $appConfig;
    private JwtService $jwt;

    public function __construct()
    {
        $this->pdo = Database::connection();
        $this->appConfig = require __DIR__ . '/../../../config/app.php';
        $this->jwt = new JwtService($this->appConfig['jwt']);
    }

    public function login(string $identifier, string $password, Request $request): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT u.*, r.code AS role_code, r.name AS role_name,
                    e.id AS employee_id, e.employee_code, e.department_id
             FROM users u
             INNER JOIN roles r ON r.id = u.role_id
             LEFT JOIN employees e ON e.user_id = u.id
             WHERE u.email = :email OR u.username = :username
             LIMIT 1'
        );
        $stmt->execute(['email' => $identifier, 'username' => $identifier]);
        $user = $stmt->fetch();

        if ($user === false) {
            AuditLogger::log($request, 'auth', 'LOGIN_FAILED', 'User', null, "Percobaan login gagal untuk {$identifier}", null, ['email' => $identifier]);
            throw new UnauthorizedException('Email/username atau kata sandi salah');
        }

        if (!empty($user['locked_until']) && strtotime((string) $user['locked_until']) > time()) {
            throw new TooManyRequestsException('Akun terkunci sementara karena terlalu banyak percobaan login gagal. Coba lagi dalam beberapa menit.');
        }

        if ((int) $user['is_active'] !== 1) {
            throw new UnauthorizedException('Akun pengguna dinonaktifkan');
        }

        if (!password_verify($password, (string) $user['password_hash'])) {
            $attempts = (int) $user['failed_login_attempts'] + 1;
            $maxAttempts = (int) ($this->appConfig['security']['max_login_attempts'] ?? 5);
            $lockMinutes = (int) ($this->appConfig['security']['lockout_minutes'] ?? 15);
            $lockedUntil = $attempts >= $maxAttempts
                ? date('Y-m-d H:i:s', time() + ($lockMinutes * 60))
                : null;

            $upd = $this->pdo->prepare(
                'UPDATE users SET failed_login_attempts = :attempts, locked_until = :locked_until WHERE id = :id'
            );
            $upd->execute([
                'attempts' => $attempts,
                'locked_until' => $lockedUntil,
                'id' => (int) $user['id'],
            ]);

            AuditLogger::log($request, 'auth', 'LOGIN_FAILED', 'User', (int) $user['id'], "Kata sandi salah untuk {$user['email']}", null, ['attempts' => $attempts], $user);
            throw new UnauthorizedException('Email/username atau kata sandi salah');
        }

        // Reset failed login counter & update last_login_at
        $reset = $this->pdo->prepare(
            'UPDATE users SET failed_login_attempts = 0, locked_until = NULL, last_login_at = NOW() WHERE id = :id'
        );
        $reset->execute(['id' => (int) $user['id']]);

        $user['permissions'] = $this->getRolePermissions((int) $user['role_id']);
        $tokens = $this->issueTokenPair($user, $request);

        AuditLogger::log($request, 'auth', 'LOGIN', 'User', (int) $user['id'], "{$user['name']} berhasil masuk ke sistem", null, ['role' => $user['role_code']], $user);

        return [
            'access_token' => $tokens['access_token'],
            'refresh_token' => $tokens['refresh_token'],
            'token_type' => 'Bearer',
            'expires_in' => (int) $this->appConfig['jwt']['access_ttl_seconds'],
            'user' => $this->formatUser($user),
        ];
    }

    public function refresh(string $refreshToken, Request $request): array
    {
        $hash = hash('sha256', $refreshToken);
        $stmt = $this->pdo->prepare(
            'SELECT rt.*, u.id AS uid, u.name, u.email, u.username, u.role_id, u.is_active,
                    r.code AS role_code, r.name AS role_name,
                    e.id AS employee_id, e.employee_code, e.department_id
             FROM refresh_tokens rt
             INNER JOIN users u ON u.id = rt.user_id
             INNER JOIN roles r ON r.id = u.role_id
             LEFT JOIN employees e ON e.user_id = u.id
             WHERE rt.token_hash = :hash
             LIMIT 1'
        );
        $stmt->execute(['hash' => $hash]);
        $row = $stmt->fetch();

        if ($row === false || $row['revoked_at'] !== null || strtotime((string) $row['expires_at']) <= time()) {
            throw new UnauthorizedException('Refresh token tidak valid atau sudah kedaluwarsa');
        }

        if ((int) $row['is_active'] !== 1) {
            throw new UnauthorizedException('Akun pengguna dinonaktifkan');
        }

        return Database::transaction(function () use ($row, $request): array {
            $revoke = $this->pdo->prepare('UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = :id');
            $revoke->execute(['id' => (int) $row['id']]);

            $user = [
                'id' => (int) $row['uid'],
                'name' => $row['name'],
                'email' => $row['email'],
                'username' => $row['username'],
                'role_id' => (int) $row['role_id'],
                'role_code' => $row['role_code'],
                'role_name' => $row['role_name'],
                'employee_id' => $row['employee_id'] !== null ? (int) $row['employee_id'] : null,
                'employee_code' => $row['employee_code'],
                'department_id' => $row['department_id'] !== null ? (int) $row['department_id'] : null,
                'permissions' => $this->getRolePermissions((int) $row['role_id']),
            ];

            $tokens = $this->issueTokenPair($user, $request);

            return [
                'access_token' => $tokens['access_token'],
                'refresh_token' => $tokens['refresh_token'],
                'token_type' => 'Bearer',
                'expires_in' => (int) $this->appConfig['jwt']['access_ttl_seconds'],
                'user' => $this->formatUser($user),
            ];
        });
    }

    public function logout(?string $refreshToken, Request $request): void
    {
        if ($refreshToken !== null && $refreshToken !== '') {
            $hash = hash('sha256', $refreshToken);
            $stmt = $this->pdo->prepare('UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = :hash');
            $stmt->execute(['hash' => $hash]);
        }

        if ($request->user() !== null) {
            AuditLogger::log($request, 'auth', 'LOGOUT', 'User', $request->userId(), 'Pengguna keluar dari sistem');
        }
    }

    public function changePassword(int $userId, string $currentPassword, string $newPassword, Request $request): void
    {
        $stmt = $this->pdo->prepare('SELECT id, email, password_hash FROM users WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $userId]);
        $user = $stmt->fetch();

        if ($user === false || !password_verify($currentPassword, (string) $user['password_hash'])) {
            throw new ValidationException(['current_password' => ['Kata sandi saat ini tidak sesuai']]);
        }

        $newHash = password_hash($newPassword, PASSWORD_BCRYPT);
        $upd = $this->pdo->prepare('UPDATE users SET password_hash = :hash WHERE id = :id');
        $upd->execute(['hash' => $newHash, 'id' => $userId]);

        AuditLogger::log($request, 'auth', 'PASSWORD_CHANGE', 'User', $userId, 'Pengguna memperbarui kata sandi');
    }

    public function formatUser(array $user): array
    {
        return [
            'id' => (int) $user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'username' => $user['username'],
            'role_id' => (int) $user['role_id'],
            'role_code' => $user['role_code'],
            'role_name' => $user['role_name'],
            'employee_id' => isset($user['employee_id']) && $user['employee_id'] !== null ? (int) $user['employee_id'] : null,
            'employee_code' => $user['employee_code'] ?? null,
            'department_id' => isset($user['department_id']) && $user['department_id'] !== null ? (int) $user['department_id'] : null,
            'permissions' => $user['permissions'] ?? [],
        ];
    }

    private function getRolePermissions(int $roleId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT p.code
             FROM permissions p
             INNER JOIN role_permissions rp ON rp.permission_id = p.id
             WHERE rp.role_id = :role_id'
        );
        $stmt->execute(['role_id' => $roleId]);
        return $stmt->fetchAll(PDO::FETCH_COLUMN);
    }

    private function issueTokenPair(array $user, Request $request): array
    {
        $accessToken = $this->jwt->issueAccessToken($user);
        $refreshToken = bin2hex(random_bytes(32));
        $refreshTtl = (int) ($this->appConfig['jwt']['refresh_ttl_seconds'] ?? 604800);

        $stmt = $this->pdo->prepare(
            'INSERT INTO refresh_tokens (user_id, token_hash, expires_at, ip_address, user_agent)
             VALUES (:user_id, :token_hash, :expires_at, :ip_address, :user_agent)'
        );
        $stmt->execute([
            'user_id' => (int) $user['id'],
            'token_hash' => hash('sha256', $refreshToken),
            'expires_at' => date('Y-m-d H:i:s', time() + $refreshTtl),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return [
            'access_token' => $accessToken,
            'refresh_token' => $refreshToken,
        ];
    }
}
