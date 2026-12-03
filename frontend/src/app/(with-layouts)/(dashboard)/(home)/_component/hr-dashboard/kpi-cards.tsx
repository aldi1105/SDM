"use client";

import { Card } from "@/components/tailgrids/core/card";
import { Skeleton } from "@/components/tailgrids/core/skeleton";
import type { DashboardSummary } from "@/types/hr";
import { formatIDR } from "@/utils/format-idr";
import Link from "next/link";

export function HrKpiCards({
  data,
  isLoading,
}: {
  data?: DashboardSummary["kpis"];
  isLoading: boolean;
}) {
  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="space-y-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-36" />
            <Skeleton className="h-3 w-40" />
          </Card>
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: "Karyawan Aktif",
      value: `${data.active_employees} / ${data.total_employees}`,
      sub: `${data.probation_employees} masa percobaan (probation)`,
      href: "/employees",
    },
    {
      label: "Payroll Terakhir",
      value: data.latest_payroll ? formatIDR(data.latest_payroll.total_net) : formatIDR(data.total_base_payroll),
      sub: data.latest_payroll
        ? `${data.latest_payroll.name} (${data.latest_payroll.status})`
        : "Estimasi gaji pokok aktif",
      href: "/payroll",
    },
    {
      label: "Kehadiran Terbaru",
      value: `${data.attendance.present_count} Hadir`,
      sub: `${data.attendance.late_count} terlambat · ${data.attendance.absent_count} alpa (${data.attendance.date})`,
      href: "/attendance",
    },
    {
      label: "Persetujuan Tertunda",
      value: String(data.pending_approvals),
      sub: `${data.pending_leaves} pengajuan cuti · ${data.pending_overtime} lembur`,
      href: "/leaves",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((c) => (
        <Link key={c.label} href={c.href} className="block transition-transform hover:-translate-y-0.5">
          <Card className="h-full">
            <p className="text-xs font-medium text-text-tertiary">{c.label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-text-primary">{c.value}</p>
            <p className="mt-1.5 text-xs text-text-secondary">{c.sub}</p>
          </Card>
        </Link>
      ))}
    </div>
  );
}
