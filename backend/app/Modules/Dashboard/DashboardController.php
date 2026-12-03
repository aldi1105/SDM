<?php
declare(strict_types=1);

namespace App\Modules\Dashboard;

use App\Core\BaseController;
use App\Core\Database;
use App\Core\Request;
use PDO;

final class DashboardController extends BaseController
{
    public function summary(Request $request): never
    {
        $pdo = Database::connection();

        // KPI 1: Active employees & total
        $empStats = $pdo->query(
            "SELECT
                COUNT(*) AS total_employees,
                SUM(CASE WHEN employment_status = 'active' THEN 1 ELSE 0 END) AS active_employees,
                SUM(CASE WHEN employment_type = 'probation' THEN 1 ELSE 0 END) AS probation_employees,
                COALESCE(SUM(CASE WHEN employment_status = 'active' THEN base_salary ELSE 0 END), 0) AS total_base_payroll
             FROM employees"
        )->fetch();

        // KPI 2: Latest payroll period
        $latestPayroll = $pdo->query(
            "SELECT id, period_code, name, status, total_employees, total_gross, total_deductions, total_net, pay_date
             FROM payroll_periods
             ORDER BY start_date DESC
             LIMIT 1"
        )->fetch();

        // KPI 3: Pending approvals (leaves + overtime)
        $pendingLeaves = (int) $pdo->query("SELECT COUNT(*) FROM leave_requests WHERE status = 'pending'")->fetchColumn();
        $pendingOvertime = (int) $pdo->query("SELECT COUNT(*) FROM overtime_requests WHERE status = 'pending'")->fetchColumn();

        // KPI 4: Latest attendance day stats
        $latestAttDate = $pdo->query("SELECT MAX(attendance_date) FROM attendance_records")->fetchColumn();
        $attSummary = [
            'date' => $latestAttDate ?: date('Y-m-d'),
            'present_count' => 0,
            'late_count' => 0,
            'absent_count' => 0,
        ];
        if ($latestAttDate) {
            $attStmt = $pdo->prepare(
                "SELECT
                    SUM(CASE WHEN status IN ('present','remote','late') THEN 1 ELSE 0 END) AS present_count,
                    SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late_count,
                    SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) AS absent_count
                 FROM attendance_records WHERE attendance_date = :dt"
            );
            $attStmt->execute(['dt' => $latestAttDate]);
            $row = $attStmt->fetch();
            if ($row) {
                $attSummary['present_count'] = (int) $row['present_count'];
                $attSummary['late_count'] = (int) $row['late_count'];
                $attSummary['absent_count'] = (int) $row['absent_count'];
            }
        }

        // Payroll monthly trend (last 6 periods)
        $payrollTrend = $pdo->query(
            "SELECT period_code, name, total_gross, total_deductions, total_net, status
             FROM payroll_periods
             ORDER BY start_date ASC
             LIMIT 12"
        )->fetchAll();

        // Department headcount breakdown
        $deptBreakdown = $pdo->query(
            "SELECT d.id, d.code, d.name,
                    COUNT(e.id) AS employee_count,
                    COALESCE(SUM(e.base_salary), 0) AS total_base_salary
             FROM departments d
             LEFT JOIN employees e ON e.department_id = d.id AND e.employment_status = 'active'
             WHERE d.is_active = 1
             GROUP BY d.id, d.code, d.name
             ORDER BY employee_count DESC"
        )->fetchAll();

        // Pending approval items (latest 5)
        $pendingItems = $pdo->query(
            "SELECT 'leave' AS kind, lr.id, e.full_name, e.employee_code, lt.name AS title,
                    CONCAT(lr.start_date, ' s/d ', lr.end_date, ' (', lr.total_days, ' hari)') AS detail,
                    lr.created_at
             FROM leave_requests lr
             INNER JOIN employees e ON e.id = lr.employee_id
             INNER JOIN leave_types lt ON lt.id = lr.leave_type_id
             WHERE lr.status = 'pending'
             UNION ALL
             SELECT 'overtime' AS kind, ot.id, e.full_name, e.employee_code, 'Lembur' AS title,
                    CONCAT(ot.overtime_date, ' (', ot.hours, ' jam)') AS detail,
                    ot.created_at
             FROM overtime_requests ot
             INNER JOIN employees e ON e.id = ot.employee_id
             WHERE ot.status = 'pending'
             ORDER BY created_at DESC
             LIMIT 6"
        )->fetchAll();

        // Recent audit activity (only if user has audit_logs.view or show summary for admins)
        $recentLogs = [];
        if ($request->hasPermission('audit_logs.view')) {
            $recentLogs = $pdo->query(
                "SELECT id, user_email, module, action, description, created_at
                 FROM audit_logs
                 ORDER BY id DESC
                 LIMIT 6"
            )->fetchAll();
        }

        $this->ok([
            'kpis' => [
                'total_employees' => (int) ($empStats['total_employees'] ?? 0),
                'active_employees' => (int) ($empStats['active_employees'] ?? 0),
                'probation_employees' => (int) ($empStats['probation_employees'] ?? 0),
                'total_base_payroll' => (float) ($empStats['total_base_payroll'] ?? 0),
                'pending_leaves' => $pendingLeaves,
                'pending_overtime' => $pendingOvertime,
                'pending_approvals' => $pendingLeaves + $pendingOvertime,
                'latest_payroll' => $latestPayroll ?: null,
                'attendance' => $attSummary,
            ],
            'payroll_trend' => array_map(static fn ($r) => [
                'period_code' => $r['period_code'],
                'name' => $r['name'],
                'total_gross' => (float) $r['total_gross'],
                'total_deductions' => (float) $r['total_deductions'],
                'total_net' => (float) $r['total_net'],
                'status' => $r['status'],
            ], $payrollTrend),
            'department_breakdown' => array_map(static fn ($r) => [
                'id' => (int) $r['id'],
                'code' => $r['code'],
                'name' => $r['name'],
                'employee_count' => (int) $r['employee_count'],
                'total_base_salary' => (float) $r['total_base_salary'],
            ], $deptBreakdown),
            'pending_approvals' => $pendingItems,
            'recent_logs' => $recentLogs,
        ], 'Dashboard summary retrieved');
    }
}
