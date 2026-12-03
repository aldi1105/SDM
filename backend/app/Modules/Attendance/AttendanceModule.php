<?php
declare(strict_types=1);

namespace App\Modules\Attendance;

use App\Core\ModuleInterface;
use App\Core\Router;
use App\Middleware\PermissionMiddleware;

final class AttendanceModule implements ModuleInterface
{
    public function registerRoutes(Router $router): void
    {
        // Shifts
        $router->get('/shifts', [AttendanceController::class, 'shifts'], PermissionMiddleware::require(['shifts.manage', 'employees.view', 'attendance.view', 'attendance.clock']));
        $router->post('/shifts', [AttendanceController::class, 'storeShift'], PermissionMiddleware::require('shifts.manage'));
        $router->put('/shifts/{id}', [AttendanceController::class, 'updateShift'], PermissionMiddleware::require('shifts.manage'));
        $router->delete('/shifts/{id}', [AttendanceController::class, 'destroyShift'], PermissionMiddleware::require('shifts.manage'));

        // Branches (GPS Geofencing & Anywhere)
        $router->get('/branches', [AttendanceController::class, 'branches'], PermissionMiddleware::require(['branches.manage', 'attendance.view', 'attendance.clock']));
        $router->post('/branches', [AttendanceController::class, 'storeBranch'], PermissionMiddleware::require('branches.manage'));
        $router->put('/branches/{id}', [AttendanceController::class, 'updateBranch'], PermissionMiddleware::require('branches.manage'));
        $router->delete('/branches/{id}', [AttendanceController::class, 'destroyBranch'], PermissionMiddleware::require('branches.manage'));

        // Self-service clock in/out
        $router->get('/attendance/today', [AttendanceController::class, 'today'], PermissionMiddleware::require(['attendance.clock', 'attendance.view']));
        $router->post('/attendance/clock-in', [AttendanceController::class, 'clockIn'], PermissionMiddleware::require('attendance.clock'));
        $router->post('/attendance/clock-out', [AttendanceController::class, 'clockOut'], PermissionMiddleware::require('attendance.clock'));

        // Attendance CRUD
        $router->get('/attendance', [AttendanceController::class, 'index'], PermissionMiddleware::require(['attendance.view', 'attendance.clock']));
        $router->get('/attendance/{id}', [AttendanceController::class, 'show'], PermissionMiddleware::require(['attendance.view', 'attendance.clock']));
        $router->post('/attendance', [AttendanceController::class, 'store'], PermissionMiddleware::require('attendance.manage'));
        $router->put('/attendance/{id}', [AttendanceController::class, 'update'], PermissionMiddleware::require('attendance.manage'));
        $router->delete('/attendance/{id}', [AttendanceController::class, 'destroy'], PermissionMiddleware::require('attendance.manage'));
    }
}
