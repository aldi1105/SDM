<?php
declare(strict_types=1);

namespace App\Modules\Roles;

use App\Core\BaseRepository;
use App\Core\Database;
use PDO;

final class RolesRepository extends BaseRepository
{
    protected string $table = 'roles';

    public function list(array $params): array
    {
        $res = $this->paginate($params, [
            'select' => 'r.*,
                         (SELECT COUNT(*) FROM role_permissions rp WHERE rp.role_id = r.id) AS permission_count,
                         (SELECT COUNT(*) FROM users u WHERE u.role_id = r.id) AS user_count',
            'from' => 'roles r',
            'searchable' => ['r.code', 'r.name', 'r.description'],
            'filterable' => ['is_system' => 'r.is_system'],
            'sortable' => ['id' => 'r.id', 'code' => 'r.code', 'name' => 'r.name'],
            'default_sort' => 'r.id ASC',
        ]);

        foreach ($res['items'] as &$item) {
            $item['permission_ids'] = $this->getPermissionIds((int) $item['id']);
        }
        return $res;
    }

    public function findWithPermissions(int $id): ?array
    {
        $role = $this->findById($id);
        if ($role === null) {
            return null;
        }
        $role['permission_ids'] = $this->getPermissionIds($id);
        return $role;
    }

    public function getPermissionIds(int $roleId): array
    {
        $stmt = $this->pdo->prepare('SELECT permission_id FROM role_permissions WHERE role_id = :role_id');
        $stmt->execute(['role_id' => $roleId]);
        return array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
    }

    public function syncPermissions(int $roleId, array $permissionIds): void
    {
        Database::transaction(function () use ($roleId, $permissionIds): void {
            $del = $this->pdo->prepare('DELETE FROM role_permissions WHERE role_id = :role_id');
            $del->execute(['role_id' => $roleId]);

            if ($permissionIds !== []) {
                $ins = $this->pdo->prepare('INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (:role_id, :perm_id)');
                foreach (array_unique(array_map('intval', $permissionIds)) as $permId) {
                    if ($permId > 0) {
                        $ins->execute(['role_id' => $roleId, 'perm_id' => $permId]);
                    }
                }
            }
        });
    }

    public function allPermissions(): array
    {
        return $this->pdo->query('SELECT id, module, action, code, description FROM permissions ORDER BY module ASC, id ASC')->fetchAll();
    }
}
