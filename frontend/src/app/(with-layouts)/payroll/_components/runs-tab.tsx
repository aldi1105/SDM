"use client";

import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { useAuth } from "@/contexts/auth-context";
import { payrollService } from "@/services/api/hr";
import type { PayrollRun } from "@/types/hr";
import { formatIDR } from "@/utils/format-idr";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import React, { useCallback, useMemo, useState } from "react";
import { PayslipModal } from "./payslip-modal";

export function RunsTab({ selectedPeriodId }: { selectedPeriodId?: number | null }) {
  const { hasPermission } = useAuth();
  const canViewAll = hasPermission("payroll.view");

  const [tableState, setTableState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "period_code",
    sort_dir: "desc",
  });
  const [periodFilter, setPeriodFilter] = useState(selectedPeriodId ? String(selectedPeriodId) : "");
  const [activeRunId, setActiveRunId] = useState<number | null>(null);

  const handleStateChange = useCallback((next: Partial<ServerTableState>) => {
    setTableState((prev) => ({ ...prev, ...next }));
  }, []);

  const periodsQuery = useQuery({
    queryKey: ["payroll-periods-select"],
    queryFn: async () => (await payrollService.periods.list({ per_page: 50 })).data,
    enabled: canViewAll,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["payroll-runs", tableState, periodFilter],
    queryFn: () =>
      payrollService.listRuns({
        ...tableState,
        period_id: periodFilter || undefined,
      }),
  });

  const columns = useMemo<ColumnDef<PayrollRun, unknown>[]>(
    () => [
      {
        accessorKey: "period_code",
        header: "Periode",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-text-primary">{row.original.period_name}</p>
            <p className="text-xs text-text-tertiary">{row.original.period_code}</p>
          </div>
        ),
      },
      {
        accessorKey: "full_name",
        header: "Karyawan",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-text-primary">{row.original.full_name}</p>
            <p className="text-xs text-text-tertiary">
              {row.original.employee_code} · {row.original.department_name}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "gross_salary",
        header: "Bruto",
        cell: ({ row }) => formatIDR(row.original.gross_salary),
      },
      {
        accessorKey: "total_deductions",
        header: "Potongan",
        cell: ({ row }) => (
          <span className="text-error-500">-{formatIDR(row.original.total_deductions)}</span>
        ),
      },
      {
        accessorKey: "net_salary",
        header: "Gaji Bersih",
        cell: ({ row }) => <span className="font-semibold text-primary-600">{formatIDR(row.original.net_salary)}</span>,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) => (
          <Button size="xs" appearance="outline" onPress={() => setActiveRunId(row.original.id)}>
            Slip Gaji
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <ServerDataTable
        title={canViewAll ? "Rincian Gaji Karyawan" : "Slip Gaji Saya"}
        description={
          canViewAll
            ? "Daftar kalkulasi gaji per karyawan lengkap dengan BPJS, PPh21, dan lembur"
            : "Riwayat slip gaji pribadi yang telah diproses"
        }
        columns={columns}
        data={data?.data ?? []}
        meta={data?.meta}
        isLoading={isLoading}
        state={tableState}
        onStateChange={handleStateChange}
        sortableKeys={["period_code", "full_name", "gross_salary", "total_deductions", "net_salary"]}
        searchPlaceholder="Cari nama karyawan atau periode..."
        filterSlot={
          canViewAll ? (
            <select
              aria-label="Filter periode payroll"
              value={periodFilter}
              onChange={(e) => {
                setPeriodFilter(e.target.value);
                handleStateChange({ page: 1 });
              }}
              className="rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-xs text-text-primary outline-none"
            >
              <option value="">Semua Periode</option>
              {(periodsQuery.data ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.period_code} - {p.name}
                </option>
              ))}
            </select>
          ) : null
        }
      />

      <PayslipModal runId={activeRunId} onClose={() => setActiveRunId(null)} />
    </>
  );
}
