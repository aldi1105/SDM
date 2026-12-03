<?php
declare(strict_types=1);

namespace App\Modules\Payroll;

use App\Core\AuditLogger;
use App\Core\BaseController;
use App\Core\Exceptions\ConflictException;
use App\Core\Exceptions\ForbiddenException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Exceptions\ValidationException;
use App\Core\Request;
use App\Core\Validator;

final class PayrollController extends BaseController
{
    private PayrollRepository $repo;
    private PayrollService $service;

    public function __construct()
    {
        $this->repo = new PayrollRepository();
        $this->service = new PayrollService();
    }

    public function periods(Request $request): never
    {
        $params = $this->listParams($request, ['status']);
        $this->paginated($this->repo->listPeriods($params));
    }

    public function showPeriod(Request $request): never
    {
        $id = (int) $request->param('id');
        $row = $this->repo->findById($id);
        if ($row === null) {
            throw new NotFoundException('Periode payroll tidak ditemukan');
        }
        $this->ok($row);
    }

    public function storePeriod(Request $request): never
    {
        $data = Validator::validate($request->body(), [
            'period_code' => 'required|string|min:4|max:20|unique:payroll_periods,period_code',
            'name' => 'required|string|min:3|max:100',
            'start_date' => 'required|date',
            'end_date' => 'required|date',
            'pay_date' => 'required|date',
            'notes' => 'nullable|string|max:255',
        ]);

        if (strtotime($data['end_date']) < strtotime($data['start_date'])) {
            throw new ValidationException(['end_date' => ['Tanggal akhir harus setelah tanggal mulai']]);
        }

        $id = $this->repo->insert([
            'period_code' => trim((string) $data['period_code']),
            'name' => trim((string) $data['name']),
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'pay_date' => $data['pay_date'],
            'status' => 'draft',
            'created_by' => $request->userId(),
            'notes' => $data['notes'] ?? null,
        ]);

        $created = $this->repo->findById($id);
        AuditLogger::log($request, 'payroll', 'CREATE', 'PayrollPeriod', $id, "Membuat periode payroll {$created['name']}", null, $created);
        $this->created($created, 'Periode payroll berhasil dibuat');
    }

    public function updatePeriod(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Periode payroll tidak ditemukan');
        }
        if (in_array($existing['status'], ['approved', 'paid'], true)) {
            throw new ConflictException('Periode yang sudah disetujui/dibayarkan tidak dapat diubah');
        }

        $data = Validator::validate($request->body(), [
            'period_code' => "required|string|min:4|max:20|unique:payroll_periods,period_code,{$id}",
            'name' => 'required|string|min:3|max:100',
            'start_date' => 'required|date',
            'end_date' => 'required|date',
            'pay_date' => 'required|date',
            'notes' => 'nullable|string|max:255',
        ]);

        $this->repo->updateById($id, [
            'period_code' => trim((string) $data['period_code']),
            'name' => trim((string) $data['name']),
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'pay_date' => $data['pay_date'],
            'notes' => $data['notes'] ?? null,
        ]);

        $updated = $this->repo->findById($id);
        AuditLogger::log($request, 'payroll', 'UPDATE', 'PayrollPeriod', $id, "Memperbarui periode payroll {$updated['name']}", $existing, $updated);
        $this->ok($updated, 'Periode payroll berhasil diperbarui');
    }

    public function destroyPeriod(Request $request): never
    {
        $id = (int) $request->param('id');
        $existing = $this->repo->findById($id);
        if ($existing === null) {
            throw new NotFoundException('Periode payroll tidak ditemukan');
        }
        if (in_array($existing['status'], ['approved', 'paid'], true)) {
            throw new ConflictException('Periode yang sudah disetujui/dibayarkan tidak dapat dihapus');
        }
        $this->repo->deleteById($id);
        AuditLogger::log($request, 'payroll', 'DELETE', 'PayrollPeriod', $id, "Menghapus periode payroll {$existing['name']}", $existing, null);
        $this->ok(null, 'Periode payroll berhasil dihapus');
    }

    public function calculate(Request $request): never
    {
        $id = (int) $request->param('id');
        $updated = $this->service->calculatePeriod($id, $request);
        $this->ok($updated, 'Kalkulasi payroll selesai');
    }

    public function approve(Request $request): never
    {
        $id = (int) $request->param('id');
        $updated = $this->service->approvePeriod($id, $request);
        $this->ok($updated, 'Periode payroll disetujui');
    }

    public function pay(Request $request): never
    {
        $id = (int) $request->param('id');
        $updated = $this->service->payPeriod($id, $request);
        $this->ok($updated, 'Pembayaran payroll berhasil dicatat');
    }

    public function runs(Request $request): never
    {
        $params = $this->listParams($request, ['period_id', 'employee_id', 'department_id', 'status']);
        $restrictEmpId = null;
        if (!$request->hasPermission('payroll.view')) {
            $restrictEmpId = (int) ($request->user()['employee_id'] ?? -1);
        }
        $this->paginated($this->repo->listRuns($params, $restrictEmpId));
    }

    public function showRun(Request $request): never
    {
        $id = (int) $request->param('id');
        $run = $this->repo->findRunDetail($id);
        if ($run === null) {
            throw new NotFoundException('Slip gaji tidak ditemukan');
        }
        if (!$request->hasPermission('payroll.view')) {
            $empId = (int) ($request->user()['employee_id'] ?? 0);
            if ((int) $run['employee_id'] !== $empId) {
                throw new ForbiddenException('Anda hanya dapat melihat slip gaji milik sendiri');
            }
        }
        $this->ok($run);
    }

    public function getSettings(Request $request): never
    {
        $this->ok($this->repo->getSettings());
    }

    public function updateSettings(Request $request): never
    {
        $data = Validator::validate($request->body(), [
            'working_days_per_month' => 'required|integer|min:1|max:31',
            'overtime_hourly_divisor' => 'required|integer|min:1|max:500',
            'late_penalty_per_minute' => 'required|numeric|min:0',
            'bpjs_kes_enabled' => 'required|boolean',
            'bpjs_kes_rate' => 'required|numeric|min:0|max:50',
            'bpjs_kes_cap' => 'required|numeric|min:0',
            'bpjs_tk_enabled' => 'required|boolean',
            'bpjs_tk_rate' => 'required|numeric|min:0|max:50',
            'bpjs_tk_cap' => 'required|numeric|min:0',
            'pph21_enabled' => 'required|boolean',
        ]);

        $old = $this->repo->getSettings();
        $updated = $this->repo->updateSettings($data, $request->userId());
        AuditLogger::log($request, 'payroll', 'UPDATE_SETTINGS', 'PayrollSettings', 1, 'Memperbarui indikator/aturan perhitungan payroll', $old, $updated);
        $this->ok($updated, 'Indikator penggajian berhasil diperbarui');
    }
}
