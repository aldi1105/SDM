<?php
declare(strict_types=1);

namespace App\Modules\Departments;

use App\Core\BaseRepository;

final class DepartmentsRepository extends BaseRepository
{
    protected string $table = 'departments';

    public function list(array $params): array
    {
        return $this->paginate($params, [
            'select' => 'd.*, p.name AS parent_name,
                         (SELECT COUNT(*) FROM employees e WHERE e.department_id = d.id) AS employee_count',
            'from' => 'departments d LEFT JOIN departments p ON p.id = d.parent_id',
            'searchable' => ['d.code', 'd.name', 'd.description'],
            'filterable' => ['is_active' => 'd.is_active', 'parent_id' => 'd.parent_id'],
            'sortable' => ['id' => 'd.id', 'code' => 'd.code', 'name' => 'd.name', 'is_active' => 'd.is_active'],
            'default_sort' => 'd.id ASC',
        ]);
    }
}
