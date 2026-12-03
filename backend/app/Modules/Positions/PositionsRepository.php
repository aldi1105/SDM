<?php
declare(strict_types=1);

namespace App\Modules\Positions;

use App\Core\BaseRepository;

final class PositionsRepository extends BaseRepository
{
    protected string $table = 'positions';

    public function list(array $params): array
    {
        return $this->paginate($params, [
            'select' => 'p.*, d.name AS department_name,
                         (SELECT COUNT(*) FROM employees e WHERE e.position_id = p.id) AS employee_count',
            'from' => 'positions p LEFT JOIN departments d ON d.id = p.department_id',
            'searchable' => ['p.code', 'p.title', 'p.level', 'd.name'],
            'filterable' => ['department_id' => 'p.department_id', 'is_active' => 'p.is_active', 'level' => 'p.level'],
            'sortable' => ['id' => 'p.id', 'code' => 'p.code', 'title' => 'p.title', 'level' => 'p.level', 'min_salary' => 'p.min_salary'],
            'default_sort' => 'p.id ASC',
        ]);
    }
}
