<?php
declare(strict_types=1);

namespace App\Modules\Employees;

use App\Core\AuditLogger;
use App\Core\BaseController;
use App\Core\CryptoService;
use App\Core\Database;
use App\Core\Exceptions\NotFoundException;
use App\Core\Request;
use App\Core\Validator;

final class EmployeesController extends BaseController
{
    private EmployeesRepository $repo;
    private CryptoService $crypto;

    public function __construct()
    {
        $this->repo = new EmployeesRepository();
        $this->crypto = new CryptoService();
    }

    public function index(Request $request): never
    {
        $params = $this->listParams($request, ['department_id', 'position_id', 'employment_status', 'employment_type']);
        $this->paginated($this->repo->list($params));
    }

    public function show(Request $request): never
    {
        $id = (int) $request->param('id');
        $canDecrypt = $request->hasPermission('employees.update') || $request->hasPermission('payroll.calculate');
        $emp = $this->repo->findDetail($id, $canDecrypt);
        if ($emp === null) {
            throw new NotFoundException('Karyawan tidak ditemukan');
        }
        $this->ok($emp);
    }

    public function store(Request $request): never
    {
        $data = Validator::validate($request->body(), [
            'user_id' => 'nullable|integer|exists:users,id|unique:employees,user_id',
            'employee_code' => 'required|string|min:3|max:30|unique:employees,employee_code',
            'full_name' => 'required|string|min:2|max:150',
            'email' => 'required|email|unique:employees,email',
            'phone' => 'nullable|string|max:30',
            'national_id' => 'nullable|string|max:30',
            'npwp' => 'nullable|string|max:30',
            'bank_name' => 'nullable|string|max:80',
            'bank_account' => 'nullable|string|max:50',
            'department_id' => 'required|integer|exists:departments,id',
            'position_id' => 'required|integer|exists:positions,id',
            'shift_id' => 'required|integer|exists:shifts,id',
            'manager_id' => 'nullable|integer|exists:employees,id',
            'employment_type' => 'required|in:permanent,contract,probation,intern',
            'employment_status' => 'required|in:active,on_leave,resigned,terminated',
            'ptkp_status' => 'required|in:TK/0,TK/1,TK/2,TK/3,K/0,K/1,K/2,K/3',
            'join_date' => 'required|date',
            'resign_date' => 'nullable|date',
            'base_salary' => 'required|numeric|min:0',
            'address' => 'nullable|string',
        ]);

        $id = Database::transaction(function () use ($data): int {
            $empId = $this->repo->insert([
                'user_id' => !empty($data['user_id']) ? (int) $data['user_id'] : null,
                'employee_code' => strtoupper(trim((string) $data['employee_code'])),
                'full_name' => trim((string) $data['full_name']),
                'email' => strtolower(trim((string) $data['email'])),
                'phone' => $data['phone'] ?? null,
                'national_id_enc' => $this->crypto->encrypt($data['national_id'] ?? null),
                'npwp_enc' => $this->crypto->encrypt($data['npwp'] ?? null),
                'bank_name' => $data['bank_name'] ?? null,
                'bank_account_enc' => $this->crypto->encrypt($data['bank_account'] ?? null),
                'department_id' => (int) $data['department_id'],
                'position_id' => (int) $data['position_id'],
                'shift_id' => (int) $data['shift_id'],
                'manager_id' => !empty($data['manager_id']) ? (int) $data['manager_id'] : null,
                'employment_type' => $data['employment_type'],
                'employment_status' => $data['employment_status'],
                'ptkp_status' => $data['ptkp_status'],
                'join_date' => $data['join_date'],
                'resign_date' => !empty($data['resign_date']) ? $data['resign_date'] : null,
                'base_salary' => (float) $data['base_salary'],
                'address' => $data['address'] ?? null,
            ]);

            $this->repo->initializeLeaveBalances($empId, (int) date('Y'));
            return $empId;
        });

        $created = $this->repo->findDetail($id, false);
        AuditLogger::log($request, 'employees', 'CREATE', 'Employee', $id, "Menambahkan karyawan {$created['full_name']} ({$created['employee_code']})", null, $created);
        $this->created($created, 'Karyawan berhasil ditambahkan');
    }

