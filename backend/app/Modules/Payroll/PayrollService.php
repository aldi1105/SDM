<?php
declare(strict_types=1);

namespace App\Modules\Payroll;

use App\Core\AuditLogger;
use App\Core\Database;
use App\Core\Exceptions\ConflictException;
use App\Core\Exceptions\NotFoundException;
use App\Core\Request;
use PDO;

final class PayrollService
{
    private PDO $pdo;
    private PayrollRepository $repo;

    private const PTKP_ANNUAL = [
        'TK/0' => 54000000,
        'TK/1' => 58500000,
        'TK/2' => 63000000,
        'TK/3' => 67500000,
        'K/0'  => 58500000,
        'K/1'  => 63000000,
        'K/2'  => 67500000,
        'K/3'  => 72000000,
    ];

    public function __construct()
    {
        $this->pdo = Database::connection();
        $this->repo = new PayrollRepository();
    }

    public function calculatePeriod(int $periodId, Request $request): array
    {
        $period = $this->repo->findById($periodId);
        if ($period === null) {
            throw new NotFoundException('Periode payroll tidak ditemukan');
        }
        if (in_array($period['status'], ['approved', 'paid'], true)) {
            throw new ConflictException('Periode yang sudah disetujui atau dibayarkan tidak dapat dihitung ulang');
        }

        Database::transaction(function () use ($periodId, $period): void {
            $settings = $this->repo->getSettings();
            $workingDays = max(1, (int) $settings['working_days_per_month']);
            $otDivisor = max(1, (int) $settings['overtime_hourly_divisor']);
            $latePenaltyPerMin = (float) $settings['late_penalty_per_minute'];

            // Clear existing runs for idempotent recalculation
            $del = $this->pdo->prepare('DELETE FROM payroll_runs WHERE period_id = :period_id');
            $del->execute(['period_id' => $periodId]);

            $employees = $this->pdo->query(
                "SELECT * FROM employees WHERE employment_status = 'active' ORDER BY id ASC"
            )->fetchAll();

            $defaultComponents = $this->pdo->query(
                "SELECT * FROM salary_components WHERE is_default = 1 AND is_active = 1 ORDER BY id ASC"
            )->fetchAll();

            $totalGrossAll = 0.0;
            $totalDeductionsAll = 0.0;
            $totalNetAll = 0.0;

            $insertRun = $this->pdo->prepare(
                'INSERT INTO payroll_runs (
                    period_id, employee_id, base_salary, total_allowances, overtime_pay,
                    gross_salary, bpjs_employee, tax_pph21, other_deductions,
                    total_deductions, net_salary, present_days, late_count, absent_days,
                    leave_days, overtime_hours, status
                 ) VALUES (
                    :period_id, :employee_id, :base_salary, :total_allowances, :overtime_pay,
                    :gross_salary, :bpjs_employee, :tax_pph21, :other_deductions,
                    :total_deductions, :net_salary, :present_days, :late_count, :absent_days,
                    :leave_days, :overtime_hours, :status
                 )'
            );

            $insertItem = $this->pdo->prepare(
                'INSERT INTO payroll_items (payroll_run_id, component_id, item_code, item_name, item_type, amount, notes)
                 VALUES (:run_id, :component_id, :item_code, :item_name, :item_type, :amount, :notes)'
            );

            foreach ($employees as $emp) {
                $empId = (int) $emp['id'];
                $baseSalary = round((float) $emp['base_salary'], 2);

                // Merge default components with employee-specific overrides
                $compMap = [];
                foreach ($defaultComponents as $dc) {
                    $compMap[(int) $dc['id']] = [
                        'component_id' => (int) $dc['id'],
                        'code' => $dc['code'],
                        'name' => $dc['name'],
                        'type' => $dc['type'],
                        'calculation_type' => $dc['calculation_type'],
                        'amount' => (float) $dc['default_amount'],
                    ];
                }

                $empCompStmt = $this->pdo->prepare(
                    'SELECT esc.component_id, esc.amount, esc.is_active, sc.code, sc.name, sc.type, sc.calculation_type
                     FROM employee_salary_components esc
                     INNER JOIN salary_components sc ON sc.id = esc.component_id
                     WHERE esc.employee_id = :emp_id AND sc.is_active = 1'
                );
                $empCompStmt->execute(['emp_id' => $empId]);
                foreach ($empCompStmt->fetchAll() as $ec) {
                    $cid = (int) $ec['component_id'];
                    if ((int) $ec['is_active'] === 0) {
                        unset($compMap[$cid]);
                        continue;
                    }
                    $compMap[$cid] = [
                        'component_id' => $cid,
                        'code' => $ec['code'],
                        'name' => $ec['name'],
                        'type' => $ec['type'],
                        'calculation_type' => $ec['calculation_type'],
                        'amount' => (float) $ec['amount'],
                    ];
                }

                $items = [
                    [
                        'component_id' => null,
                        'item_code' => 'BASE',
                        'item_name' => 'Gaji Pokok',
                        'item_type' => 'earning',
                        'amount' => $baseSalary,
                        'notes' => null,
                    ],
                ];

                $totalAllowances = 0.0;
                $otherDeductions = 0.0;

                foreach ($compMap as $comp) {
                    $val = $comp['calculation_type'] === 'percentage_of_base'
                        ? round($baseSalary * ($comp['amount'] / 100), 2)
                        : round($comp['amount'], 2);
                    if ($val <= 0) {
                        continue;
                    }
                    if ($comp['type'] === 'earning') {
                        $totalAllowances += $val;
                    } else {
                        $otherDeductions += $val;
                    }
                    $items[] = [
                        'component_id' => $comp['component_id'],
                        'item_code' => $comp['code'],
                        'item_name' => $comp['name'],
                        'item_type' => $comp['type'],
                        'amount' => $val,
                        'notes' => $comp['calculation_type'] === 'percentage_of_base' ? "{$comp['amount']}% dari gaji pokok" : null,
                    ];
                }

                // Attendance summary in period
                $attStmt = $this->pdo->prepare(
                    "SELECT
                        SUM(CASE WHEN status IN ('present','late','remote') THEN 1 ELSE 0 END) AS present_days,
                        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late_count,
                        COALESCE(SUM(late_minutes), 0) AS total_late_minutes,
                        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) AS absent_days
                     FROM attendance_records
                     WHERE employee_id = :emp_id AND attendance_date BETWEEN :start_dt AND :end_dt"
                );
                $attStmt->execute([
                    'emp_id' => $empId,
                    'start_dt' => $period['start_date'],
                    'end_dt' => $period['end_date'],
                ]);
                $att = $attStmt->fetch() ?: [];
                $presentDays = (int) ($att['present_days'] ?? 0);
                $lateCount = (int) ($att['late_count'] ?? 0);
                $totalLateMinutes = (int) ($att['total_late_minutes'] ?? 0);
                $absentDays = (int) ($att['absent_days'] ?? 0);

                // Approved leaves in period
                $leaveStmt = $this->pdo->prepare(
                    "SELECT COALESCE(SUM(lr.total_days), 0) AS total_leave,
                            COALESCE(SUM(CASE WHEN lt.is_paid = 0 THEN lr.total_days ELSE 0 END), 0) AS unpaid_leave
                     FROM leave_requests lr
                     INNER JOIN leave_types lt ON lt.id = lr.leave_type_id
                     WHERE lr.employee_id = :emp_id
                       AND lr.status = 'approved'
                       AND lr.start_date <= :end_dt
                       AND lr.end_date >= :start_dt"
                );
                $leaveStmt->execute([
                    'emp_id' => $empId,
                    'start_dt' => $period['start_date'],
                    'end_dt' => $period['end_date'],
                ]);
                $lv = $leaveStmt->fetch() ?: [];
                $leaveDays = (float) ($lv['total_leave'] ?? 0);
                $unpaidLeaveDays = (float) ($lv['unpaid_leave'] ?? 0);

                // Unpaid / absent deduction
                $unpaidTotalDays = $absentDays + $unpaidLeaveDays;
                if ($unpaidTotalDays > 0) {
                    $absentDed = round(($baseSalary / $workingDays) * $unpaidTotalDays, 2);
                    $otherDeductions += $absentDed;
                    $items[] = [
                        'component_id' => null,
                        'item_code' => 'DED-ABS',
                        'item_name' => "Potongan Alpa / Unpaid Leave ({$unpaidTotalDays} hari)",
                        'item_type' => 'deduction',
                        'amount' => $absentDed,
                        'notes' => "Basis {$workingDays} hari kerja/bulan",
                    ];
                }

                // Late penalty deduction (if configured > 0)
                if ($latePenaltyPerMin > 0 && $totalLateMinutes > 0) {
                    $lateDed = round($totalLateMinutes * $latePenaltyPerMin, 2);
                    $otherDeductions += $lateDed;
                    $items[] = [
                        'component_id' => null,
                        'item_code' => 'DED-LATE',
                        'item_name' => "Denda Keterlambatan ({$totalLateMinutes} menit)",
                        'item_type' => 'deduction',
                        'amount' => $lateDed,
                        'notes' => null,
                    ];
                }

                // Approved overtime in period
                $otStmt = $this->pdo->prepare(
                    "SELECT COALESCE(SUM(hours), 0) AS total_hours,
                            COALESCE(SUM(hours * multiplier), 0) AS weighted_hours
                     FROM overtime_requests
                     WHERE employee_id = :emp_id
                       AND status = 'approved'
                       AND overtime_date BETWEEN :start_dt AND :end_dt"
                );
                $otStmt->execute([
                    'emp_id' => $empId,
                    'start_dt' => $period['start_date'],
                    'end_dt' => $period['end_date'],
                ]);
                $ot = $otStmt->fetch() ?: [];
                $overtimeHours = round((float) ($ot['total_hours'] ?? 0), 2);
                $weightedHours = (float) ($ot['weighted_hours'] ?? 0);
                $overtimePay = $weightedHours > 0 ? round(($baseSalary / $otDivisor) * $weightedHours, 2) : 0.0;

                if ($overtimePay > 0) {
                    $items[] = [
                        'component_id' => null,
                        'item_code' => 'OVERTIME',
                        'item_name' => "Upah Lembur ({$overtimeHours} jam)",
                        'item_type' => 'earning',
                        'amount' => $overtimePay,
                        'notes' => "Tarif 1/{$otDivisor} gaji pokok x pengali lembur",
                    ];
                }

                $grossSalary = round($baseSalary + $totalAllowances + $overtimePay, 2);

                // BPJS Employee contribution (configurable via payroll_settings)
                $bpjsKes = ((int) $settings['bpjs_kes_enabled'] === 1)
                    ? round(min($baseSalary, (float) $settings['bpjs_kes_cap']) * ((float) $settings['bpjs_kes_rate'] / 100), 2)
                    : 0.0;
                $bpjsTk = ((int) $settings['bpjs_tk_enabled'] === 1)
                    ? round(min($baseSalary, (float) $settings['bpjs_tk_cap']) * ((float) $settings['bpjs_tk_rate'] / 100), 2)
                    : 0.0;
                $bpjsEmployee = round($bpjsKes + $bpjsTk, 2);
                if ($bpjsEmployee > 0) {
                    $items[] = [
                        'component_id' => null,
                        'item_code' => 'BPJS-EMP',
                        'item_name' => 'Iuran BPJS Kesehatan & Ketenagakerjaan',
                        'item_type' => 'deduction',
                        'amount' => $bpjsEmployee,
                        'notes' => "{$settings['bpjs_kes_rate']}% Kes + {$settings['bpjs_tk_rate']}% TK",
                    ];
                }

                // Estimated PPh21 (configurable via payroll_settings)
                $taxPph21 = ((int) $settings['pph21_enabled'] === 1)
                    ? $this->estimateMonthlyPph21($grossSalary, (string) ($emp['ptkp_status'] ?? 'TK/0'))
                    : 0.0;
                if ($taxPph21 > 0) {
                    $items[] = [
                        'component_id' => null,
                        'item_code' => 'PPH21',
                        'item_name' => "Potongan Pajak PPh21 ({$emp['ptkp_status']})",
                        'item_type' => 'deduction',
                        'amount' => $taxPph21,
                        'notes' => 'Estimasi PPh21 bulanan berdasarkan PTKP',
                    ];
                }

                $totalDeductions = round($bpjsEmployee + $taxPph21 + $otherDeductions, 2);
                $netSalary = max(0.0, round($grossSalary - $totalDeductions, 2));

                $insertRun->execute([
                    'period_id' => $periodId,
                    'employee_id' => $empId,
                    'base_salary' => $baseSalary,
                    'total_allowances' => $totalAllowances,
                    'overtime_pay' => $overtimePay,
                    'gross_salary' => $grossSalary,
                    'bpjs_employee' => $bpjsEmployee,
                    'tax_pph21' => $taxPph21,
                    'other_deductions' => $otherDeductions,
                    'total_deductions' => $totalDeductions,
                    'net_salary' => $netSalary,
                    'present_days' => $presentDays,
                    'late_count' => $lateCount,
                    'absent_days' => $absentDays,
                    'leave_days' => $leaveDays,
                    'overtime_hours' => $overtimeHours,
                    'status' => 'draft',
                ]);
                $runId = (int) $this->pdo->lastInsertId();

                foreach ($items as $it) {
                    $insertItem->execute([
                        'run_id' => $runId,
                        'component_id' => $it['component_id'],
                        'item_code' => $it['item_code'],
                        'item_name' => $it['item_name'],
                        'item_type' => $it['item_type'],
                        'amount' => $it['amount'],
                        'notes' => $it['notes'],
                    ]);
                }

                $totalGrossAll += $grossSalary;
                $totalDeductionsAll += $totalDeductions;
                $totalNetAll += $netSalary;
            }

            $this->repo->updateById($periodId, [
                'status' => 'calculated',
                'total_employees' => count($employees),
                'total_gross' => round($totalGrossAll, 2),
                'total_deductions' => round($totalDeductionsAll, 2),
                'total_net' => round($totalNetAll, 2),
            ]);
        });

        $updated = $this->repo->findById($periodId);
        AuditLogger::log($request, 'payroll', 'PAYROLL_GENERATE', 'PayrollPeriod', $periodId, "Menjalankan kalkulasi payroll {$updated['name']}", $period, $updated);
        return $updated;
    }

    public function approvePeriod(int $periodId, Request $request): array
    {
        $period = $this->repo->findById($periodId);
        if ($period === null) {
            throw new NotFoundException('Periode payroll tidak ditemukan');
        }
        if ($period['status'] !== 'calculated') {
            throw new ConflictException('Hanya periode berstatus calculated yang dapat disetujui');
        }

        Database::transaction(function () use ($periodId, $request): void {
            $this->repo->updateById($periodId, [
                'status' => 'approved',
                'approved_by' => $request->userId(),
                'approved_at' => date('Y-m-d H:i:s'),
            ]);
            $stmt = $this->pdo->prepare("UPDATE payroll_runs SET status = 'approved' WHERE period_id = :period_id");
            $stmt->execute(['period_id' => $periodId]);
        });

        $updated = $this->repo->findById($periodId);
        AuditLogger::log($request, 'payroll', 'PAYROLL_APPROVE', 'PayrollPeriod', $periodId, "Menyetujui payroll {$updated['name']}", $period, $updated);
        return $updated;
    }

    public function payPeriod(int $periodId, Request $request): array
    {
        $period = $this->repo->findById($periodId);
        if ($period === null) {
            throw new NotFoundException('Periode payroll tidak ditemukan');
        }
        if ($period['status'] !== 'approved') {
            throw new ConflictException('Hanya periode berstatus approved yang dapat ditandai dibayarkan');
        }

        Database::transaction(function () use ($periodId): void {
            $this->repo->updateById($periodId, [
                'status' => 'paid',
                'paid_at' => date('Y-m-d H:i:s'),
            ]);
            $stmt = $this->pdo->prepare("UPDATE payroll_runs SET status = 'paid' WHERE period_id = :period_id");
            $stmt->execute(['period_id' => $periodId]);
        });

        $updated = $this->repo->findById($periodId);
        AuditLogger::log($request, 'payroll', 'PAYROLL_PAY', 'PayrollPeriod', $periodId, "Menandai pembayaran payroll {$updated['name']} selesai", $period, $updated);
        return $updated;
    }

    private function estimateMonthlyPph21(float $monthlyGross, string $ptkpStatus): float
    {
        $annualGross = $monthlyGross * 12;
        $biayaJabatan = min(6000000, $annualGross * 0.05);
        $ptkp = self::PTKP_ANNUAL[$ptkpStatus] ?? 54000000;
        $pkp = max(0, floor(($annualGross - $biayaJabatan - $ptkp) / 1000) * 1000);

        if ($pkp <= 0) {
            return 0.0;
        }

        $taxAnnual = 0.0;
        $remaining = $pkp;

        $tier1 = min($remaining, 60000000);
        $taxAnnual += $tier1 * 0.05;
        $remaining -= $tier1;

        if ($remaining > 0) {
            $tier2 = min($remaining, 190000000);
            $taxAnnual += $tier2 * 0.15;
            $remaining -= $tier2;
        }
        if ($remaining > 0) {
            $tier3 = min($remaining, 250000000);
            $taxAnnual += $tier3 * 0.25;
            $remaining -= $tier3;
        }
        if ($remaining > 0) {
            $taxAnnual += $remaining * 0.30;
        }

        return round($taxAnnual / 12, 0);
    }
}
