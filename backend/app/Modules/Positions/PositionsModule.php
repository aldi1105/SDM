<?php
declare(strict_types=1);

namespace App\Modules\Positions;

use App\Core\ModuleInterface;
use App\Core\Router;
use App\Middleware\PermissionMiddleware;

final class PositionsModule implements ModuleInterface
{
    public function registerRoutes(Router $router): void
    {
        $readMw = PermissionMiddleware::require(['positions.manage', 'employees.view', 'payroll.view']);
        $writeMw = PermissionMiddleware::require('positions.manage');

        $router->get('/positions', [PositionsController::class, 'index'], $readMw);
        $router->get('/positions/{id}', [PositionsController::class, 'show'], $readMw);
        $router->post('/positions', [PositionsController::class, 'store'], $writeMw);
        $router->put('/positions/{id}', [PositionsController::class, 'update'], $writeMw);
        $router->delete('/positions/{id}', [PositionsController::class, 'destroy'], $writeMw);
    }
}
