<?php
declare(strict_types=1);

namespace App\Core;

use PDO;

abstract class BaseRepository
{
    protected PDO $pdo;
    protected string $table;
    protected string $primaryKey = 'id';

    public function __construct(?PDO $pdo = null)
    {
        $this->pdo = $pdo ?? Database::connection();
    }

    /**
     * Reusable server-side pagination, search, filter, and sorting using strict column whitelists.
     *
     * @param array $params  ['page', 'per_page', 'search', 'sort_by', 'sort_dir', 'filters' => [...]]
     * @param array $config  [
     *   'select' => 't.*',
     *   'from' => 'table t ...',
     *   'searchable' => ['t.name', 't.code'],
     *   'filterable' => ['status' => 't.status', ...],
     *   'sortable' => ['id' => 't.id', 'name' => 't.name', ...],
     *   'default_sort' => 't.id DESC',
     *   'where' => ['...'],        // optional static SQL conditions
     *   'bindings' => ['...'],     // optional bindings for static conditions
     * ]
     */
    public function paginate(array $params, array $config): array
    {
        $select = $config['select'] ?? '*';
        $from = $config['from'] ?? "`{$this->table}`";
        $searchable = $config['searchable'] ?? [];
        $filterable = $config['filterable'] ?? [];
        $sortable = $config['sortable'] ?? [];
        $defaultSort = $config['default_sort'] ?? "`{$this->primaryKey}` DESC";

        $whereClauses = $config['where'] ?? [];
        $bindings = $config['bindings'] ?? [];

        // Search
        $search = trim((string) ($params['search'] ?? ''));
        if ($search !== '' && $searchable !== []) {
            $searchParts = [];
            foreach ($searchable as $idx => $col) {
                $paramName = ":_search_{$idx}";
                $searchParts[] = "{$col} LIKE {$paramName}";
                $bindings[$paramName] = '%' . $search . '%';
            }
            $whereClauses[] = '(' . implode(' OR ', $searchParts) . ')';
        }

        // Exact & range filters (whitelisted)
        $filters = $params['filters'] ?? [];
        foreach ($filterable as $key => $columnExpr) {
            if (!array_key_exists($key, $filters)) {
                continue;
            }
            $val = $filters[$key];
            if ($val === '' || $val === null) {
                continue;
            }
            $paramName = ':_flt_' . preg_replace('/[^a-zA-Z0-9_]/', '_', $key);
            if (str_ends_with($key, '_from')) {
                $whereClauses[] = "{$columnExpr} >= {$paramName}";
            } elseif (str_ends_with($key, '_to')) {
                $whereClauses[] = "{$columnExpr} <= {$paramName}";
            } else {
                $whereClauses[] = "{$columnExpr} = {$paramName}";
            }
            $bindings[$paramName] = $val;
        }

        $whereSql = $whereClauses !== [] ? 'WHERE ' . implode(' AND ', $whereClauses) : '';

        // Sorting (strictly whitelisted)
        $sortBy = (string) ($params['sort_by'] ?? '');
        $sortDir = strtoupper((string) ($params['sort_dir'] ?? 'DESC')) === 'ASC' ? 'ASC' : 'DESC';
        $orderSql = isset($sortable[$sortBy]) ? "{$sortable[$sortBy]} {$sortDir}" : $defaultSort;

        // Pagination bounds
        $page = max(1, (int) ($params['page'] ?? 1));
        $perPage = max(1, min(100, (int) ($params['per_page'] ?? 10)));
        $offset = ($page - 1) * $perPage;

        $countSql = "SELECT COUNT(*) FROM {$from} {$whereSql}";
        $countStmt = $this->pdo->prepare($countSql);
        foreach ($bindings as $k => $v) {
            $countStmt->bindValue($k, $v);
        }
        $countStmt->execute();
        $total = (int) $countStmt->fetchColumn();

        $dataSql = "SELECT {$select} FROM {$from} {$whereSql} ORDER BY {$orderSql} LIMIT :_limit OFFSET :_offset";
        $dataStmt = $this->pdo->prepare($dataSql);
        foreach ($bindings as $k => $v) {
            $dataStmt->bindValue($k, $v);
        }
        $dataStmt->bindValue(':_limit', $perPage, PDO::PARAM_INT);
        $dataStmt->bindValue(':_offset', $offset, PDO::PARAM_INT);
        $dataStmt->execute();

        return [
            'items' => $dataStmt->fetchAll(),
            'meta' => [
                'page' => $page,
                'per_page' => $perPage,
                'total' => $total,
                'last_page' => max(1, (int) ceil($total / $perPage)),
            ],
        ];
    }

    public function findById(int $id): ?array
    {
        $stmt = $this->pdo->prepare("SELECT * FROM `{$this->table}` WHERE `{$this->primaryKey}` = :id LIMIT 1");
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        return $row === false ? null : $row;
    }

    public function insert(array $data): int
    {
        $cols = array_keys($data);
        $colList = implode(', ', array_map(fn ($c) => "`{$c}`", $cols));
        $placeholders = implode(', ', array_map(fn ($c) => ":{$c}", $cols));

        $sql = "INSERT INTO `{$this->table}` ({$colList}) VALUES ({$placeholders})";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($data);
        return (int) $this->pdo->lastInsertId();
    }

    public function updateById(int $id, array $data): bool
    {
        if ($data === []) {
            return true;
        }
        $sets = implode(', ', array_map(fn ($c) => "`{$c}` = :{$c}", array_keys($data)));
        $data['_pk_id'] = $id;
        $sql = "UPDATE `{$this->table}` SET {$sets} WHERE `{$this->primaryKey}` = :_pk_id";
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute($data);
    }

    public function deleteById(int $id): bool
    {
        $stmt = $this->pdo->prepare("DELETE FROM `{$this->table}` WHERE `{$this->primaryKey}` = :id");
        return $stmt->execute(['id' => $id]);
    }
}
