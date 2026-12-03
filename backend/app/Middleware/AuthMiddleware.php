<?php
declare(strict_types=1);

namespace App\Middleware;

use App\Core\Database;
use App\Core\Exceptions\UnauthorizedException;
use App\Core\JwtService;
use App\Core\Request;

final class AuthMiddleware
{
    public function handle(Request $request): void
    {
        $token = $request->bearerToken();
        if ($token === null || $token === '') {
            throw new UnauthorizedException('Token autentikasi tidak ditemukan');
        }

        $appConfig = require __DIR__ . '/../../config/app.php';
        $jwt = new JwtService($appConfig['jwt']);
        $payload = $jwt->verify($token);
        $userId = (int) ($payload['sub'] ?? 0);

        if ($userId <= 0) {
            throw new UnauthorizedException('Subjek token tidak valid');
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT u.id, u.name, u.email, u.username, u.role_id, u.is_active,
                    r.code AS role_code, r.name AS role_name,
                    e.id AS employee_id, e.employee_code, e.department_id
             FROM users u
             INNER JOIN roles r ON r.id = u.role_id
             LEFT JOIN employees e ON e.user_id = u.id
             WHERE u.id = :id
             LIMIT 1'
        );
        $stmt->execute(['id' => $userId]);
        $user = $stmt->fetch();

        if ($user === false || (int) $user['is_active'] !== 1) {
            throw new UnauthorizedException('Akun tidak aktif atau tidak ditemukan');
        }

        $permStmt = $pdo->prepare(
            'SELECT p.code
             FROM permissions p
             INNER JOIN role_permissions rp ON rp.permission_id = p.id
             WHERE rp.role_id = :role_id'
        );
        $permStmt->execute(['role_id' => (int) $user['role_id']]);
        $user['permissions'] = $permStmt->fetchAll(\PDO::FETCH_COLUMN);

        $request->setAuthUser($user);
    }
}
