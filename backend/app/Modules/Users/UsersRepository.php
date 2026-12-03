<?php
declare(strict_types=1);

namespace App\Modules\Users;

use App\Core\BaseRepository;

final class UsersRepository extends BaseRepository
{
    protected string $table = 'users';

    public function list(array $params): array
    {
        return $this->paginate($params, [
            'select' => 'u.id, u.role_id, u.name, u.email, u.username, u.is_active, u.last_login_at, u.created_at,
                         r.code AS role_code, r.name AS role_name,
                         e.id AS employee_id, e.employee_code',
            'from' => 'users u INNER JOIN roles r ON r.id = u.role_id LEFT JOIN employees e ON e.user_id = u.id',
            'searchable' => ['u.name', 'u.email', 'u.username', 'r.name'],
            'filterable' => [
                'role_id' => 'u.role_id',
                'is_active' => 'u.is_active',
            ],
            'sortable' => [
                'id' => 'u.id',
                'name' => 'u.name',
                'email' => 'u.email',
                'role_name' => 'r.name',
                'is_active' => 'u.is_active',
                'last_login_at' => 'u.last_login_at',
            ],
            'default_sort' => 'u.id DESC',
        ]);
    }

    public function findDetail(int $id): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT u.id, u.role_id, u.name, u.email, u.username, u.is_active, u.last_login_at, u.created_at, u.updated_at,
                    r.code AS role_code, r.name AS role_name,
                    e.id AS employee_id, e.employee_code
             FROM users u
             INNER JOIN roles r ON r.id = u.role_id
             LEFT JOIN employees e ON e.user_id = u.id
             WHERE u.id = :id LIMIT 1'
        );
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        return $row === false ? null : $row;
    }
}
