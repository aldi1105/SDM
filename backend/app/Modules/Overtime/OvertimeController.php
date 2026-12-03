<?php
declare(strict_types=1);

namespace App\Modules\Overtime;

use App\Core\AuditLogger;
use App\Core\BaseController;
use App\Core\Exceptions\ConflictException;
use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Core\Validator;

final class OvertimeController extends BaseController
{
    private OvertimeRepository $repo;

    public function __construct()
    {
        $this->repo = new OvertimeRepository();
    }

    public function index(Request $request): never
    {
        $params = $this->listParams($request, ['employee_id', 'department_id', 'status', 'date_from', 'date_to']);
        $restrictEmpId = null;
        if (!$request->hasPermission('employees.view') && !$request->hasPermission('overtime.approve')) {
            $restrictEmpId = (int) ($request->user()['employee_id'] ?? -1);
        }
        $this->paginated($this->repo->list($params, $restrictEmpId));
    }

    public function show(Request $request): never
    {
        $id = (int) $request->param('id');
        $row = $this->repo->findById($id);
        if ($row === null) {
            throw new NotFoundException('Pengajuan lembur tidak ditemukan');
        }
        $this->ok($row);
    }

    public function store(Request $request): never
    {
        $body = $request->body();
        $user = $request->user();
        $empId = !empty($body['employee_id']) && $request->hasPermission('overtime.approve')
            ? (int) $body['employee_id']
            : (int) ($user['employee_id'] ?? 0);

        $data = Validator::validate(array_merge($body, ['employee_id' => $empId]), [
            'employee_id' => 'required|integer|exists:employees,id',
            'overtime_date' => 'required|date',
            'start_time' => 'required|time',
            'end_time' => 'required|time',
            'multiplier' => 'nullable|numeric|min:1|max:4',
            'reason' => 'required|string|min:3',
        ]);

        $hours = $this->computeHours($data['overtime_date'], $data['start_time'], $data['end_time']);
        if ($hours <= 0) {
            throw new ValidationException(['end_time' => ['Jam selesai harus lebih besar dari jam mulai']]);
        }

        $id = $this->repo->insert([
            'employee_id' => $empId,
            'overtime_date' => $data['overtime_date'],
            'start_time' => $data['start_time'],
            'end_time' => $data['end_time'],
            'hours' => $hours,
            'multiplier' => isset($data['multiplier']) ? (float) $data['multiplier'] : 1.50,
            'reason' => trim((string) $data['reason']),
            'status' => 'pending',
        ]);

        $created = $this->repo->findById($id);
        AuditLogger::log($request, 'overtime', 'CREATE', 'OvertimeRequest', $id, "Pengajuan lembur karyawan #{$empId} ({$hours} jam)", null, $created);
        $this->created($created, 'Pengajuan lembur berhasil dikirim');
    }

    public function update(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Pengajuan lembur tidak ditemukan');
        }
        if ($existing['status'] !== 'pending') {
            throw new ConflictException('Hanya pengajuan pending yang dapat diubah');
        }
        if (!$request->hasPermission('overtime.approve')) {
            $empId = (int) ($request->user()['employee_id'] ?? 0);
            if ((int) $existing['employee_id'] !== $empId) {
                throw new ForbiddenException('Anda tidak berhak mengubah pengajuan lembur ini');
            }
        }

        $data = Validator::validate($request->body(), [
            'overtime_date' => 'required|date',
            'start_time' => 'required|time',
            'end_time' => 'required|time',
            'multiplier' => 'nullable|numeric|min:1|max:4',
            'reason' => 'required|string|min:3',
        ]);

        $hours = $this->computeHours($data['overtime_date'], $data['start_time'], $data['end_time']);
        if ($hours <= 0) {
            throw new ValidationException(['end_time' => ['Jam selesai harus lebih besar dari jam mulai']]);
        }

        $this->repo->updateById($id, [
            'overtime_date' => $data['overtime_date'],
            'start_time' => $data['start_time'],
            'end_time' => $data['end_time'],
            'hours' => $hours,
            'multiplier' => isset($data['multiplier']) ? (float) $data['multiplier'] : (float) $existing['multiplier'],
            'reason' => trim((string) $data['reason']),
        ]);

        $updated = $this->repo->findById($id);
        AuditLogger::log($request, 'overtime', 'UPDATE', 'OvertimeRequest', $id, "Memperbarui pengajuan lembur #{$id}", $existing, $updated);
        $this->ok($updated, 'Pengajuan lembur berhasil diperbarui');
    }

    public function approve(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Pengajuan lembur tidak ditemukan');
        }
        if ($existing['status'] !== 'pending') {
            throw new ConflictException('Pengajuan lembur sudah diproses');
        }

        $this->repo->updateById($id, [
            'status' => 'approved',
            'approved_by' => $request->userId(),
            'approved_at' => date('Y-m-d H:i:s'),
            'rejection_reason' => null,
        ]);

        $updated = $this->repo->findById($id);
        AuditLogger::log($request, 'overtime', 'APPROVE', 'OvertimeRequest', $id, "Menyetujui lembur #{$id}", $existing, $updated);
        $this->ok($updated, 'Pengajuan lembur disetujui');
    }

    public function reject(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Pengajuan lembur tidak ditemukan');
        }
        if ($existing['status'] !== 'pending') {
            throw new ConflictException('Pengajuan lembur sudah diproses');
        }

        $reason = trim((string) ($request->body('rejection_reason') ?? 'Ditolak oleh atasan/HR'));
        $this->repo->updateById($id, [
            'status' => 'rejected',
            'approved_by' => $request->userId(),
            'approved_at' => date('Y-m-d H:i:s'),
            'rejection_reason' => mb_substr($reason, 0, 255),
        ]);

        $updated = $this->repo->findById($id);
        AuditLogger::log($request, 'overtime', 'REJECT', 'OvertimeRequest', $id, "Menolak lembur #{$id}", $existing, $updated);
        $this->ok($updated, 'Pengajuan lembur ditolak');
    }

    public function destroy(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Pengajuan lembur tidak ditemukan');
        }
        if (!$request->hasPermission('overtime.approve')) {
            $empId = (int) ($request->user()['employee_id'] ?? 0);
            if ((int) $existing['employee_id'] !== $empId || $existing['status'] !== 'pending') {
                throw new ForbiddenException('Hanya pengajuan pending milik sendiri yang dapat dibatalkan');
            }
        }
        $this->repo->deleteById($id);
        AuditLogger::log($request, 'overtime', 'DELETE', 'OvertimeRequest', $id, "Menghapus pengajuan lembur #{$id}", $existing, null);
        $this->ok(null, 'Pengajuan lembur dihapus');
    }

    private function computeHours(string $date, string $start, string $end): float
    {
        $startTs = strtotime("{$date} {$start}");
        $endTs = strtotime("{$date} {$end}");
        if ($endTs <= $startTs) {
            return 0.0;
        }
        return round(($endTs - $startTs) / 3600, 2);
    }
}
