<?php
declare(strict_types=1);

namespace App\Modules\AuditLogs;

use App\Core\ModuleInterface;
use App\Core\Router;
use App\Middleware\PermissionMiddleware;

final class AuditLogsModule implements ModuleInterface
{
    public function registerRoutes(Router $router): void
    {
        $mw = PermissionMiddleware::require('audit_logs.view');
        $router->get('/audit-logs', [AuditLogsController::class, 'index'], $mw);
        $router->get('/audit-logs/{id}', [AuditLogsController::class, 'show'], $mw);
    }
}
