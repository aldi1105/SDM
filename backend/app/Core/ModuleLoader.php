<?php
declare(strict_types=1);

namespace App\Core;

use RuntimeException;

final class ModuleLoader
{
    public static function registerAll(Router $router, array $moduleClasses): void
    {
        foreach ($moduleClasses as $moduleClass) {
            if (!class_exists($moduleClass)) {
                throw new RuntimeException("Module class {$moduleClass} tidak ditemukan");
            }
            $module = new $moduleClass();
            if (!$module instanceof ModuleInterface) {
                throw new RuntimeException("{$moduleClass} harus mengimplementasikan ModuleInterface");
            }
            $module->registerRoutes($router);
        }
    }
}
