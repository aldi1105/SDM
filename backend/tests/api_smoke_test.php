<?php
declare(strict_types=1);

/**
 * Automated Backend API Smoke & Integration Test
 * Usage: php tests/api_smoke_test.php http://127.0.0.1:8091/api/v1
 */

$baseUrl = rtrim($argv[1] ?? 'http://127.0.0.1:8091/api/v1', '/');
$passed = 0;
$failed = 0;

function req(string $method, string $url, ?array $body = null, ?string $token = null): array
{
    $headers = ['Content-Type: application/json', 'Accept: application/json'];
    if ($token !== null) {
        $headers[] = "Authorization: Bearer {$token}";
    }

    $ctx = stream_context_create([
        'http' => [
            'method' => $method,
            'header' => implode("\r\n", $headers),
            'content' => $body !== null ? json_encode($body) : null,
            'ignore_errors' => true,
            'timeout' => 10,
        ],
    ]);

    $raw = file_get_contents($url, false, $ctx);
    $statusLine = $http_response_header[0] ?? 'HTTP/1.1 500';
    preg_match('/\s(\d{3})(?:\s|$)/', $statusLine, $m);
    $status = isset($m[1]) ? (int) $m[1] : 0;
    $json = is_string($raw) ? json_decode($raw, true) : null;

    return ['status' => $status, 'statusLine' => $statusLine, 'body' => $json, 'raw' => $raw];
}

function assertTest(string $label, bool $cond, string $detail = ''): void
{
    global $passed, $failed;
    if ($cond) {
        $passed++;
        echo "[PASS] {$label}\n";
    } else {
        $failed++;
        echo "[FAIL] {$label}" . ($detail !== '' ? " -> {$detail}" : '') . "\n";
    }
}

// 1. Health
$res = req('GET', "{$baseUrl}/health");
assertTest('Health check 200', $res['status'] === 200 && ($res['body']['success'] ?? false) === true);

// 2. Invalid Login -> 401
$res = req('POST', "{$baseUrl}/auth/login", ['email' => 'admin@sdmpro.id', 'password' => 'WrongPass123']);
assertTest('Invalid password returns 401', $res['status'] === 401, "got {$res['status']} {$res['raw']}");

// 3. Valid Login Super Admin
$login = req('POST', "{$baseUrl}/auth/login", ['email' => 'admin@sdmpro.id', 'password' => 'Admin123!']);
assertTest('Super Admin login 200', $login['status'] === 200 && !empty($login['body']['data']['access_token']));
$adminToken = $login['body']['data']['access_token'] ?? '';
$refreshToken = $login['body']['data']['refresh_token'] ?? '';

// 4. Refresh token rotation
$refRes = req('POST', "{$baseUrl}/auth/refresh", ['refresh_token' => $refreshToken]);
assertTest('Refresh token rotation works', $refRes['status'] === 200 && !empty($refRes['body']['data']['access_token']));
$adminToken = $refRes['body']['data']['access_token'] ?? $adminToken;

// 5. Me & Dashboard
$me = req('GET', "{$baseUrl}/auth/me", null, $adminToken);
assertTest('GET /auth/me returns user + permissions', $me['status'] === 200 && count($me['body']['data']['permissions'] ?? []) >= 20);

$dash = req('GET', "{$baseUrl}/dashboard/summary", null, $adminToken);
assertTest('GET /dashboard/summary returns KPIs & charts', $dash['status'] === 200 && isset($dash['body']['data']['kpis']['active_employees']));

// 6. Employees search, filter, sort, pagination + CRUD
$empList = req('GET', "{$baseUrl}/employees?page=1&per_page=5&search=Ayu&sort_by=full_name&sort_dir=asc", null, $adminToken);
assertTest('Employees search & pagination', $empList['status'] === 200 && count($empList['body']['data'] ?? []) === 1 && ($empList['body']['meta']['total'] ?? 0) === 1);

$newEmp = req('POST', "{$baseUrl}/employees", [
    'employee_code' => 'EMP-TEST-999',
    'full_name' => 'Test Karyawan Smoke',
    'email' => 'smoke.test@sdmpro.id',
    'phone' => '081234567890',
    'national_id' => '3174010101950099',
    'bank_name' => 'BCA',
    'bank_account' => '9988776655',
    'department_id' => 4,
    'position_id' => 6,
    'shift_id' => 1,
    'employment_type' => 'contract',
    'employment_status' => 'active',
    'ptkp_status' => 'TK/0',
    'join_date' => '2026-12-01',
    'base_salary' => 12000000,
], $adminToken);
assertTest('Create employee 201 + masked PII', $newEmp['status'] === 201 && str_contains((string) ($newEmp['body']['data']['national_id_masked'] ?? ''), '*'));
$empId = (int) ($newEmp['body']['data']['id'] ?? 0);

