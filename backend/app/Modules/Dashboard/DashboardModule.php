<?php
declare(strict_types=1);

namespace App\Modules\Dashboard;

use App\Core\ModuleInterface;
use App\Core\Router;
use App\Middleware\PermissionMiddleware;

final class DashboardModule implements ModuleInterface
{
    public function registerRoutes(Router $router): void
    {
        $router->get(
            '/dashboard/summary',
            [DashboardController::class, 'summary'],
            PermissionMiddleware::require('dashboard.view')
        );
    }
}
