<?php
declare(strict_types=1);

namespace App\Modules\SalaryComponents;

use App\Core\AuditLogger;
use App\Core\BaseController;
use App\Core\Exceptions\NotFoundException;
use App\Core\Request;
use App\Core\Validator;

final class SalaryComponentsController extends BaseController
{
    private SalaryComponentsRepository $repo;

    public function __construct()
    {
        $this->repo = new SalaryComponentsRepository();
    }

    public function index(Request $request): never
    {
        $params = $this->listParams($request, ['type', 'calculation_type', 'is_active', 'is_default']);
        $this->paginated($this->repo->list($params));
    }

    public function show(Request $request): never
    {
        $id = (int) $request->param('id');
        $row = $this->repo->findById($id);
        if ($row === null) {
            throw new NotFoundException('Komponen gaji tidak ditemukan');
        }
        $this->ok($row);
    }

    public function store(Request $request): never
    {
        $data = Validator::validate($request->body(), [
            'code' => 'required|string|min:2|max:40|unique:salary_components,code',
            'name' => 'required|string|min:2|max:120',
            'type' => 'required|in:earning,deduction',
            'calculation_type' => 'required|in:fixed,percentage_of_base',
            'default_amount' => 'required|numeric|min:0',
            'is_taxable' => 'nullable|boolean',
            'is_default' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
        ]);

        $id = $this->repo->insert([
            'code' => strtoupper(trim((string) $data['code'])),
            'name' => trim((string) $data['name']),
            'type' => $data['type'],
            'calculation_type' => $data['calculation_type'],
            'default_amount' => (float) $data['default_amount'],
            'is_taxable' => isset($data['is_taxable']) ? (int) (bool) $data['is_taxable'] : 1,
            'is_default' => isset($data['is_default']) ? (int) (bool) $data['is_default'] : 0,
            'is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : 1,
        ]);

        $created = $this->repo->findById($id);
        AuditLogger::log($request, 'salary_components', 'CREATE', 'SalaryComponent', $id, "Menambah komponen gaji {$created['name']}", null, $created);
        $this->created($created, 'Komponen gaji berhasil dibuat');
    }

    public function update(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Komponen gaji tidak ditemukan');
        }

        $data = Validator::validate($request->body(), [
            'code' => "required|string|min:2|max:40|unique:salary_components,code,{$id}",
            'name' => 'required|string|min:2|max:120',
            'type' => 'required|in:earning,deduction',
            'calculation_type' => 'required|in:fixed,percentage_of_base',
            'default_amount' => 'required|numeric|min:0',
            'is_taxable' => 'nullable|boolean',
            'is_default' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
        ]);

        $this->repo->updateById($id, [
            'code' => strtoupper(trim((string) $data['code'])),
            'name' => trim((string) $data['name']),
            'type' => $data['type'],
            'calculation_type' => $data['calculation_type'],
            'default_amount' => (float) $data['default_amount'],
            'is_taxable' => isset($data['is_taxable']) ? (int) (bool) $data['is_taxable'] : (int) $existing['is_taxable'],
            'is_default' => isset($data['is_default']) ? (int) (bool) $data['is_default'] : (int) $existing['is_default'],
            'is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : (int) $existing['is_active'],
        ]);

        $updated = $this->repo->findById($id);
        AuditLogger::log($request, 'salary_components', 'UPDATE', 'SalaryComponent', $id, "Memperbarui komponen gaji {$updated['name']}", $existing, $updated);
        $this->ok($updated, 'Komponen gaji berhasil diperbarui');
    }

    public function destroy(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Komponen gaji tidak ditemukan');
        }

        $this->repo->deleteById($id);
        AuditLogger::log($request, 'salary_components', 'DELETE', 'SalaryComponent', $id, "Menghapus komponen gaji {$existing['name']}", $existing, null);
        $this->ok(null, 'Komponen gaji berhasil dihapus');
    }
}
