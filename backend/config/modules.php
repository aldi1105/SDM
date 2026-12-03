<?php
declare(strict_types=1);

use App\Modules\Attendance\AttendanceModule;
use App\Modules\AuditLogs\AuditLogsModule;
use App\Modules\Auth\AuthModule;
use App\Modules\Dashboard\DashboardModule;
use App\Modules\Departments\DepartmentsModule;
use App\Modules\Employees\EmployeesModule;
use App\Modules\Leaves\LeavesModule;
use App\Modules\Overtime\OvertimeModule;
use App\Modules\Payroll\PayrollModule;
use App\Modules\Positions\PositionsModule;
use App\Modules\Roles\RolesModule;
use App\Modules\SalaryComponents\SalaryComponentsModule;
use App\Modules\Users\UsersModule;

/**
 * Plug-and-play Module Registry.
 * To add a new module, create a class implementing ModuleInterface and register it below.
 */
return [
    AuthModule::class,
    DashboardModule::class,
    UsersModule::class,
    RolesModule::class,
    DepartmentsModule::class,
    PositionsModule::class,
    SalaryComponentsModule::class,
    EmployeesModule::class,
    AttendanceModule::class,
    LeavesModule::class,
    OvertimeModule::class,
    PayrollModule::class,
    AuditLogsModule::class,
];
