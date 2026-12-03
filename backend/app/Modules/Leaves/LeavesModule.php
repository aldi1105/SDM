<?php
declare(strict_types=1);

namespace App\Modules\Leaves;

use App\Core\ModuleInterface;
use App\Core\Router;
use App\Middleware\PermissionMiddleware;

final class LeavesModule implements ModuleInterface
{
    public function registerRoutes(Router $router): void
    {
        // Leave Types
        $router->get('/leave-types', [LeavesController::class, 'leaveTypes'], PermissionMiddleware::require(['leaves.view', 'leaves.create', 'leaves.approve']));
        $router->post('/leave-types', [LeavesController::class, 'storeLeaveType'], PermissionMiddleware::require('departments.manage'));
        $router->put('/leave-types/{id}', [LeavesController::class, 'updateLeaveType'], PermissionMiddleware::require('departments.manage'));
        $router->delete('/leave-types/{id}', [LeavesController::class, 'destroyLeaveType'], PermissionMiddleware::require('departments.manage'));

        // Balances & Requests
        $router->get('/leaves/balances', [LeavesController::class, 'balances'], PermissionMiddleware::require(['leaves.view', 'leaves.create']));
        $router->get('/leaves', [LeavesController::class, 'index'], PermissionMiddleware::require(['leaves.view', 'leaves.create']));
        $router->get('/leaves/{id}', [LeavesController::class, 'show'], PermissionMiddleware::require(['leaves.view', 'leaves.create']));
        $router->post('/leaves', [LeavesController::class, 'store'], PermissionMiddleware::require('leaves.create'));
        $router->put('/leaves/{id}', [LeavesController::class, 'update'], PermissionMiddleware::require('leaves.create'));
        $router->post('/leaves/{id}/approve', [LeavesController::class, 'approve'], PermissionMiddleware::require('leaves.approve'));
        $router->post('/leaves/{id}/reject', [LeavesController::class, 'reject'], PermissionMiddleware::require('leaves.approve'));
        $router->delete('/leaves/{id}', [LeavesController::class, 'destroy'], PermissionMiddleware::require(['leaves.approve', 'leaves.create']));
    }
}