$updEmp = req('PUT', "{$baseUrl}/employees/{$empId}", [
    'employee_code' => 'EMP-TEST-999',
    'full_name' => 'Test Karyawan Updated',
    'email' => 'smoke.test@sdmpro.id',
    'department_id' => 4,
    'position_id' => 6,
    'shift_id' => 1,
    'employment_type' => 'permanent',
    'employment_status' => 'active',
    'ptkp_status' => 'K/0',
    'join_date' => '2026-12-01',
    'base_salary' => 13000000,
], $adminToken);
assertTest('Update employee 200', $updEmp['status'] === 200 && ($updEmp['body']['data']['full_name'] ?? '') === 'Test Karyawan Updated');

// 7. Payroll Period Create -> Calculate -> Approve -> Pay
$periodRes = req('POST', "{$baseUrl}/payroll/periods", [
    'period_code' => '2026-12',
    'name' => 'Payroll Desember 2026',
    'start_date' => '2026-12-01',
    'end_date' => '2026-12-31',
    'pay_date' => '2026-12-28',
    'notes' => 'Smoke test period',
], $adminToken);
assertTest('Create payroll period 201', $periodRes['status'] === 201);
$periodId = (int) ($periodRes['body']['data']['id'] ?? 0);

$calcRes = req('POST', "{$baseUrl}/payroll/periods/{$periodId}/calculate", [], $adminToken);
assertTest('Calculate payroll period', $calcRes['status'] === 200 && ($calcRes['body']['data']['status'] ?? '') === 'calculated' && ($calcRes['body']['data']['total_employees'] ?? 0) >= 8);

$approveRes = req('POST', "{$baseUrl}/payroll/periods/{$periodId}/approve", [], $adminToken);
assertTest('Approve payroll period', $approveRes['status'] === 200 && ($approveRes['body']['data']['status'] ?? '') === 'approved');

$payRes = req('POST', "{$baseUrl}/payroll/periods/{$periodId}/pay", [], $adminToken);
assertTest('Mark payroll period paid', $payRes['status'] === 200 && ($payRes['body']['data']['status'] ?? '') === 'paid');

$runsRes = req('GET', "{$baseUrl}/payroll/runs?period_id={$periodId}", null, $adminToken);
assertTest('List payroll runs for period', $runsRes['status'] === 200 && count($runsRes['body']['data'] ?? []) >= 8);
$firstRunId = (int) ($runsRes['body']['data'][0]['id'] ?? 0);

$runDetail = req('GET', "{$baseUrl}/payroll/runs/{$firstRunId}", null, $adminToken);
assertTest('Payslip detail includes itemized earnings & deductions', $runDetail['status'] === 200 && count($runDetail['body']['data']['items'] ?? []) >= 3);

// Clean up smoke-test employee? Wait - employee has payroll_runs FK RESTRICT, which also proves referential integrity!
$delRestricted = req('DELETE', "{$baseUrl}/employees/{$empId}", null, $adminToken);
assertTest('FK integrity prevents deleting employee with payroll run (409)', $delRestricted['status'] === 409, "got {$delRestricted['status']}");

// 8. RBAC Check as Employee (ayu@sdmpro.id)
$empLogin = req('POST', "{$baseUrl}/auth/login", ['email' => 'ayu@sdmpro.id', 'password' => 'Admin123!']);
assertTest('Employee login 200', $empLogin['status'] === 200);
$empToken = $empLogin['body']['data']['access_token'] ?? '';

$forbiddenCreate = req('POST', "{$baseUrl}/employees", ['employee_code' => 'X'], $empToken);
assertTest('Employee blocked from creating employees (403)', $forbiddenCreate['status'] === 403, "got {$forbiddenCreate['status']} {$forbiddenCreate['raw']}");

$forbiddenAudit = req('GET', "{$baseUrl}/audit-logs", null, $empToken);
assertTest('Employee blocked from audit logs (403)', $forbiddenAudit['status'] === 403, "got {$forbiddenAudit['status']} {$forbiddenAudit['raw']}");

$ownPayslips = req('GET', "{$baseUrl}/payroll/runs", null, $empToken);
$allOwn = true;
foreach (($ownPayslips['body']['data'] ?? []) as $r) {
    if ((int) $r['employee_id'] !== 5) {
        $allOwn = false;
    }
}
assertTest('Employee sees ONLY own payslips', $ownPayslips['status'] === 200 && $allOwn && count($ownPayslips['body']['data'] ?? []) >= 1);

// 9. Audit Logs check as Super Admin
$auditRes = req('GET', "{$baseUrl}/audit-logs?per_page=10", null, $adminToken);
assertTest('Audit logs recorded mutations', $auditRes['status'] === 200 && count($auditRes['body']['data'] ?? []) >= 5);

echo "\nTotal Passed: {$passed}, Failed: {$failed}\n";
exit($failed > 0 ? 1 : 0);
