<?php
declare(strict_types=1);

namespace App\Modules\Users;

use App\Core\ModuleInterface;
use App\Core\Router;
use App\Middleware\PermissionMiddleware;

final class UsersModule implements ModuleInterface
{
    public function registerRoutes(Router $router): void
    {
        $mw = PermissionMiddleware::require('users.manage');
        $router->get('/users', [UsersController::class, 'index'], $mw);
        $router->get('/users/{id}', [UsersController::class, 'show'], $mw);
        $router->post('/users', [UsersController::class, 'store'], $mw);
        $router->put('/users/{id}', [UsersController::class, 'update'], $mw);
        $router->delete('/users/{id}', [UsersController::class, 'destroy'], $mw);
    }
}
