"use client";

import { TextAreaField, TextInputField } from "@/components/hr/form-fields";
import { ConfirmDialog, FormModal } from "@/components/hr/form-modal";
import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { useAuth } from "@/contexts/auth-context";
import { ApiClientError } from "@/lib/api-client";
import { payrollService } from "@/services/api/hr";
import type { PayrollPeriod } from "@/types/hr";
import { formatDateID, formatIDR } from "@/utils/format-idr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import React, { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

export function PeriodsTab({ onInspectPeriod }: { onInspectPeriod: (periodId: number) => void }) {
  const { hasPermission } = useAuth();
  const qc = useQueryClient();
  const canCreate = hasPermission("payroll.create");
  const canCalculate = hasPermission("payroll.calculate");
  const canApprove = hasPermission("payroll.approve");
  const canPay = hasPermission("payroll.pay");

  const [tableState, setTableState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "start_date",
    sort_dir: "desc",
  });
  const [statusFilter, setStatusFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<PayrollPeriod | null>(null);

  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

  const [form, setForm] = useState({
    period_code: ym,
    name: `Payroll ${ym}`,
    start_date: `${ym}-01`,
    end_date: `${ym}-${String(lastDay).padStart(2, "0")}`,
    pay_date: `${ym}-28`,
    notes: "",
  });

  const handleStateChange = useCallback((next: Partial<ServerTableState>) => {
    setTableState((prev) => ({ ...prev, ...next }));
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["payroll-periods", tableState, statusFilter],
    queryFn: () =>
      payrollService.periods.list({
        ...tableState,
        status: statusFilter || undefined,
      }),
  });

  const invalidatePayroll = () => {
    void qc.invalidateQueries({ queryKey: ["payroll-periods"] });
    void qc.invalidateQueries({ queryKey: ["payroll-runs"] });
    void qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
  };

  const createMutation = useMutation({
    mutationFn: () => payrollService.periods.create(form),
    onSuccess: (res) => {
      toast.success(res.message);
      setModalOpen(false);
      invalidatePayroll();
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal membuat periode payroll");
    },
  });

  const calcMutation = useMutation({
    mutationFn: (id: number) => payrollService.calculate(id),
    onSuccess: (res) => {
      toast.success(res.message);
      invalidatePayroll();
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal menghitung payroll");
    },
  });

  const approveMutation = useMutation({
    mutationFn: (id: number) => payrollService.approve(id),
    onSuccess: (res) => {
      toast.success(res.message);
      invalidatePayroll();
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal menyetujui payroll");
    },
  });

  const payMutation = useMutation({
    mutationFn: (id: number) => payrollService.pay(id),
    onSuccess: (res) => {
      toast.success(res.message);
      invalidatePayroll();
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal mencatat pembayaran");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => payrollService.periods.remove(id),
    onSuccess: () => {
      toast.success("Periode payroll dihapus");
      setDeleting(null);
      invalidatePayroll();
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal menghapus periode");
    },
  });

  const columns = useMemo<ColumnDef<PayrollPeriod, unknown>[]>(
    () => [
      {
        accessorKey: "period_code",
        header: "Periode",
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-text-primary">{row.original.name}</p>
            <p className="text-xs text-text-tertiary">
              {row.original.period_code} · Bayar: {formatDateID(row.original.pay_date)}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "total_employees",
        header: "Karyawan",
        cell: ({ row }) => `${row.original.total_employees} orang`,
      },
      {
        accessorKey: "total_gross",
        header: "Total Bruto",
        cell: ({ row }) => formatIDR(row.original.total_gross),
      },
      {
        accessorKey: "total_net",
        header: "Total Bersih (Net)",
        cell: ({ row }) => <span className="font-semibold">{formatIDR(row.original.total_net)}</span>,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: "actions",
        header: "Workflow & Aksi",
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="flex flex-wrap items-center gap-1.5">
              {canCalculate && (p.status === "draft" || p.status === "calculated") && (
                <Button
                  size="xs"
                  onPress={() => calcMutation.mutate(p.id)}
                  isDisabled={calcMutation.isPending}
                >
                  {p.status === "calculated" ? "Hitung Ulang" : "Hitung Gaji"}
                </Button>
              )}
              {canApprove && p.status === "calculated" && (
                <Button
                  size="xs"
                  variant="success"
                  onPress={() => approveMutation.mutate(p.id)}
                  isDisabled={approveMutation.isPending}
                >
                  Approve
                </Button>
              )}
              {canPay && p.status === "approved" && (
                <Button
                  size="xs"
                  variant="success"
                  onPress={() => payMutation.mutate(p.id)}
                  isDisabled={payMutation.isPending}
                >
                  Tandai Bayar
                </Button>
              )}
              {p.total_employees > 0 && (
                <Button size="xs" appearance="outline" onPress={() => onInspectPeriod(p.id)}>
                  Rincian
                </Button>
              )}
              {canCreate && (p.status === "draft" || p.status === "calculated") && (
                <Button size="xs" variant="danger" appearance="outline" onPress={() => setDeleting(p)}>
                  Hapus
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    [canCalculate, canApprove, canPay, canCreate, calcMutation, approveMutation, payMutation, onInspectPeriod],
  );

  return (
    <>
      <ServerDataTable
        title="Periode Penggajian"
        description="Siklus payroll: Draft -> Hitung Gaji -> Approve -> Tandai Dibayar"
        columns={columns}
        data={data?.data ?? []}
        meta={data?.meta}
        isLoading={isLoading}
        state={tableState}
        onStateChange={handleStateChange}
        sortableKeys={["period_code", "start_date", "pay_date", "total_net", "status"]}
        searchPlaceholder="Cari kode atau nama periode..."
        filterSlot={
          <select
            aria-label="Filter status periode"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              handleStateChange({ page: 1 });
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
          canCreate ? (
            <Button size="sm" onPress={() => setModalOpen(true)}>
              + Buat Periode Payroll
            </Button>
          ) : null
        }
      />

      <FormModal
        isOpen={modalOpen}
        onOpenChange={setModalOpen}
        title="Buat Periode Payroll Baru"
        footer={
          <>
            <Button appearance="outline" onPress={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button onPress={() => createMutation.mutate()} isDisabled={createMutation.isPending}>
              {createMutation.isPending ? "Menyimpan..." : "Buat Periode"}
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextInputField
            label="Kode Periode (YYYY-MM)"
            required
            value={form.period_code}
            onChange={(e) => setForm({ ...form, period_code: e.target.value })}
          />
          <TextInputField
            label="Nama Periode"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <TextInputField
            label="Tanggal Mulai"
            type="date"
            required
            value={form.start_date}
            onChange={(e) => setForm({ ...form, start_date: e.target.value })}
          />
          <TextInputField
            label="Tanggal Akhir"
            type="date"
            required
            value={form.end_date}
            onChange={(e) => setForm({ ...form, end_date: e.target.value })}
          />
          <TextInputField
            label="Tanggal Pembayaran"
            type="date"
            required
            value={form.pay_date}
            onChange={(e) => setForm({ ...form, pay_date: e.target.value })}
          />
          <TextAreaField
            label="Catatan"
            className="sm:col-span-2"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Hapus Periode Payroll"
        description={`Yakin ingin menghapus periode ${deleting?.name}?`}
        confirmLabel="Hapus"
        isPending={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
      />
    </>
  );
}
