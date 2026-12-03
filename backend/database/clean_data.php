<?php
declare(strict_types=1);

/**
 * Clean dummy operational/master data while preserving roles, permissions, role_permissions, and users.
 * Usage: php database/clean_data.php
 */

$config = require __DIR__ . '/../config/database.php';

$dsn = sprintf(
    '%s:host=%s;port=%d;dbname=%s;charset=%s',
    $config['driver'],
    $config['host'],
    $config['port'],
    $config['database'],
    $config['charset']
);

$tablesToTruncate = [
    'payroll_items',
    'payroll_runs',
    'payroll_periods',
    'overtime_requests',
    'leave_requests',
    'employee_leave_balances',
    'leave_types',
    'attendance_records',
    'employee_salary_components',
    'employees',
    'salary_components',
    'positions',
    'departments',
    'shifts',
    'audit_logs',
    'refresh_tokens',
];

try {
    $pdo = new PDO($dsn, $config['username'], $config['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);

    $pdo->exec('SET FOREIGN_KEY_CHECKS = 0');
    foreach ($tablesToTruncate as $table) {
        $pdo->exec("TRUNCATE TABLE `{$table}`");
        echo "[TRUNCATED] {$table}\n";
    }
    $pdo->exec('SET FOREIGN_KEY_CHECKS = 1');

    $preserved = [];
    foreach (['roles', 'permissions', 'role_permissions', 'users'] as $tbl) {
        $preserved[$tbl] = (int) $pdo->query("SELECT COUNT(*) FROM `{$tbl}`")->fetchColumn();
    }

    echo "\n[PRESERVED] " . json_encode($preserved) . "\n";
    echo "[DONE] Data dummy berhasil dihapus, akun dan role tetap dipertahankan.\n";
} catch (Throwable $e) {
    fwrite(STDERR, "[ERROR] " . $e->getMessage() . "\n");
    exit(1);
}
