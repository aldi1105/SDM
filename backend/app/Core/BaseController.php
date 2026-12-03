<?php
declare(strict_types=1);

namespace App\Core;

abstract class BaseController
{
    protected function listParams(Request $request, array $allowedFilters = []): array
    {
        $filters = [];
        foreach ($allowedFilters as $filterKey) {
            $val = $request->query($filterKey);
            if ($val !== null && $val !== '') {
                $filters[$filterKey] = $val;
            }
        }

        return [
            'page' => max(1, (int) $request->query('page', 1)),
            'per_page' => max(1, min(100, (int) $request->query('per_page', 10))),
            'search' => trim((string) $request->query('search', '')),
            'sort_by' => (string) $request->query('sort_by', ''),
            'sort_dir' => (string) $request->query('sort_dir', 'desc'),
            'filters' => $filters,
        ];
    }

    protected function paginated(array $result, string $message = 'OK'): never
    {
        Response::ok($result['items'], $message, $result['meta']);
    }

    protected function ok(mixed $data = null, string $message = 'OK'): never
    {
        Response::ok($data, $message);
    }

    protected function created(mixed $data = null, string $message = 'Data berhasil dibuat'): never
    {
        Response::created($data, $message);
    }
}
