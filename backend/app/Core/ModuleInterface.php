<?php
declare(strict_types=1);

namespace App\Core;

interface ModuleInterface
{
    public function registerRoutes(Router $router): void;
}
