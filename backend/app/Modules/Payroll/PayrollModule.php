<?php
declare(strict_types=1);

namespace App\Modules\Payroll;

use App\Core\ModuleInterface;
use App\Core\Router;
use App\Middleware\PermissionMiddleware;

final class PayrollModule implements ModuleInterface
{
    public function registerRoutes(Router $router): void
    {
        $router->get('/payroll/periods', [PayrollController::class, 'periods'], PermissionMiddleware::require('payroll.view'));
        $router->get('/payroll/periods/{id}', [PayrollController::class, 'showPeriod'], PermissionMiddleware::require('payroll.view'));
        $router->post('/payroll/periods', [PayrollController::class, 'storePeriod'], PermissionMiddleware::require('payroll.create'));
        $router->put('/payroll/periods/{id}', [PayrollController::class, 'updatePeriod'], PermissionMiddleware::require('payroll.create'));
        $router->delete('/payroll/periods/{id}', [PayrollController::class, 'destroyPeriod'], PermissionMiddleware::require('payroll.create'));

        $router->post('/payroll/periods/{id}/calculate', [PayrollController::class, 'calculate'], PermissionMiddleware::require('payroll.calculate'));
        $router->post('/payroll/periods/{id}/approve', [PayrollController::class, 'approve'], PermissionMiddleware::require('payroll.approve'));
        $router->post('/payroll/periods/{id}/pay', [PayrollController::class, 'pay'], PermissionMiddleware::require('payroll.pay'));

        $router->get('/payroll/runs', [PayrollController::class, 'runs'], PermissionMiddleware::require(['payroll.view', 'payroll.view_own']));
        $router->get('/payroll/runs/{id}', [PayrollController::class, 'showRun'], PermissionMiddleware::require(['payroll.view', 'payroll.view_own']));

        $router->get('/payroll/settings', [PayrollController::class, 'getSettings'], PermissionMiddleware::require(['payroll.view', 'salary_components.manage']));
        $router->put('/payroll/settings', [PayrollController::class, 'updateSettings'], PermissionMiddleware::require(['payroll.calculate', 'salary_components.manage']));
    }
}
