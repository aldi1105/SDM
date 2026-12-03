<?php
declare(strict_types=1);

namespace App\Modules\Leaves;

use App\Core\AuditLogger;
use App\Core\BaseController;
use App\Core\Database;
use App\Core\Exceptions\ConflictException;
use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Core\Validator;

final class LeavesController extends BaseController
{
    private LeavesRepository $repo;

    public function __construct()
    {
        $this->repo = new LeavesRepository();
    }

    public function index(Request $request): never
    {
        $params = $this->listParams($request, ['employee_id', 'leave_type_id', 'status', 'department_id']);
        $restrictEmpId = null;
        if (!$request->hasPermission('employees.view') && !$request->hasPermission('leaves.approve')) {
            $restrictEmpId = (int) ($request->user()['employee_id'] ?? -1);
        }
        $this->paginated($this->repo->list($params, $restrictEmpId));
    }

    public function show(Request $request): never
    {
        $id = (int) $request->param('id');
        $row = $this->repo->findById($id);
        if ($row === null) {
            throw new NotFoundException('Pengajuan cuti tidak ditemukan');
        }
        if (!$request->hasPermission('employees.view') && !$request->hasPermission('leaves.approve')) {
            $empId = (int) ($request->user()['employee_id'] ?? 0);
            if ((int) $row['employee_id'] !== $empId) {
                throw new ForbiddenException('Anda tidak berhak melihat pengajuan cuti karyawan lain');
            }
        }
        $this->ok($row);
    }

    public function store(Request $request): never
    {
        $body = $request->body();
        $user = $request->user();
        $empId = !empty($body['employee_id']) && $request->hasPermission('leaves.approve')
            ? (int) $body['employee_id']
            : (int) ($user['employee_id'] ?? 0);

        if ($empId <= 0) {
            throw new ValidationException(['employee_id' => ['Karyawan pengaju cuti wajib valid']]);
        }

        $data = Validator::validate(array_merge($body, ['employee_id' => $empId]), [
            'employee_id' => 'required|integer|exists:employees,id',
            'leave_type_id' => 'required|integer|exists:leave_types,id',
            'start_date' => 'required|date',
            'end_date' => 'required|date',
            'reason' => 'required|string|min:3',
        ]);

        $startTs = strtotime($data['start_date']);
        $endTs = strtotime($data['end_date']);
        if ($endTs < $startTs) {
            throw new ValidationException(['end_date' => ['Tanggal selesai harus sama atau setelah tanggal mulai']]);
        }

        $totalDays = (float) (($endTs - $startTs) / 86400 + 1);
        $year = (int) date('Y', $startTs);
        $balance = $this->repo->getOrCreateBalance($empId, (int) $data['leave_type_id'], $year);
        $remaining = (float) $balance['quota_days'] - (float) $balance['used_days'];
        if ($totalDays > $remaining) {
            throw new ConflictException("Sisa saldo cuti tidak mencukupi (tersisa {$remaining} hari, diminta {$totalDays} hari)");
        }

        $id = $this->repo->insert([
            'employee_id' => $empId,
            'leave_type_id' => (int) $data['leave_type_id'],
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'total_days' => $totalDays,
            'reason' => trim((string) $data['reason']),
            'status' => 'pending',
        ]);

        $created = $this->repo->findById($id);
        AuditLogger::log($request, 'leaves', 'CREATE', 'LeaveRequest', $id, "Pengajuan cuti karyawan #{$empId} ({$totalDays} hari)", null, $created);
        $this->created($created, 'Pengajuan cuti berhasil dikirim');
    }

    public function update(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Pengajuan cuti tidak ditemukan');
        }
        if ($existing['status'] !== 'pending') {
            throw new ConflictException('Hanya pengajuan berstatus pending yang dapat diubah');
        }
        if (!$request->hasPermission('leaves.approve')) {
            $empId = (int) ($request->user()['employee_id'] ?? 0);
            if ((int) $existing['employee_id'] !== $empId) {
                throw new ForbiddenException('Anda tidak berhak mengubah pengajuan cuti ini');
            }
        }

