<?php
declare(strict_types=1);

namespace App\Modules\Auth;

use App\Core\ModuleInterface;
use App\Core\Router;
use App\Middleware\PermissionMiddleware;

final class AuthModule implements ModuleInterface
{
    public function registerRoutes(Router $router): void
    {
        $router->post('/auth/login', [AuthController::class, 'login']);
        $router->post('/auth/refresh', [AuthController::class, 'refresh']);
        $router->post('/auth/logout', [AuthController::class, 'logout']);
        $router->get('/auth/me', [AuthController::class, 'me'], PermissionMiddleware::authOnly());
        $router->put('/auth/password', [AuthController::class, 'changePassword'], PermissionMiddleware::authOnly());
    }
}
