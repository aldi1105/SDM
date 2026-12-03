"use client";

import { PermissionGuard } from "@/components/common/permission-guard";
import { SelectInputField, TextAreaField, TextInputField } from "@/components/hr/form-fields";
import { ConfirmDialog, FormModal } from "@/components/hr/form-modal";
import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { Card } from "@/components/tailgrids/core/card";
import { useAuth } from "@/contexts/auth-context";
import { ApiClientError } from "@/lib/api-client";
import { employeesService, leavesService, leaveTypesService } from "@/services/api/hr";
import type { LeaveRequest } from "@/types/hr";
import { formatDateID } from "@/utils/format-idr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

export function LeavesTab() {
  const { user, hasPermission } = useAuth();
  const qc = useQueryClient();
  const canApprove = hasPermission("leaves.approve");
  const canCreate = hasPermission("leaves.create");

  const [state, setState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "id",
    sort_dir: "desc",
  });
  const [statusFilter, setStatusFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<LeaveRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<LeaveRequest | null>(null);

  const [form, setForm] = useState({
    employee_id: "",
    leave_type_id: "1",
    start_date: new Date().toISOString().slice(0, 10),
    end_date: new Date().toISOString().slice(0, 10),
    reason: "",
  });

  const handleStateChange = useCallback((next: Partial<ServerTableState>) => {
    setState((prev) => ({ ...prev, ...next }));
  }, []);

  const { data: res, isLoading } = useQuery({
    queryKey: ["leaves", state, statusFilter],
    queryFn: () => leavesService.list({ ...state, status: statusFilter || undefined }),
  });

  const { data: balancesRes } = useQuery({
    queryKey: ["leave-balances", user?.employee_id],
    enabled: Boolean(user?.employee_id),
    queryFn: () => leavesService.balances(new Date().getFullYear(), user?.employee_id ?? undefined),
  });

  const { data: typesRes } = useQuery({
    queryKey: ["leave-types-options"],
    queryFn: () => leaveTypesService.list({ per_page: 50, is_active: 1 }),
  });

  const { data: empsRes } = useQuery({
    queryKey: ["employees-options"],
    enabled: canApprove,
    queryFn: () => employeesService.list({ per_page: 100 }),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      leavesService.create({
        employee_id: canApprove && form.employee_id ? Number(form.employee_id) : undefined,
        leave_type_id: Number(form.leave_type_id),
        start_date: form.start_date,
        end_date: form.end_date,
        reason: form.reason,
      }),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["leaves"] });
      qc.invalidateQueries({ queryKey: ["leave-balances"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
      setModalOpen(false);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal mengajukan cuti"),
  });

  const approveMutation = useMutation({
    mutationFn: (id: number) => leavesService.approve(id),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["leaves"] });
      qc.invalidateQueries({ queryKey: ["leave-balances"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menyetujui cuti"),
  });

  const rejectMutation = useMutation({
    mutationFn: () => leavesService.reject(rejectTarget!.id, rejectReason),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["leaves"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
      setRejectTarget(null);
      setRejectReason("");
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menolak cuti"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => leavesService.remove(id),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["leaves"] });
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal membatalkan cuti"),
  });

  const columns = useMemo<ColumnDef<LeaveRequest, unknown>[]>(
    () => [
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
        id: "leave_type_name",
        header: "Jenis Cuti",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-text-primary">{row.original.leave_type_name}</p>
            <p className="text-xs text-text-tertiary line-clamp-1">{row.original.reason}</p>
          </div>
        ),
      },
      {
        id: "start_date",
        header: "Periode",
        cell: ({ row }) => (
          <div className="text-xs">
            <p className="font-medium text-text-primary">
              {formatDateID(row.original.start_date)} - {formatDateID(row.original.end_date)}
            </p>
            <p className="text-text-tertiary">{row.original.total_days} hari</p>
          </div>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => (
          <div>
            <StatusBadge status={row.original.status} />
            {row.original.approver_name && (
              <p className="mt-0.5 text-[11px] text-text-tertiary">oleh {row.original.approver_name}</p>
            )}
          </div>
        ),
      },
      {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1.5">
            {canApprove && row.original.status === "pending" && (
              <>
                <Button
                  size="xs"
                  variant="success"
                  onPress={() => approveMutation.mutate(row.original.id)}
                  isDisabled={approveMutation.isPending}
                >
                  Setujui
                </Button>
                <Button
                  size="xs"
                  variant="danger"
                  appearance="outline"
                  onPress={() => setRejectTarget(row.original)}
                >
                  Tolak
                </Button>
              </>
            )}
            {row.original.status === "pending" && (
              <Button size="xs" appearance="ghost" onPress={() => setDeleteTarget(row.original)}>
                Hapus
              </Button>
            )}
          </div>
        ),
      },
    ],
    [canApprove, approveMutation],
  );

  return (
    <div className="space-y-4">
      {balancesRes?.data && balancesRes.data.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {balancesRes.data.map((b) => (
            <Card key={b.id} className="p-4">
              <p className="text-xs text-text-tertiary">{b.leave_type_name}</p>
              <p className="mt-1 text-xl font-semibold text-text-primary">
                {b.remaining_days}{" "}
                <span className="text-xs font-normal text-text-tertiary">/ {b.quota_days} hari</span>
              </p>
            </Card>
          ))}
        </div>
      )}

      <ServerDataTable
        title="Pengajuan Cuti"
        description="Pengajuan izin/cuti karyawan beserta alur persetujuan dan pemotongan kuota otomatis."
        columns={columns}
        data={res?.data ?? []}
        meta={res?.meta}
        isLoading={isLoading}
        state={state}
        onStateChange={handleStateChange}
        sortableKeys={["start_date", "total_days", "status", "created_at"]}
        searchPlaceholder="Cari karyawan, jenis cuti, alasan..."
        filterSlot={
          <select
            aria-label="Filter Status Cuti"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              handleStateChange({ page: 1 });
            }}
            className="rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-xs text-text-primary outline-none"
          >
            <option value="">Semua Status</option>
            <option value="pending">Menunggu</option>
            <option value="approved">Disetujui</option>
            <option value="rejected">Ditolak</option>
          </select>
        }
        headerActions={
          canCreate ? (
            <PermissionGuard permission="leaves.create">
              <Button
                onPress={() => {
                  setForm({
                    employee_id: String(user?.employee_id ?? empsRes?.data?.[0]?.id ?? ""),
                    leave_type_id: String(typesRes?.data?.[0]?.id ?? "1"),
                    start_date: new Date().toISOString().slice(0, 10),
                    end_date: new Date().toISOString().slice(0, 10),
                    reason: "",
                  });
                  setModalOpen(true);
                }}
              >
                + Ajukan Cuti
              </Button>
            </PermissionGuard>
          ) : null
        }
      />

      <FormModal isOpen={modalOpen} onOpenChange={setModalOpen} title="Ajukan Cuti Baru" maxWidthClass="max-w-lg">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          {canApprove && empsRes?.data && (
            <SelectInputField
              label="Karyawan"
              value={form.employee_id}
              onChange={(e) => setForm((p) => ({ ...p, employee_id: e.target.value }))}
            >
              {empsRes.data.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.employee_code} - {emp.full_name}
                </option>
              ))}
            </SelectInputField>
          )}
          <SelectInputField
            label="Jenis Cuti"
            required
            value={form.leave_type_id}
            onChange={(e) => setForm((p) => ({ ...p, leave_type_id: e.target.value }))}
          >
            {(typesRes?.data ?? []).map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.is_paid ? "Berbayar" : "Unpaid"})
              </option>
            ))}
          </SelectInputField>
          <div className="grid grid-cols-2 gap-3">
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
          </div>
          <TextAreaField
            label="Alasan / Keterangan"
            required
            value={form.reason}
            onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" appearance="outline" onPress={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" isDisabled={createMutation.isPending}>
              {createMutation.isPending ? "Mengirim..." : "Kirim Pengajuan"}
            </Button>
          </div>
        </form>
      </FormModal>

      <FormModal
        isOpen={Boolean(rejectTarget)}
        onOpenChange={(o) => !o && setRejectTarget(null)}
        title="Tolak Pengajuan Cuti"
        maxWidthClass="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            rejectMutation.mutate();
          }}
          className="space-y-4"
        >
          <TextAreaField
            label="Alasan Penolakan"
            required
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Jelaskan alasan penolakan..."
          />
          <div className="flex justify-end gap-2">
            <Button type="button" appearance="outline" onPress={() => setRejectTarget(null)}>
              Batal
            </Button>
            <Button type="submit" variant="danger" isDisabled={rejectMutation.isPending}>
              {rejectMutation.isPending ? "Memproses..." : "Tolak Pengajuan"}
            </Button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Hapus Pengajuan Cuti"
        description={`Yakin ingin menghapus pengajuan cuti dari ${deleteTarget?.full_name}?`}
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
