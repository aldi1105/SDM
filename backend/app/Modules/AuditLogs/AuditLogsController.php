<?php
declare(strict_types=1);

namespace App\Modules\AuditLogs;

use App\Core\BaseController;
use App\Core\Exceptions\NotFoundException;
use App\Core\Request;

final class AuditLogsController extends BaseController
{
    private AuditLogsRepository $repo;

    public function __construct()
    {
        $this->repo = new AuditLogsRepository();
    }

    public function index(Request $request): never
    {
        $params = $this->listParams($request, ['module', 'action', 'user_id', 'date_from', 'date_to']);
        $this->paginated($this->repo->list($params));
    }

    public function show(Request $request): never
    {
        $id = (int) $request->param('id');
        $row = $this->repo->findById($id);
        if ($row === null) {
            throw new NotFoundException('Log audit tidak ditemukan');
        }
        $row['old_values'] = $row['old_values'] ? json_decode((string) $row['old_values'], true) : null;
        $row['new_values'] = $row['new_values'] ? json_decode((string) $row['new_values'], true) : null;
        $this->ok($row);
    }
}
