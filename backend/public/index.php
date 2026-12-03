<?php
declare(strict_types=1);

use App\Core\Exceptions\HttpException;
use App\Core\ModuleLoader;
use App\Core\Request;
use App\Core\Response;
use App\Core\Router;
use App\Middleware\CorsMiddleware;

$appConfig = require __DIR__ . '/../config/app.php';
date_default_timezone_set($appConfig['timezone'] ?? 'Asia/Jakarta');

// Lightweight PSR-4 Autoloader for App\*
spl_autoload_register(function (string $class): void {
    $prefix = 'App\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }
    $relative = substr($class, strlen($prefix));
    $file = __DIR__ . '/../app/' . str_replace('\\', '/', $relative) . '.php';
    if (is_file($file)) {
        require_once $file;
    }
});

$request = new Request($appConfig['base_path'] ?? '/api/v1');
CorsMiddleware::handle($request, $appConfig['cors'] ?? []);

try {
    $router = new Router();

    // Health check endpoint
    $router->get('/health', static function (): never {
        Response::ok([
            'status' => 'healthy',
            'service' => 'SDM Pro HR & Payroll API',
            'timestamp' => date(DATE_ATOM),
        ], 'Service is running');
    });

    $modules = require __DIR__ . '/../config/modules.php';
    ModuleLoader::registerAll($router, $modules);

    $router->dispatch($request);
} catch (HttpException $e) {
    Response::error($e->getMessage(), $e->statusCode, $e->errors);
} catch (PDOException $e) {
    if ((string) $e->getCode() === '23000') {
        Response::error('Data tidak dapat dihapus atau diubah karena masih terhubung dengan data lain', 409);
    }
    $message = !empty($appConfig['debug'])
        ? 'Kesalahan basis data: ' . $e->getMessage()
        : 'Terjadi kesalahan pada server basis data';
    Response::error($message, 500);
} catch (Throwable $e) {
    $message = !empty($appConfig['debug'])
        ? 'Internal server error: ' . $e->getMessage()
        : 'Terjadi kesalahan internal pada server';
    Response::error($message, 500);
}
