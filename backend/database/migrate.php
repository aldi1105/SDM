<?php
declare(strict_types=1);

/**
 * CLI Migration & Seeding Runner (Native PHP PDO)
 * Usage: php database/migrate.php [--fresh]
 */

$config = require __DIR__ . '/../config/database.php';
$fresh = in_array('--fresh', $argv, true);

$host = $config['host'];
$port = $config['port'];
$dbName = $config['database'];
$charset = $config['charset'];

try {
    $pdo = new PDO(
        "mysql:host={$host};port={$port};charset={$charset}",
        $config['username'],
        $config['password'],
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );

    if ($fresh) {
        $pdo->exec("DROP DATABASE IF EXISTS `{$dbName}`");
        echo "[INFO] Dropped database `{$dbName}`.\n";
    }

    $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $pdo->exec("USE `{$dbName}`");
    echo "[INFO] Using database `{$dbName}`.\n";

    $schemaSql = file_get_contents(__DIR__ . '/schema.sql');
    if ($schemaSql === false) {
        throw new RuntimeException('Cannot read schema.sql');
    }
    $pdo->exec($schemaSql);
    echo "[OK] schema.sql executed.\n";

    $seedSql = file_get_contents(__DIR__ . '/seed.sql');
    if ($seedSql === false) {
        throw new RuntimeException('Cannot read seed.sql');
    }
    $pdo->exec($seedSql);
    echo "[OK] seed.sql executed.\n";

    $counts = [];
    foreach (['roles', 'permissions', 'users', 'departments', 'positions', 'employees', 'payroll_periods', 'payroll_runs'] as $tbl) {
        $counts[$tbl] = (int) $pdo->query("SELECT COUNT(*) FROM `{$tbl}`")->fetchColumn();
    }
    echo "[SUMMARY] Row counts: " . json_encode($counts) . "\n";
} catch (Throwable $e) {
    fwrite(STDERR, "[ERROR] " . $e->getMessage() . "\n");
    exit(1);
}
