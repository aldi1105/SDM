<?php
declare(strict_types=1);

namespace App\Modules\Payroll;

use App\Core\BaseRepository;

final class PayrollRepository extends BaseRepository
{
    protected string $table = 'payroll_periods';

    public function listPeriods(array $params): array
    {
        $res = $this->paginate($params, [
            'select' => 'pp.*, c.name AS creator_name, a.name AS approver_name',
            'from' => 'payroll_periods pp
                       LEFT JOIN users c ON c.id = pp.created_by
                       LEFT JOIN users a ON a.id = pp.approved_by',
            'searchable' => ['pp.period_code', 'pp.name', 'pp.notes'],
            'filterable' => ['status' => 'pp.status'],
            'sortable' => [
                'id' => 'pp.id',
                'period_code' => 'pp.period_code',
                'start_date' => 'pp.start_date',
                'pay_date' => 'pp.pay_date',
                'total_net' => 'pp.total_net',
                'status' => 'pp.status',
            ],
            'default_sort' => 'pp.start_date DESC, pp.id DESC',
        ]);

        foreach ($res['items'] as &$row) {
            $row['total_gross'] = (float) $row['total_gross'];
            $row['total_deductions'] = (float) $row['total_deductions'];
            $row['total_net'] = (float) $row['total_net'];
        }
        return $res;
    }

    public function listRuns(array $params, ?int $restrictEmployeeId = null): array
    {
        $where = [];
        $bindings = [];
        if ($restrictEmployeeId !== null) {
            $where[] = 'pr.employee_id = :_own_emp_id';
            $bindings[':_own_emp_id'] = $restrictEmployeeId;
        }

        $res = $this->paginate($params, [
            'select' => 'pr.*, pp.period_code, pp.name AS period_name, pp.pay_date, pp.status AS period_status,
                         e.employee_code, e.full_name, e.ptkp_status, e.bank_name,
                         d.name AS department_name, p.title AS position_title',
            'from' => 'payroll_runs pr
                       INNER JOIN payroll_periods pp ON pp.id = pr.period_id
                       INNER JOIN employees e ON e.id = pr.employee_id
                       INNER JOIN departments d ON d.id = e.department_id
                       INNER JOIN positions p ON p.id = e.position_id',
            'searchable' => ['e.full_name', 'e.employee_code', 'pp.period_code', 'pp.name', 'd.name'],
            'filterable' => [
                'period_id' => 'pr.period_id',
                'employee_id' => 'pr.employee_id',
                'department_id' => 'e.department_id',
                'status' => 'pr.status',
            ],
            'sortable' => [
                'id' => 'pr.id',
                'period_code' => 'pp.period_code',
                'full_name' => 'e.full_name',
                'gross_salary' => 'pr.gross_salary',
                'total_deductions' => 'pr.total_deductions',
                'net_salary' => 'pr.net_salary',
            ],
            'default_sort' => 'pp.start_date DESC, e.employee_code ASC',
            'where' => $where,
            'bindings' => $bindings,
        ]);

        foreach ($res['items'] as &$row) {
            foreach (['base_salary', 'total_allowances', 'overtime_pay', 'gross_salary', 'bpjs_employee', 'tax_pph21', 'other_deductions', 'total_deductions', 'net_salary', 'leave_days', 'overtime_hours'] as $numCol) {
                $row[$numCol] = (float) $row[$numCol];
            }
        }
        return $res;
    }

    public function findRunDetail(int $runId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT pr.*, pp.period_code, pp.name AS period_name, pp.start_date, pp.end_date, pp.pay_date,
                    e.employee_code, e.full_name, e.email, e.ptkp_status, e.bank_name,
                    d.name AS department_name, p.title AS position_title
             FROM payroll_runs pr
             INNER JOIN payroll_periods pp ON pp.id = pr.period_id
             INNER JOIN employees e ON e.id = pr.employee_id
             INNER JOIN departments d ON d.id = e.department_id
             INNER JOIN positions p ON p.id = e.position_id
             WHERE pr.id = :id LIMIT 1'
        );
        $stmt->execute(['id' => $runId]);
        $row = $stmt->fetch();
        if ($row === false) {
            return null;
        }

