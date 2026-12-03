<?php
declare(strict_types=1);

namespace App\Modules\Departments;

use App\Core\ModuleInterface;
use App\Core\Router;
use App\Middleware\PermissionMiddleware;

final class DepartmentsModule implements ModuleInterface
{
    public function registerRoutes(Router $router): void
    {
        $readMw = PermissionMiddleware::require(['departments.manage', 'employees.view', 'payroll.view']);
        $writeMw = PermissionMiddleware::require('departments.manage');

        $router->get('/departments', [DepartmentsController::class, 'index'], $readMw);
        $router->get('/departments/{id}', [DepartmentsController::class, 'show'], $readMw);
        $router->post('/departments', [DepartmentsController::class, 'store'], $writeMw);
        $router->put('/departments/{id}', [DepartmentsController::class, 'update'], $writeMw);
        $router->delete('/departments/{id}', [DepartmentsController::class, 'destroy'], $writeMw);
    }
}
