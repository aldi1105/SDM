"use client";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/tailgrids/core/card";
import { Progress } from "@/components/tailgrids/core/progress";
import type { DashboardSummary } from "@/types/hr";
import { formatIDR } from "@/utils/format-idr";

export function DepartmentBreakdown({
  departments,
  totalEmployees,
}: {
  departments: DashboardSummary["department_breakdown"];
  totalEmployees: number;
}) {
  return (
    <Card>
      <CardHeader className="mb-4">
        <div>
          <CardTitle>Distribusi Departemen</CardTitle>
          <CardDescription className="text-xs">
            Jumlah karyawan aktif &amp; beban gaji pokok per unit kerja
          </CardDescription>
        </div>
      </CardHeader>

      <div className="space-y-4">
        {departments.map((dept) => {
          const pct = totalEmployees > 0 ? Math.round((dept.employee_count / totalEmployees) * 100) : 0;
          return (
            <div key={dept.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-text-primary">
                  {dept.name}{" "}
                  <span className="text-text-tertiary">({dept.code})</span>
                </span>
                <span className="text-text-secondary">
                  {dept.employee_count} org · {formatIDR(dept.total_base_salary)}
                </span>
              </div>
              <Progress progress={pct} />
            </div>
          );
        })}
      </div>
    </Card>
  );
}
