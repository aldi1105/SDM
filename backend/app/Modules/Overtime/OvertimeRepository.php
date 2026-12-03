<?php
declare(strict_types=1);

namespace App\Modules\Overtime;

use App\Core\BaseRepository;

final class OvertimeRepository extends BaseRepository
{
    protected string $table = 'overtime_requests';

    public function list(array $params, ?int $restrictEmployeeId = null): array
    {
        $where = [];
        $bindings = [];
        if ($restrictEmployeeId !== null) {
            $where[] = 'ot.employee_id = :_own_emp_id';
            $bindings[':_own_emp_id'] = $restrictEmployeeId;
        }

        return $this->paginate($params, [
            'select' => 'ot.*, e.employee_code, e.full_name, d.name AS department_name, u.name AS approver_name',
            'from' => 'overtime_requests ot
                       INNER JOIN employees e ON e.id = ot.employee_id
                       INNER JOIN departments d ON d.id = e.department_id
                       LEFT JOIN users u ON u.id = ot.approved_by',
            'searchable' => ['e.full_name', 'e.employee_code', 'ot.reason', 'd.name'],
            'filterable' => [
                'employee_id' => 'ot.employee_id',
                'department_id' => 'e.department_id',
                'status' => 'ot.status',
                'date_from' => 'ot.overtime_date',
                'date_to' => 'ot.overtime_date',
            ],
            'sortable' => [
                'id' => 'ot.id',
                'overtime_date' => 'ot.overtime_date',
                'hours' => 'ot.hours',
                'status' => 'ot.status',
            ],
            'default_sort' => 'ot.overtime_date DESC, ot.id DESC',
            'where' => $where,
            'bindings' => $bindings,
        ]);
    }
}
