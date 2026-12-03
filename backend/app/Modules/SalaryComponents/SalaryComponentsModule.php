<?php
declare(strict_types=1);

namespace App\Modules\SalaryComponents;

use App\Core\ModuleInterface;
use App\Core\Router;
use App\Middleware\PermissionMiddleware;

final class SalaryComponentsModule implements ModuleInterface
{
    public function registerRoutes(Router $router): void
    {
        $readMw = PermissionMiddleware::require(['salary_components.manage', 'employees.view', 'payroll.view']);
        $writeMw = PermissionMiddleware::require('salary_components.manage');

        $router->get('/salary-components', [SalaryComponentsController::class, 'index'], $readMw);
        $router->get('/salary-components/{id}', [SalaryComponentsController::class, 'show'], $readMw);
        $router->post('/salary-components', [SalaryComponentsController::class, 'store'], $writeMw);
        $router->put('/salary-components/{id}', [SalaryComponentsController::class, 'update'], $writeMw);
        $router->delete('/salary-components/{id}', [SalaryComponentsController::class, 'destroy'], $writeMw);
    }
}
