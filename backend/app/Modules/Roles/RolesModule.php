<?php
declare(strict_types=1);

namespace App\Modules\Roles;

use App\Core\ModuleInterface;
use App\Core\Router;
use App\Middleware\PermissionMiddleware;

final class RolesModule implements ModuleInterface
{
    public function registerRoutes(Router $router): void
    {
        $mw = PermissionMiddleware::require('roles.manage');
        $router->get('/roles', [RolesController::class, 'index'], $mw);
        $router->get('/roles/{id}', [RolesController::class, 'show'], $mw);
        $router->post('/roles', [RolesController::class, 'store'], $mw);
        $router->put('/roles/{id}', [RolesController::class, 'update'], $mw);
        $router->delete('/roles/{id}', [RolesController::class, 'destroy'], $mw);
        $router->get('/permissions', [RolesController::class, 'permissions'], $mw);
    }
}
