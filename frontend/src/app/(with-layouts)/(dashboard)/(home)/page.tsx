"use client";

import { useAuth } from "@/contexts/auth-context";
import { dashboardService } from "@/services/api/hr";
import { useQuery } from "@tanstack/react-query";
import { PendingApprovalsCard, RecentAuditCard } from "./_component/hr-dashboard/activity-cards";
import { DepartmentBreakdown } from "./_component/hr-dashboard/department-breakdown";
import { HrKpiCards } from "./_component/hr-dashboard/kpi-cards";
import { PayrollTrendChart } from "./_component/hr-dashboard/payroll-trend-chart";

export default function Home() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: async () => (await dashboardService.summary()).data,
  });

  return (
    <div className="mt-6 space-y-5">
      <div className="px-2 lg:px-6">
        <h1 className="mb-1 text-[26px] leading-8 font-semibold text-text-primary">
          Ringkasan HR &amp; Payroll
        </h1>
        <p className="text-sm leading-5 text-text-tertiary">
          Selamat datang, {user?.name}. Pantau karyawan, kehadiran, persetujuan, dan penggajian secara real-time.
        </p>
      </div>

      <div className="space-y-5 px-2 lg:px-5">
        <HrKpiCards data={data?.kpis} isLoading={isLoading} />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <PayrollTrendChart data={data?.payroll_trend ?? []} />
          </div>
          <div className="xl:col-span-5">
            <DepartmentBreakdown
              departments={data?.department_breakdown ?? []}
              totalEmployees={data?.kpis.active_employees ?? 0}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <PendingApprovalsCard items={data?.pending_approvals ?? []} />
          <RecentAuditCard logs={data?.recent_logs ?? []} />
        </div>
      </div>
    </div>
  );
}
