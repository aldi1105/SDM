<?php
declare(strict_types=1);

namespace App\Modules\Departments;

use App\Core\AuditLogger;
use App\Core\BaseController;
use App\Core\Exceptions\NotFoundException;
use App\Core\Request;
use App\Core\Validator;

final class DepartmentsController extends BaseController
{
    private DepartmentsRepository $repo;

    public function __construct()
    {
        $this->repo = new DepartmentsRepository();
    }

    public function index(Request $request): never
    {
        $params = $this->listParams($request, ['is_active', 'parent_id']);
        $this->paginated($this->repo->list($params));
    }

    public function show(Request $request): never
    {
        $id = (int) $request->param('id');
        $row = $this->repo->findById($id);
        if ($row === null) {
            throw new NotFoundException('Departemen tidak ditemukan');
        }
        $this->ok($row);
    }

    public function store(Request $request): never
    {
        $data = Validator::validate($request->body(), [
            'code' => 'required|string|min:2|max:30|unique:departments,code',
            'name' => 'required|string|min:2|max:120',
            'parent_id' => 'nullable|integer|exists:departments,id',
            'description' => 'nullable|string|max:255',
            'is_active' => 'nullable|boolean',
        ]);

        $id = $this->repo->insert([
            'code' => strtoupper(trim((string) $data['code'])),
            'name' => trim((string) $data['name']),
            'parent_id' => !empty($data['parent_id']) ? (int) $data['parent_id'] : null,
            'description' => $data['description'] ?? null,
            'is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : 1,
        ]);

        $created = $this->repo->findById($id);
        AuditLogger::log($request, 'departments', 'CREATE', 'Department', $id, "Menambah departemen {$created['name']}", null, $created);
        $this->created($created, 'Departemen berhasil dibuat');
    }

    public function update(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Departemen tidak ditemukan');
        }

        $data = Validator::validate($request->body(), [
            'code' => "required|string|min:2|max:30|unique:departments,code,{$id}",
            'name' => 'required|string|min:2|max:120',
            'parent_id' => 'nullable|integer|exists:departments,id',
            'description' => 'nullable|string|max:255',
            'is_active' => 'nullable|boolean',
        ]);

        $parentId = !empty($data['parent_id']) && (int) $data['parent_id'] !== $id ? (int) $data['parent_id'] : null;

        $this->repo->updateById($id, [
            'code' => strtoupper(trim((string) $data['code'])),
            'name' => trim((string) $data['name']),
            'parent_id' => $parentId,
            'description' => $data['description'] ?? null,
            'is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : (int) $existing['is_active'],
        ]);

        $updated = $this->repo->findById($id);
        AuditLogger::log($request, 'departments', 'UPDATE', 'Department', $id, "Memperbarui departemen {$updated['name']}", $existing, $updated);
        $this->ok($updated, 'Departemen berhasil diperbarui');
    }

    public function destroy(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Departemen tidak ditemukan');
        }

        $this->repo->deleteById($id);
        AuditLogger::log($request, 'departments', 'DELETE', 'Department', $id, "Menghapus departemen {$existing['name']}", $existing, null);
        $this->ok(null, 'Departemen berhasil dihapus');
    }
}
