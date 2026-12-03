<?php
declare(strict_types=1);

namespace App\Modules\AuditLogs;

use App\Core\BaseRepository;

final class AuditLogsRepository extends BaseRepository
{
    protected string $table = 'audit_logs';

    public function list(array $params): array
    {
        $res = $this->paginate($params, [
            'select' => 'al.*, u.name AS user_name',
            'from' => 'audit_logs al LEFT JOIN users u ON u.id = al.user_id',
            'searchable' => ['al.user_email', 'al.module', 'al.action', 'al.entity_type', 'al.description', 'u.name'],
            'filterable' => [
                'module' => 'al.module',
                'action' => 'al.action',
                'user_id' => 'al.user_id',
                'date_from' => 'DATE(al.created_at)',
                'date_to' => 'DATE(al.created_at)',
            ],
            'sortable' => [
                'id' => 'al.id',
                'module' => 'al.module',
                'action' => 'al.action',
                'created_at' => 'al.created_at',
            ],
            'default_sort' => 'al.id DESC',
        ]);

        foreach ($res['items'] as &$row) {
            $row['old_values'] = $row['old_values'] ? json_decode((string) $row['old_values'], true) : null;
            $row['new_values'] = $row['new_values'] ? json_decode((string) $row['new_values'], true) : null;
        }
        return $res;
    }
}
