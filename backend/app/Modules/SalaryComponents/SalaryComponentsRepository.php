<?php
declare(strict_types=1);

namespace App\Modules\SalaryComponents;

use App\Core\BaseRepository;

final class SalaryComponentsRepository extends BaseRepository
{
    protected string $table = 'salary_components';

    public function list(array $params): array
    {
        return $this->paginate($params, [
            'select' => '*',
            'from' => 'salary_components',
            'searchable' => ['code', 'name'],
            'filterable' => ['type' => 'type', 'calculation_type' => 'calculation_type', 'is_active' => 'is_active', 'is_default' => 'is_default'],
            'sortable' => ['id' => 'id', 'code' => 'code', 'name' => 'name', 'type' => 'type', 'default_amount' => 'default_amount'],
            'default_sort' => 'id ASC',
        ]);
    }
}