        $data = Validator::validate($request->body(), [
            'leave_type_id' => 'required|integer|exists:leave_types,id',
            'start_date' => 'required|date',
            'end_date' => 'required|date',
            'reason' => 'required|string|min:3',
        ]);

        $startTs = strtotime($data['start_date']);
        $endTs = strtotime($data['end_date']);
        if ($endTs < $startTs) {
            throw new ValidationException(['end_date' => ['Tanggal selesai harus sama atau setelah tanggal mulai']]);
        }
        $totalDays = (float) (($endTs - $startTs) / 86400 + 1);

        $this->repo->updateById($id, [
            'leave_type_id' => (int) $data['leave_type_id'],
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'total_days' => $totalDays,
            'reason' => trim((string) $data['reason']),
        ]);

        $updated = $this->repo->findById($id);
        AuditLogger::log($request, 'leaves', 'UPDATE', 'LeaveRequest', $id, "Memperbarui pengajuan cuti #{$id}", $existing, $updated);
        $this->ok($updated, 'Pengajuan cuti berhasil diperbarui');
    }

    public function approve(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Pengajuan cuti tidak ditemukan');
        }
        if ($existing['status'] !== 'pending') {
            throw new ConflictException('Pengajuan cuti sudah diproses sebelumnya');
        }

        Database::transaction(function () use ($id, $existing, $request): void {
            $year = (int) date('Y', strtotime((string) $existing['start_date']));
            $balance = $this->repo->getOrCreateBalance((int) $existing['employee_id'], (int) $existing['leave_type_id'], $year);
            $remaining = (float) $balance['quota_days'] - (float) $balance['used_days'];
            if ((float) $existing['total_days'] > $remaining) {
                throw new ConflictException('Saldo cuti karyawan tidak mencukupi saat persetujuan');
            }

            $this->repo->addUsedDays((int) $balance['id'], (float) $existing['total_days']);
            $this->repo->updateById($id, [
                'status' => 'approved',
                'approved_by' => $request->userId(),
                'approved_at' => date('Y-m-d H:i:s'),
                'rejection_reason' => null,
            ]);
        });

        $updated = $this->repo->findById($id);
        AuditLogger::log($request, 'leaves', 'APPROVE', 'LeaveRequest', $id, "Menyetujui pengajuan cuti #{$id}", $existing, $updated);
        $this->ok($updated, 'Pengajuan cuti disetujui');
    }

    public function reject(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Pengajuan cuti tidak ditemukan');
        }
        if ($existing['status'] !== 'pending') {
            throw new ConflictException('Pengajuan cuti sudah diproses sebelumnya');
        }

        $reason = trim((string) ($request->body('rejection_reason') ?? 'Ditolak oleh atasan/HR'));
        $this->repo->updateById($id, [
            'status' => 'rejected',
            'approved_by' => $request->userId(),
            'approved_at' => date('Y-m-d H:i:s'),
            'rejection_reason' => mb_substr($reason, 0, 255),
        ]);

        $updated = $this->repo->findById($id);
        AuditLogger::log($request, 'leaves', 'REJECT', 'LeaveRequest', $id, "Menolak pengajuan cuti #{$id}", $existing, $updated);
        $this->ok($updated, 'Pengajuan cuti ditolak');
    }

    public function destroy(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Pengajuan cuti tidak ditemukan');
        }
        if (!$request->hasPermission('leaves.approve')) {
            $empId = (int) ($request->user()['employee_id'] ?? 0);
            if ((int) $existing['employee_id'] !== $empId || $existing['status'] !== 'pending') {
                throw new ForbiddenException('Hanya pengajuan pending milik sendiri yang dapat dibatalkan');
            }
        }
        $this->repo->deleteById($id);
        AuditLogger::log($request, 'leaves', 'DELETE', 'LeaveRequest', $id, "Menghapus pengajuan cuti #{$id}", $existing, null);
        $this->ok(null, 'Pengajuan cuti dihapus');
    }

    public function balances(Request $request): never
    {
        $year = (int) $request->query('year', date('Y'));
        $empId = $request->query('employee_id') ? (int) $request->query('employee_id') : null;
        if (!$request->hasPermission('employees.view') && !$request->hasPermission('leaves.approve')) {
            $empId = (int) ($request->user()['employee_id'] ?? -1);
        }
        $this->ok($this->repo->getBalances($empId, $year));
    }

    public function leaveTypes(Request $request): never
    {
        $params = $this->listParams($request, ['is_active', 'is_paid']);
        $this->paginated($this->repo->listLeaveTypes($params));
    }

    public function storeLeaveType(Request $request): never
    {
        $data = Validator::validate($request->body(), [
            'code' => 'required|string|min:2|max:30|unique:leave_types,code',
            'name' => 'required|string|min:2|max:100',
            'default_quota_days' => 'required|integer|min:0|max:365',
            'is_paid' => 'nullable|boolean',
            'requires_approval' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
        ]);

        $id = $this->repo->insertLeaveType([
            'code' => strtoupper(trim((string) $data['code'])),
            'name' => trim((string) $data['name']),
            'default_quota_days' => (int) $data['default_quota_days'],
            'is_paid' => isset($data['is_paid']) ? (int) (bool) $data['is_paid'] : 1,
            'requires_approval' => isset($data['requires_approval']) ? (int) (bool) $data['requires_approval'] : 1,
            'is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : 1,
        ]);

        $created = $this->repo->findLeaveType($id);
        AuditLogger::log($request, 'leaves', 'CREATE', 'LeaveType', $id, "Menambah jenis cuti {$created['name']}", null, $created);
        $this->created($created, 'Jenis cuti berhasil dibuat');
    }

    public function updateLeaveType(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findLeaveType($id);
        if ($existing === null) {
            throw new NotFoundException('Jenis cuti tidak ditemukan');
        }
        $data = Validator::validate($request->body(), [
            'code' => "required|string|min:2|max:30|unique:leave_types,code,{$id}",
            'name' => 'required|string|min:2|max:100',
            'default_quota_days' => 'required|integer|min:0|max:365',
            'is_paid' => 'nullable|boolean',
            'requires_approval' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
        ]);

        $this->repo->updateLeaveType($id, [
            'code' => strtoupper(trim((string) $data['code'])),
            'name' => trim((string) $data['name']),
            'default_quota_days' => (int) $data['default_quota_days'],
            'is_paid' => isset($data['is_paid']) ? (int) (bool) $data['is_paid'] : (int) $existing['is_paid'],
            'requires_approval' => isset($data['requires_approval']) ? (int) (bool) $data['requires_approval'] : (int) $existing['requires_approval'],
            'is_active' => isset($data['is_active']) ? (int) (bool) $data['is_active'] : (int) $existing['is_active'],
        ]);

        $updated = $this->repo->findLeaveType($id);
        AuditLogger::log($request, 'leaves', 'UPDATE', 'LeaveType', $id, "Memperbarui jenis cuti {$updated['name']}", $existing, $updated);
        $this->ok($updated, 'Jenis cuti berhasil diperbarui');
    }

    public function destroyLeaveType(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findLeaveType($id);
        if ($existing === null) {
            throw new NotFoundException('Jenis cuti tidak ditemukan');
        }
        $this->repo->deleteLeaveType($id);
        AuditLogger::log($request, 'leaves', 'DELETE', 'LeaveType', $id, "Menghapus jenis cuti {$existing['name']}", $existing, null);
        $this->ok(null, 'Jenis cuti berhasil dihapus');
    }
}
