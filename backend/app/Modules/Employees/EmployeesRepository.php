<?php
declare(strict_types=1);

namespace App\Modules\Employees;

use App\Core\BaseRepository;
use App\Core\CryptoService;
use App\Core\Database;

final class EmployeesRepository extends BaseRepository
{
    protected string $table = 'employees';
    private CryptoService $crypto;

    public function __construct()
    {
        parent::__construct();
        $this->crypto = new CryptoService();
    }

    public function list(array $params): array
    {
        $result = $this->paginate($params, [
            'select' => 'e.id, e.user_id, e.employee_code, e.full_name, e.email, e.phone,
                         e.bank_name, e.bank_account_enc, e.national_id_enc, e.npwp_enc,
                         e.department_id, e.position_id, e.shift_id, e.manager_id,
                         e.employment_type, e.employment_status, e.ptkp_status, e.join_date, e.resign_date, e.base_salary,
                         d.name AS department_name, d.code AS department_code,
                         p.title AS position_title, p.level AS position_level,
                         s.name AS shift_name,
                         m.full_name AS manager_name',
            'from' => 'employees e
                       INNER JOIN departments d ON d.id = e.department_id
                       INNER JOIN positions p ON p.id = e.position_id
                       INNER JOIN shifts s ON s.id = e.shift_id
                       LEFT JOIN employees m ON m.id = e.manager_id',
            'searchable' => ['e.employee_code', 'e.full_name', 'e.email', 'e.phone', 'd.name', 'p.title'],
            'filterable' => [
                'department_id' => 'e.department_id',
                'position_id' => 'e.position_id',
                'employment_status' => 'e.employment_status',
                'employment_type' => 'e.employment_type',
            ],
            'sortable' => [
                'id' => 'e.id',
                'employee_code' => 'e.employee_code',
                'full_name' => 'e.full_name',
                'department_name' => 'd.name',
                'position_title' => 'p.title',
                'base_salary' => 'e.base_salary',
                'join_date' => 'e.join_date',
                'employment_status' => 'e.employment_status',
            ],
            'default_sort' => 'e.id DESC',
        ]);

        foreach ($result['items'] as &$row) {
            $row['national_id_masked'] = $this->crypto->mask($row['national_id_enc']);
            $row['npwp_masked'] = $this->crypto->mask($row['npwp_enc']);
            $row['bank_account_masked'] = $this->crypto->mask($row['bank_account_enc']);
            $row['base_salary'] = (float) $row['base_salary'];
            unset($row['national_id_enc'], $row['npwp_enc'], $row['bank_account_enc']);
        }

        return $result;
    }

    public function findDetail(int $id, bool $includePlainSensitive = false): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT e.*,
                    d.name AS department_name, d.code AS department_code,
                    p.title AS position_title, p.level AS position_level,
                    s.name AS shift_name,
                    m.full_name AS manager_name,
                    u.username AS user_username
             FROM employees e
             INNER JOIN departments d ON d.id = e.department_id
             INNER JOIN positions p ON p.id = e.position_id
             INNER JOIN shifts s ON s.id = e.shift_id
             LEFT JOIN employees m ON m.id = e.manager_id
             LEFT JOIN users u ON u.id = e.user_id
             WHERE e.id = :id LIMIT 1'
        );
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        if ($row === false) {
            return null;
        }

        $row['base_salary'] = (float) $row['base_salary'];
        $row['national_id_masked'] = $this->crypto->mask($row['national_id_enc']);
        $row['npwp_masked'] = $this->crypto->mask($row['npwp_enc']);
        $row['bank_account_masked'] = $this->crypto->mask($row['bank_account_enc']);

        if ($includePlainSensitive) {
            $row['national_id'] = $this->crypto->decrypt($row['national_id_enc']);
            $row['npwp'] = $this->crypto->decrypt($row['npwp_enc']);
            $row['bank_account'] = $this->crypto->decrypt($row['bank_account_enc']);
        }

        unset($row['national_id_enc'], $row['npwp_enc'], $row['bank_account_enc']);
        $row['salary_components'] = $this->getSalaryComponents($id);
        return $row;
    }

    public function initializeLeaveBalances(int $employeeId, int $year): void
    {
        $stmt = $this->pdo->prepare(
            'INSERT IGNORE INTO employee_leave_balances (employee_id, leave_type_id, year, quota_days, used_days)
             SELECT :employee_id, id, :year, default_quota_days, 0.0
             FROM leave_types WHERE is_active = 1'
        );
        $stmt->execute(['employee_id' => $employeeId, 'year' => $year]);
    }

    public function getSalaryComponents(int $employeeId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT esc.id, esc.employee_id, esc.component_id, esc.amount, esc.effective_date, esc.is_active,
                    sc.code, sc.name, sc.type, sc.calculation_type, sc.default_amount, sc.is_taxable
             FROM employee_salary_components esc
             INNER JOIN salary_components sc ON sc.id = esc.component_id
             WHERE esc.employee_id = :employee_id
             ORDER BY sc.type ASC, sc.id ASC'
        );
        $stmt->execute(['employee_id' => $employeeId]);
        $rows = $stmt->fetchAll();
        foreach ($rows as &$r) {
            $r['amount'] = (float) $r['amount'];
            $r['default_amount'] = (float) $r['default_amount'];
        }
        return $rows;
    }

    public function syncSalaryComponents(int $employeeId, array $items): void
    {
        Database::transaction(function () use ($employeeId, $items): void {
            $del = $this->pdo->prepare('DELETE FROM employee_salary_components WHERE employee_id = :employee_id');
            $del->execute(['employee_id' => $employeeId]);

            $ins = $this->pdo->prepare(
                'INSERT INTO employee_salary_components (employee_id, component_id, amount, effective_date, is_active)
                 VALUES (:employee_id, :component_id, :amount, :effective_date, :is_active)'
            );
            foreach ($items as $item) {
                if (empty($item['component_id'])) {
                    continue;
                }
                $ins->execute([
                    'employee_id' => $employeeId,
                    'component_id' => (int) $item['component_id'],
                    'amount' => (float) ($item['amount'] ?? 0),
                    'effective_date' => !empty($item['effective_date']) ? $item['effective_date'] : date('Y-m-d'),
                    'is_active' => isset($item['is_active']) ? (int) (bool) $item['is_active'] : 1,
                ]);
            }
        });
    }
}