    public function update(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findDetail($id, false);
        if ($existing === null) {
            throw new NotFoundException('Karyawan tidak ditemukan');
        }

        $data = Validator::validate($request->body(), [
            'user_id' => "nullable|integer|exists:users,id|unique:employees,user_id,{$id}",
            'employee_code' => "required|string|min:3|max:30|unique:employees,employee_code,{$id}",
            'full_name' => 'required|string|min:2|max:150',
            'email' => "required|email|unique:employees,email,{$id}",
            'phone' => 'nullable|string|max:30',
            'national_id' => 'nullable|string|max:30',
            'npwp' => 'nullable|string|max:30',
            'bank_name' => 'nullable|string|max:80',
            'bank_account' => 'nullable|string|max:50',
            'department_id' => 'required|integer|exists:departments,id',
            'position_id' => 'required|integer|exists:positions,id',
            'shift_id' => 'required|integer|exists:shifts,id',
            'manager_id' => 'nullable|integer|exists:employees,id',
            'employment_type' => 'required|in:permanent,contract,probation,intern',
            'employment_status' => 'required|in:active,on_leave,resigned,terminated',
            'ptkp_status' => 'required|in:TK/0,TK/1,TK/2,TK/3,K/0,K/1,K/2,K/3',
            'join_date' => 'required|date',
            'resign_date' => 'nullable|date',
            'base_salary' => 'required|numeric|min:0',
            'address' => 'nullable|string',
        ]);

        $payload = [
            'user_id' => !empty($data['user_id']) ? (int) $data['user_id'] : null,
            'employee_code' => strtoupper(trim((string) $data['employee_code'])),
            'full_name' => trim((string) $data['full_name']),
            'email' => strtolower(trim((string) $data['email'])),
            'phone' => $data['phone'] ?? null,
            'bank_name' => $data['bank_name'] ?? null,
            'department_id' => (int) $data['department_id'],
            'position_id' => (int) $data['position_id'],
            'shift_id' => (int) $data['shift_id'],
            'manager_id' => !empty($data['manager_id']) && (int) $data['manager_id'] !== $id ? (int) $data['manager_id'] : null,
            'employment_type' => $data['employment_type'],
            'employment_status' => $data['employment_status'],
            'ptkp_status' => $data['ptkp_status'],
            'join_date' => $data['join_date'],
            'resign_date' => !empty($data['resign_date']) ? $data['resign_date'] : null,
            'base_salary' => (float) $data['base_salary'],
            'address' => $data['address'] ?? null,
        ];

        if (array_key_exists('national_id', $data) && $data['national_id'] !== null && $data['national_id'] !== '') {
            $payload['national_id_enc'] = $this->crypto->encrypt((string) $data['national_id']);
        }
        if (array_key_exists('npwp', $data) && $data['npwp'] !== null && $data['npwp'] !== '') {
            $payload['npwp_enc'] = $this->crypto->encrypt((string) $data['npwp']);
        }
        if (array_key_exists('bank_account', $data) && $data['bank_account'] !== null && $data['bank_account'] !== '') {
            $payload['bank_account_enc'] = $this->crypto->encrypt((string) $data['bank_account']);
        }

        $this->repo->updateById($id, $payload);
        $updated = $this->repo->findDetail($id, false);
        AuditLogger::log($request, 'employees', 'UPDATE', 'Employee', $id, "Memperbarui karyawan {$updated['full_name']}", $existing, $updated);
        $this->ok($updated, 'Data karyawan berhasil diperbarui');
    }

    public function destroy(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findDetail($id, false);
        if ($existing === null) {
            throw new NotFoundException('Karyawan tidak ditemukan');
        }

        $this->repo->deleteById($id);
        AuditLogger::log($request, 'employees', 'DELETE', 'Employee', $id, "Menghapus karyawan {$existing['full_name']}", $existing, null);
        $this->ok(null, 'Data karyawan berhasil dihapus');
    }

    public function getSalaryComponents(Request $request): never
    {
        $id = (int) $request->param('id');
        if ($this->repo->findById($id) === null) {
            throw new NotFoundException('Karyawan tidak ditemukan');
        }
        $this->ok($this->repo->getSalaryComponents($id));
    }

    public function syncSalaryComponents(Request $request): never
    {
        $id = (int) $request->param('id');
        if ($this->repo->findById($id) === null) {
            throw new NotFoundException('Karyawan tidak ditemukan');
        }
        $data = Validator::validate($request->body(), [
            'components' => 'required|array',
        ]);

        $old = $this->repo->getSalaryComponents($id);
        $this->repo->syncSalaryComponents($id, $data['components']);
        $new = $this->repo->getSalaryComponents($id);

        AuditLogger::log($request, 'employees', 'UPDATE_SALARY_COMPONENTS', 'Employee', $id, "Mengatur komponen gaji karyawan #{$id}", $old, $new);
        $this->ok($new, 'Komponen gaji karyawan berhasil diperbarui');
    }
}
