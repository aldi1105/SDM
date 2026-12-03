"use client";

import { PermissionGuard } from "@/components/common/permission-guard";
import { TextAreaField, TextInputField } from "@/components/hr/form-fields";
import { ConfirmDialog, FormModal } from "@/components/hr/form-modal";
import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { useAuth } from "@/contexts/auth-context";
import { ApiClientError } from "@/lib/api-client";
import { payrollService } from "@/services/api/hr";
import type { PayrollPeriod, PayrollRun } from "@/types/hr";
import { formatDateID, formatIDR } from "@/utils/format-idr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { PayslipModal } from "./_components/payslip-modal";
import { SettingsTab } from "./_components/settings-tab";

export default function PayrollPage() {
  const { hasPermission } = useAuth();
  const qc = useQueryClient();
  const canViewAll = hasPermission("payroll.view");
  const canCreate = hasPermission("payroll.create");
  const canCalculate = hasPermission("payroll.calculate");
  const canApprove = hasPermission("payroll.approve");
  const canPay = hasPermission("payroll.pay");

  const [periodState, setPeriodState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "start_date",
    sort_dir: "desc",
  });
  const [periodStatusFilter, setPeriodStatusFilter] = useState("");
  const [selectedPeriodId, setSelectedPeriodId] = useState<number | null>(null);

  const [runState, setRunState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "period_code",
    sort_dir: "desc",
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [deletePeriod, setDeletePeriod] = useState<PayrollPeriod | null>(null);
  const [selectedRunId, setSelectedRunId] = useState<number | null>(null);

  const [form, setForm] = useState({
    period_code: "2026-12",
    name: "Payroll Desember 2026",
    start_date: "2026-12-01",
    end_date: "2026-12-31",
    pay_date: "2026-12-28",
    notes: "",
  });

  const handlePeriodState = useCallback((next: Partial<ServerTableState>) => {
    setPeriodState((p) => ({ ...p, ...next }));
  }, []);

  const handleRunState = useCallback((next: Partial<ServerTableState>) => {
    setRunState((p) => ({ ...p, ...next }));
  }, []);

  const { data: periodsRes, isLoading: periodsLoading } = useQuery({
    queryKey: ["payroll-periods", periodState, periodStatusFilter],
    enabled: canViewAll,
    queryFn: () =>
      payrollService.periods.list({
        ...periodState,
        status: periodStatusFilter || undefined,
      }),
  });

  const { data: runsRes, isLoading: runsLoading } = useQuery({
    queryKey: ["payroll-runs", runState, selectedPeriodId],
    queryFn: () =>
      payrollService.listRuns({
        ...runState,
        period_id: selectedPeriodId || undefined,
      }),
  });

  const createMutation = useMutation({
    mutationFn: () => payrollService.periods.create(form),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["payroll-periods"] });
      setSelectedPeriodId(r.data.id);
      setCreateOpen(false);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal membuat periode"),
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: number; action: "calculate" | "approve" | "pay" }) => {
      if (action === "calculate") return payrollService.calculate(id);
      if (action === "approve") return payrollService.approve(id);
      return payrollService.pay(id);
    },
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["payroll-periods"] });
      qc.invalidateQueries({ queryKey: ["payroll-runs"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Aksi payroll gagal"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => payrollService.periods.remove(id),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["payroll-periods"] });
      if (selectedPeriodId === deletePeriod?.id) setSelectedPeriodId(null);
      setDeletePeriod(null);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menghapus periode"),
  });

  const periodColumns = useMemo<ColumnDef<PayrollPeriod, unknown>[]>(
    () => [
      {
        id: "period_code",
        header: "Periode",
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => {
              setSelectedPeriodId(row.original.id);
              handleRunState({ page: 1 });
            }}
            className="text-left"
          >
            <p className="font-semibold text-primary-500 hover:underline">{row.original.name}</p>
            <p className="text-xs text-text-tertiary">
              {row.original.period_code} · Bayar {formatDateID(row.original.pay_date)}
            </p>
          </button>
        ),
      },
      {
        id: "total_employees",
        header: "Karyawan",
        cell: ({ row }) => <span className="font-medium text-text-primary">{row.original.total_employees}</span>,
      },
      {
        id: "total_net",
        header: "Total Net Payroll",
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-text-primary">{formatIDR(row.original.total_net)}</p>
            <p className="text-xs text-text-tertiary">Kotor: {formatIDR(row.original.total_gross)}</p>
          </div>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: "actions",
        header: "Aksi Workflow",
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="flex flex-wrap gap-1.5">
              <Button
                size="xs"
                appearance="outline"
                onPress={() => {
                  setSelectedPeriodId(p.id);
                  handleRunState({ page: 1 });
                }}
              >
                Rincian
              </Button>
              {canCalculate && (p.status === "draft" || p.status === "calculated") && (
                <Button
                  size="xs"
                  onPress={() => actionMutation.mutate({ id: p.id, action: "calculate" })}
                  isDisabled={actionMutation.isPending}
                >
                  {p.status === "draft" ? "Hitung Gaji" : "Hitung Ulang"}
                </Button>
              )}
              {canApprove && p.status === "calculated" && (
                <Button
                  size="xs"
                  variant="success"
                  onPress={() => actionMutation.mutate({ id: p.id, action: "approve" })}
                  isDisabled={actionMutation.isPending}
                >
                  Setujui
                </Button>
              )}
              {canPay && p.status === "approved" && (
                <Button
                  size="xs"
                  variant="success"
                  onPress={() => actionMutation.mutate({ id: p.id, action: "pay" })}
                  isDisabled={actionMutation.isPending}
                >
                  Tandai Dibayar
                </Button>
              )}
              {canCreate && (p.status === "draft" || p.status === "calculated") && (
                <Button size="xs" variant="danger" appearance="ghost" onPress={() => setDeletePeriod(p)}>
                  Hapus
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    [canCalculate, canApprove, canPay, canCreate, actionMutation, handleRunState],
  );

  const runColumns = useMemo<ColumnDef<PayrollRun, unknown>[]>(
    () => [
      {
        id: "period_code",
        header: "Periode",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-text-primary">{row.original.period_name}</p>
            <p className="text-xs text-text-tertiary">{row.original.period_code}</p>
          </div>
        ),
      },
      {
        id: "full_name",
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
        id: "gross_salary",
        header: "Pendapatan Kotor",
        cell: ({ row }) => <span className="text-xs font-medium">{formatIDR(row.original.gross_salary)}</span>,
      },
      {
        id: "total_deductions",
        header: "Total Potongan",
        cell: ({ row }) => <span className="text-xs text-error-500">-{formatIDR(row.original.total_deductions)}</span>,
      },
      {
        id: "net_salary",
        header: "Take Home Pay",
        cell: ({ row }) => <span className="font-semibold text-primary-600">{formatIDR(row.original.net_salary)}</span>,
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: "actions",
        header: "Slip",
        cell: ({ row }) => (
          <Button size="xs" appearance="outline" onPress={() => setSelectedRunId(row.original.id)}>
            Lihat Slip
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <div className="mt-6 space-y-6 px-2 lg:px-6">
      <div>
        <h1 className="text-2xl font-semibold text-text-primary">Penggajian &amp; Slip Gaji</h1>
        <p className="text-sm text-text-tertiary">
          {canViewAll
            ? "Kelola periode payroll, jalankan kalkulasi otomatis (BPJS, PPh21, lembur, absensi), persetujuan, dan slip gaji."
            : "Lihat riwayat dan rincian slip gaji resmi Anda."}
        </p>
      </div>

      {canViewAll && <SettingsTab />}

      {canViewAll && (
        <ServerDataTable
          title="Periode Penggajian"
          description="Pilih periode untuk melihat daftar slip gaji karyawan atau jalankan workflow kalkulasi."
          columns={periodColumns}
          data={periodsRes?.data ?? []}
          meta={periodsRes?.meta}
          isLoading={periodsLoading}
          state={periodState}
          onStateChange={handlePeriodState}
          sortableKeys={["period_code", "start_date", "pay_date", "total_net", "status"]}
          searchPlaceholder="Cari kode atau nama periode..."
          filterSlot={
            <select
              aria-label="Filter Status Periode"
              value={periodStatusFilter}
              onChange={(e) => {
                setPeriodStatusFilter(e.target.value);
                handlePeriodState({ page: 1 });
              }}
              className="rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-xs text-text-primary outline-none"
            >
              <option value="">Semua Status</option>
              <option value="draft">Draft</option>
              <option value="calculated">Terkalkulasi</option>
              <option value="approved">Disetujui</option>
              <option value="paid">Dibayarkan</option>
            </select>
          }
          headerActions={
            <PermissionGuard permission="payroll.create">
              <Button onPress={() => setCreateOpen(true)}>+ Buat Periode Payroll</Button>
            </PermissionGuard>
          }
        />
      )}

      <ServerDataTable
        title={selectedPeriodId ? `Slip Gaji Periode #${selectedPeriodId}` : "Daftar Slip Gaji"}
        description="Klik 'Lihat Slip' untuk melihat rincian penerimaan, potongan BPJS/PPh21, dan mencetak slip gaji."
        columns={runColumns}
        data={runsRes?.data ?? []}
        meta={runsRes?.meta}
        isLoading={runsLoading}
        state={runState}
        onStateChange={handleRunState}
        sortableKeys={["period_code", "full_name", "gross_salary", "net_salary"]}
        searchPlaceholder="Cari nama karyawan atau periode..."
        filterSlot={
          selectedPeriodId ? (
            <Button size="xs" appearance="outline" onPress={() => setSelectedPeriodId(null)}>
              Tampilkan Semua Periode
            </Button>
          ) : null
        }
      />

      <FormModal isOpen={createOpen} onOpenChange={setCreateOpen} title="Buat Periode Payroll Baru" maxWidthClass="max-w-lg">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <TextInputField
            label="Kode Periode"
            required
            value={form.period_code}
            onChange={(e) => setForm((p) => ({ ...p, period_code: e.target.value }))}
            placeholder="2026-12"
          />
          <TextInputField
            label="Tanggal Pembayaran"
            type="date"
            required
            value={form.pay_date}
            onChange={(e) => setForm((p) => ({ ...p, pay_date: e.target.value }))}
          />
          <TextInputField
            label="Nama Periode"
            required
            className="sm:col-span-2"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <TextInputField
            label="Tanggal Mulai"
            type="date"
            required
            value={form.start_date}
            onChange={(e) => setForm((p) => ({ ...p, start_date: e.target.value }))}
          />
          <TextInputField
            label="Tanggal Selesai"
            type="date"
            required
            value={form.end_date}
            onChange={(e) => setForm((p) => ({ ...p, end_date: e.target.value }))}
          />
          <TextAreaField
            label="Catatan"
            className="sm:col-span-2"
            value={form.notes}
            onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
          />
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <Button type="button" appearance="outline" onPress={() => setCreateOpen(false)}>
              Batal
            </Button>
            <Button type="submit" isDisabled={createMutation.isPending}>
              {createMutation.isPending ? "Menyimpan..." : "Buat Periode"}
            </Button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(deletePeriod)}
        onOpenChange={(o) => !o && setDeletePeriod(null)}
        title="Hapus Periode Payroll"
        description={`Yakin ingin menghapus periode ${deletePeriod?.name}?`}
        isPending={deleteMutation.isPending}
        onConfirm={() => deletePeriod && deleteMutation.mutate(deletePeriod.id)}
      />

      <PayslipModal runId={selectedRunId} onClose={() => setSelectedRunId(null)} />
    </div>
  );
}
