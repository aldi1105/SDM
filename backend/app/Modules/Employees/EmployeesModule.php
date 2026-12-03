<?php
declare(strict_types=1);

namespace App\Modules\Employees;

use App\Core\ModuleInterface;
use App\Core\Router;
use App\Middleware\PermissionMiddleware;

final class EmployeesModule implements ModuleInterface
{
    public function registerRoutes(Router $router): void
    {
        $router->get('/employees', [EmployeesController::class, 'index'], PermissionMiddleware::require('employees.view'));
        $router->get('/employees/{id}', [EmployeesController::class, 'show'], PermissionMiddleware::require('employees.view'));
        $router->post('/employees', [EmployeesController::class, 'store'], PermissionMiddleware::require('employees.create'));
        $router->put('/employees/{id}', [EmployeesController::class, 'update'], PermissionMiddleware::require('employees.update'));
        $router->delete('/employees/{id}', [EmployeesController::class, 'destroy'], PermissionMiddleware::require('employees.delete'));

        $router->get('/employees/{id}/salary-components', [EmployeesController::class, 'getSalaryComponents'], PermissionMiddleware::require(['employees.view', 'payroll.view']));
        $router->put('/employees/{id}/salary-components', [EmployeesController::class, 'syncSalaryComponents'], PermissionMiddleware::require(['employees.update', 'salary_components.manage']));
    }
}