        foreach (['base_salary', 'total_allowances', 'overtime_pay', 'gross_salary', 'bpjs_employee', 'tax_pph21', 'other_deductions', 'total_deductions', 'net_salary', 'leave_days', 'overtime_hours'] as $numCol) {
            $row[$numCol] = (float) $row[$numCol];
        }

        $itemsStmt = $this->pdo->prepare('SELECT * FROM payroll_items WHERE payroll_run_id = :run_id ORDER BY item_type ASC, id ASC');
        $itemsStmt->execute(['run_id' => $runId]);
        $items = $itemsStmt->fetchAll();
        foreach ($items as &$it) {
            $it['amount'] = (float) $it['amount'];
        }
        $row['items'] = $items;

        return $row;
    }

    public function getSettings(): array
    {
        $row = $this->pdo->query('SELECT * FROM payroll_settings WHERE id = 1 LIMIT 1')->fetch();
        if ($row === false) {
            $this->pdo->exec('INSERT IGNORE INTO payroll_settings (id) VALUES (1)');
            $row = $this->pdo->query('SELECT * FROM payroll_settings WHERE id = 1 LIMIT 1')->fetch();
        }
        return [
            'id' => (int) $row['id'],
            'working_days_per_month' => (int) $row['working_days_per_month'],
            'overtime_hourly_divisor' => (int) $row['overtime_hourly_divisor'],
            'late_penalty_per_minute' => (float) $row['late_penalty_per_minute'],
            'bpjs_kes_enabled' => (int) $row['bpjs_kes_enabled'],
            'bpjs_kes_rate' => (float) $row['bpjs_kes_rate'],
            'bpjs_kes_cap' => (float) $row['bpjs_kes_cap'],
            'bpjs_tk_enabled' => (int) $row['bpjs_tk_enabled'],
            'bpjs_tk_rate' => (float) $row['bpjs_tk_rate'],
            'bpjs_tk_cap' => (float) $row['bpjs_tk_cap'],
            'pph21_enabled' => (int) $row['pph21_enabled'],
            'updated_at' => $row['updated_at'],
        ];
    }

    public function updateSettings(array $data, ?int $userId): array
    {
        $stmt = $this->pdo->prepare(
            'UPDATE payroll_settings SET
                working_days_per_month = :working_days_per_month,
                overtime_hourly_divisor = :overtime_hourly_divisor,
                late_penalty_per_minute = :late_penalty_per_minute,
                bpjs_kes_enabled = :bpjs_kes_enabled,
                bpjs_kes_rate = :bpjs_kes_rate,
                bpjs_kes_cap = :bpjs_kes_cap,
                bpjs_tk_enabled = :bpjs_tk_enabled,
                bpjs_tk_rate = :bpjs_tk_rate,
                bpjs_tk_cap = :bpjs_tk_cap,
                pph21_enabled = :pph21_enabled,
                updated_by = :updated_by
             WHERE id = 1'
        );
        $stmt->execute([
            'working_days_per_month' => (int) $data['working_days_per_month'],
            'overtime_hourly_divisor' => (int) $data['overtime_hourly_divisor'],
            'late_penalty_per_minute' => (float) $data['late_penalty_per_minute'],
            'bpjs_kes_enabled' => (int) (bool) $data['bpjs_kes_enabled'],
            'bpjs_kes_rate' => (float) $data['bpjs_kes_rate'],
            'bpjs_kes_cap' => (float) $data['bpjs_kes_cap'],
            'bpjs_tk_enabled' => (int) (bool) $data['bpjs_tk_enabled'],
            'bpjs_tk_rate' => (float) $data['bpjs_tk_rate'],
            'bpjs_tk_cap' => (float) $data['bpjs_tk_cap'],
            'pph21_enabled' => (int) (bool) $data['pph21_enabled'],
            'updated_by' => $userId,
        ]);
        return $this->getSettings();
    }
}
