<?php
declare(strict_types=1);

namespace App\Modules\Overtime;

use App\Core\ModuleInterface;
use App\Core\Router;
use App\Middleware\PermissionMiddleware;

final class OvertimeModule implements ModuleInterface
{
    public function registerRoutes(Router $router): void
    {
        $router->get('/overtime', [OvertimeController::class, 'index'], PermissionMiddleware::require(['overtime.view', 'overtime.create']));
        $router->get('/overtime/{id}', [OvertimeController::class, 'show'], PermissionMiddleware::require(['overtime.view', 'overtime.create']));
        $router->post('/overtime', [OvertimeController::class, 'store'], PermissionMiddleware::require('overtime.create'));
        $router->put('/overtime/{id}', [OvertimeController::class, 'update'], PermissionMiddleware::require('overtime.create'));
        $router->post('/overtime/{id}/approve', [OvertimeController::class, 'approve'], PermissionMiddleware::require('overtime.approve'));
        $router->post('/overtime/{id}/reject', [OvertimeController::class, 'reject'], PermissionMiddleware::require('overtime.approve'));
        $router->delete('/overtime/{id}', [OvertimeController::class, 'destroy'], PermissionMiddleware::require(['overtime.approve', 'overtime.create']));
    }
}
