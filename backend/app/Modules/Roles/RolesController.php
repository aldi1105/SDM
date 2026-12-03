<?php
declare(strict_types=1);

namespace App\Modules\Roles;

use App\Core\AuditLogger;
use App\Core\BaseController;
use App\Core\Database;
use App\Core\Exceptions\ConflictException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Request;
use App\Core\Validator;

final class RolesController extends BaseController
{
    private RolesRepository $repo;

    public function __construct()
    {
        $this->repo = new RolesRepository();
    }

    public function index(Request $request): never
    {
        $params = $this->listParams($request, ['is_system']);
        $this->paginated($this->repo->list($params));
    }

    public function show(Request $request): never
    {
        $id = (int) $request->param('id');
        $role = $this->repo->findWithPermissions($id);
        if ($role === null) {
            throw new NotFoundException('Role tidak ditemukan');
        }
        $this->ok($role);
    }

    public function store(Request $request): never
    {
        $data = Validator::validate($request->body(), [
            'code' => 'required|string|min:2|max:50|unique:roles,code',
            'name' => 'required|string|min:2|max:100',
            'description' => 'nullable|string|max:255',
            'permission_ids' => 'nullable|array',
        ]);

        $id = Database::transaction(function () use ($data): int {
            $roleId = $this->repo->insert([
                'code' => strtolower(trim((string) $data['code'])),
                'name' => trim((string) $data['name']),
                'description' => $data['description'] ?? null,
                'is_system' => 0,
            ]);
            if (!empty($data['permission_ids'])) {
                $this->repo->syncPermissions($roleId, $data['permission_ids']);
            }
            return $roleId;
        });

        $created = $this->repo->findWithPermissions($id);
        AuditLogger::log($request, 'roles', 'CREATE', 'Role', $id, "Membuat role {$created['name']}", null, $created);
        $this->created($created, 'Role berhasil dibuat');
    }

    public function update(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findWithPermissions($id);
        if ($existing === null) {
            throw new NotFoundException('Role tidak ditemukan');
        }

        $data = Validator::validate($request->body(), [
            'code' => "required|string|min:2|max:50|unique:roles,code,{$id}",
            'name' => 'required|string|min:2|max:100',
            'description' => 'nullable|string|max:255',
            'permission_ids' => 'nullable|array',
        ]);

        Database::transaction(function () use ($id, $existing, $data): void {
            $this->repo->updateById($id, [
                'code' => (int) $existing['is_system'] === 1 ? $existing['code'] : strtolower(trim((string) $data['code'])),
                'name' => trim((string) $data['name']),
                'description' => $data['description'] ?? null,
            ]);
            if (array_key_exists('permission_ids', $data)) {
                $this->repo->syncPermissions($id, (array) $data['permission_ids']);
            }
        });

        $updated = $this->repo->findWithPermissions($id);
        AuditLogger::log($request, 'roles', 'UPDATE', 'Role', $id, "Memperbarui role {$updated['name']}", $existing, $updated);
        $this->ok($updated, 'Role berhasil diperbarui');
    }

    public function destroy(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findWithPermissions($id);
        if ($existing === null) {
            throw new NotFoundException('Role tidak ditemukan');
        }
        if ((int) $existing['is_system'] === 1) {
            throw new ConflictException('Role bawaan sistem tidak dapat dihapus');
        }

        $this->repo->deleteById($id);
        AuditLogger::log($request, 'roles', 'DELETE', 'Role', $id, "Menghapus role {$existing['name']}", $existing, null);
        $this->ok(null, 'Role berhasil dihapus');
    }

    public function permissions(Request $request): never
    {
        $this->ok($this->repo->allPermissions());
    }
}
