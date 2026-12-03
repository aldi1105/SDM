<?php
declare(strict_types=1);

namespace App\Core;

use App\Core\Exceptions\NotFoundException;

final class Router
{
    /** @var array<int, array{method: string, pattern: string, regex: string, paramNames: array<int, string>, handler: callable|array, middlewares: array}> */
    private array $routes = [];

    public function get(string $pattern, callable|array $handler, array $middlewares = []): void
    {
        $this->add('GET', $pattern, $handler, $middlewares);
    }

    public function post(string $pattern, callable|array $handler, array $middlewares = []): void
    {
        $this->add('POST', $pattern, $handler, $middlewares);
    }

    public function put(string $pattern, callable|array $handler, array $middlewares = []): void
    {
        $this->add('PUT', $pattern, $handler, $middlewares);
    }

    public function patch(string $pattern, callable|array $handler, array $middlewares = []): void
    {
        $this->add('PATCH', $pattern, $handler, $middlewares);
    }

    public function delete(string $pattern, callable|array $handler, array $middlewares = []): void
    {
        $this->add('DELETE', $pattern, $handler, $middlewares);
    }

    public function add(string $method, string $pattern, callable|array $handler, array $middlewares = []): void
    {
        $normalized = '/' . trim($pattern, '/');
        if ($normalized === '') {
            $normalized = '/';
        }

        $paramNames = [];
        $regex = preg_replace_callback('/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/', function (array $m) use (&$paramNames): string {
            $paramNames[] = $m[1];
            return '([^/]+)';
        }, $normalized);

        $this->routes[] = [
            'method' => strtoupper($method),
            'pattern' => $normalized,
            'regex' => '#^' . $regex . '$#',
            'paramNames' => $paramNames,
            'handler' => $handler,
            'middlewares' => $middlewares,
        ];
    }

    public function dispatch(Request $request): void
    {
        $method = $request->method();
        $path = $request->path();

        foreach ($this->routes as $route) {
            if ($route['method'] !== $method) {
                continue;
            }
            if (preg_match($route['regex'], $path, $matches)) {
                array_shift($matches);
                $params = [];
                foreach ($route['paramNames'] as $idx => $name) {
                    $params[$name] = $matches[$idx] ?? null;
                }
                $request->setRouteParams($params);

                foreach ($route['middlewares'] as $middleware) {
                    if (is_callable($middleware)) {
                        $middleware($request);
                    } elseif (is_object($middleware) && method_exists($middleware, 'handle')) {
                        $middleware->handle($request);
                    }
                }

                $handler = $route['handler'];
                if (is_array($handler) && is_string($handler[0])) {
                    $controller = new $handler[0]();
                    $methodName = $handler[1];
                    $controller->$methodName($request);
                    return;
                }

                $handler($request);
                return;
            }
        }

        throw new NotFoundException("Endpoint {$method} {$path} tidak ditemukan");
    }
}
