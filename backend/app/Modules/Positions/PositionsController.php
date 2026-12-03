<?php
declare(strict_types=1);

namespace App\Modules\Positions;

use App\Core\AuditLogger;
use App\Core\BaseController;
use App\Core\Exceptions\NotFoundException;
use App\Core\Request;
use App\Core\Validator;

final class PositionsController extends BaseController
{
    private PositionsRepository $repo;

    public function __construct()
    {
        $this->repo = new PositionsRepository();
    }

    public function index(Request $request): never
    {
        $params = $this->listParams($request, ['department_id', 'is_active', 'level']);
        $this->paginated($this->repo->list($params));
    }

    public function show(Request $request): never
    {
        $id = (int) $request->param('id');
        $row = $this->repo->findById($id);
        if ($row === null) {
            throw new NotFoundException('Jabatan tidak ditemukan');
        }
        $this->ok($row);
    }

    public function store(Request $request): never
    {
        $data = Validator::validate($request->body(), [
            'department_id' => 'nullable|integer|exists:departments,id',
            'code' => 'required|string|min:2|max:30|unique:positions,code',
            'title' => 'required|string|min:2|max:120',
            'level' => 'required|string|max:40',
            'min_salary' => 'required|numeric|min:0',
            'max_salary' => 'required|numeric|min:0',
            'is_active' => 'nullable|boolean',
        ]);

        $id = $this->repo->insert([
            'department_id' => !empty($data['department_id']) ? (int) $data['department_id'] : null,
            'code' => strtoupper(trim((string) $data['code'])),
            'title' => trim((string) $data['title']),
            'level' => trim((string) $data['level']),
            'min_salary' => (float) $data['min_salary'],
            'max_salary' => (float) $data['max_salary'],
            'is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : 1,
        ]);

        $created = $this->repo->findById($id);
        AuditLogger::log($request, 'positions', 'CREATE', 'Position', $id, "Menambah jabatan {$created['title']}", null, $created);
        $this->created($created, 'Jabatan berhasil dibuat');
    }

    public function update(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Jabatan tidak ditemukan');
        }

        $data = Validator::validate($request->body(), [
            'department_id' => 'nullable|integer|exists:departments,id',
            'code' => "required|string|min:2|max:30|unique:positions,code,{$id}",
            'title' => 'required|string|min:2|max:120',
            'level' => 'required|string|max:40',
            'min_salary' => 'required|numeric|min:0',
            'max_salary' => 'required|numeric|min:0',
            'is_active' => 'nullable|boolean',
        ]);

        $this->repo->updateById($id, [
            'department_id' => !empty($data['department_id']) ? (int) $data['department_id'] : null,
            'code' => strtoupper(trim((string) $data['code'])),
            'title' => trim((string) $data['title']),
            'level' => trim((string) $data['level']),
            'min_salary' => (float) $data['min_salary'],
            'max_salary' => (float) $data['max_salary'],
            'is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : (int) $existing['is_active'],
        ]);

        $updated = $this->repo->findById($id);
        AuditLogger::log($request, 'positions', 'UPDATE', 'Position', $id, "Memperbarui jabatan {$updated['title']}", $existing, $updated);
        $this->ok($updated, 'Jabatan berhasil diperbarui');
    }

    public function destroy(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Jabatan tidak ditemukan');
        }

        $this->repo->deleteById($id);
        AuditLogger::log($request, 'positions', 'DELETE', 'Position', $id, "Menghapus jabatan {$existing['title']}", $existing, null);
        $this->ok(null, 'Jabatan berhasil dihapus');
    }
}
