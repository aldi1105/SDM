<?php
declare(strict_types=1);

namespace App\Modules\Leaves;

use App\Core\BaseRepository;

final class LeavesRepository extends BaseRepository
{
    protected string $table = 'leave_requests';

    public function list(array $params, ?int $restrictEmployeeId = null): array
    {
        $where = [];
        $bindings = [];
        if ($restrictEmployeeId !== null) {
            $where[] = 'lr.employee_id = :_own_emp_id';
            $bindings[':_own_emp_id'] = $restrictEmployeeId;
        }

        return $this->paginate($params, [
            'select' => 'lr.*, e.employee_code, e.full_name, d.name AS department_name,
                         lt.code AS leave_type_code, lt.name AS leave_type_name, lt.is_paid,
                         u.name AS approver_name',
            'from' => 'leave_requests lr
                       INNER JOIN employees e ON e.id = lr.employee_id
                       INNER JOIN departments d ON d.id = e.department_id
                       INNER JOIN leave_types lt ON lt.id = lr.leave_type_id
                       LEFT JOIN users u ON u.id = lr.approved_by',
            'searchable' => ['e.full_name', 'e.employee_code', 'lt.name', 'lr.reason'],
            'filterable' => [
                'employee_id' => 'lr.employee_id',
                'leave_type_id' => 'lr.leave_type_id',
                'status' => 'lr.status',
                'department_id' => 'e.department_id',
            ],
            'sortable' => [
                'id' => 'lr.id',
                'start_date' => 'lr.start_date',
                'total_days' => 'lr.total_days',
                'status' => 'lr.status',
                'created_at' => 'lr.created_at',
            ],
            'default_sort' => 'lr.id DESC',
            'where' => $where,
            'bindings' => $bindings,
        ]);
    }

    public function listLeaveTypes(array $params): array
    {
        return $this->paginate($params, [
            'select' => '*',
            'from' => 'leave_types',
            'searchable' => ['code', 'name'],
            'filterable' => ['is_active' => 'is_active', 'is_paid' => 'is_paid'],
            'sortable' => ['id' => 'id', 'code' => 'code', 'name' => 'name', 'default_quota_days' => 'default_quota_days'],
            'default_sort' => 'id ASC',
        ]);
    }

    public function findLeaveType(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM leave_types WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        return $row === false ? null : $row;
    }

    public function insertLeaveType(array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO leave_types (code, name, default_quota_days, is_paid, requires_approval, is_active)
             VALUES (:code, :name, :default_quota_days, :is_paid, :requires_approval, :is_active)'
        );
        $stmt->execute($data);
        return (int) $this->pdo->lastInsertId();
    }

    public function updateLeaveType(int $id, array $data): void
    {
        $data['id'] = $id;
        $stmt = $this->pdo->prepare(
            'UPDATE leave_types SET code = :code, name = :name, default_quota_days = :default_quota_days,
             is_paid = :is_paid, requires_approval = :requires_approval, is_active = :is_active WHERE id = :id'
        );
        $stmt->execute($data);
    }

    public function deleteLeaveType(int $id): void
    {
        $stmt = $this->pdo->prepare('DELETE FROM leave_types WHERE id = :id');
        $stmt->execute(['id' => $id]);
    }

    public function getBalances(?int $employeeId, int $year): array
    {
        $sql = 'SELECT elb.*, (elb.quota_days - elb.used_days) AS remaining_days,
                       e.employee_code, e.full_name, lt.code AS leave_type_code, lt.name AS leave_type_name
                FROM employee_leave_balances elb
                INNER JOIN employees e ON e.id = elb.employee_id
                INNER JOIN leave_types lt ON lt.id = elb.leave_type_id
                WHERE elb.year = :year';
        $params = ['year' => $year];
        if ($employeeId !== null) {
            $sql .= ' AND elb.employee_id = :emp_id';
            $params['emp_id'] = $employeeId;
        }
        $sql .= ' ORDER BY e.full_name ASC, lt.id ASC';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public function getOrCreateBalance(int $employeeId, int $leaveTypeId, int $year): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM employee_leave_balances WHERE employee_id = :emp AND leave_type_id = :lt AND year = :yr LIMIT 1'
        );
        $stmt->execute(['emp' => $employeeId, 'lt' => $leaveTypeId, 'yr' => $year]);
        $row = $stmt->fetch();
        if ($row !== false) {
            return $row;
        }

        $lt = $this->findLeaveType($leaveTypeId);
        $quota = (float) ($lt['default_quota_days'] ?? 12);
        $ins = $this->pdo->prepare(
            'INSERT INTO employee_leave_balances (employee_id, leave_type_id, year, quota_days, used_days)
             VALUES (:emp, :lt, :yr, :quota, 0)'
        );
        $ins->execute(['emp' => $employeeId, 'lt' => $leaveTypeId, 'yr' => $year, 'quota' => $quota]);
        return $this->getOrCreateBalance($employeeId, $leaveTypeId, $year);
    }

    public function addUsedDays(int $balanceId, float $days): void
    {
        $stmt = $this->pdo->prepare('UPDATE employee_leave_balances SET used_days = used_days + :days WHERE id = :id');
        $stmt->execute(['days' => $days, 'id' => $balanceId]);
    }
}
