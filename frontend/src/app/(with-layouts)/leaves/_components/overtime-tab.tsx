"use client";

import { PermissionGuard } from "@/components/common/permission-guard";
import { SelectInputField, TextAreaField, TextInputField } from "@/components/hr/form-fields";
import { ConfirmDialog, FormModal } from "@/components/hr/form-modal";
import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { useAuth } from "@/contexts/auth-context";
import { ApiClientError } from "@/lib/api-client";
import { employeesService, overtimeService } from "@/services/api/hr";
import type { OvertimeRequest } from "@/types/hr";
import { formatDateID } from "@/utils/format-idr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

export function OvertimeTab() {
  const { user, hasPermission } = useAuth();
  const qc = useQueryClient();
  const canApprove = hasPermission("overtime.approve");
  const canCreate = hasPermission("overtime.create");

  const [state, setState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "overtime_date",
    sort_dir: "desc",
  });
  const [statusFilter, setStatusFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<OvertimeRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<OvertimeRequest | null>(null);

  const [form, setForm] = useState({
    employee_id: "",
    overtime_date: new Date().toISOString().slice(0, 10),
    start_time: "18:00",
    end_time: "20:30",
    multiplier: "1.5",
    reason: "",
  });

  const handleStateChange = useCallback((next: Partial<ServerTableState>) => {
    setState((prev) => ({ ...prev, ...next }));
  }, []);

  const { data: res, isLoading } = useQuery({
    queryKey: ["overtime", state, statusFilter],
    queryFn: () => overtimeService.list({ ...state, status: statusFilter || undefined }),
  });

  const { data: empsRes } = useQuery({
    queryKey: ["employees-options"],
    enabled: canApprove,
    queryFn: () => employeesService.list({ per_page: 100 }),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      overtimeService.create({
        employee_id: canApprove && form.employee_id ? Number(form.employee_id) : undefined,
        overtime_date: form.overtime_date,
        start_time: form.start_time,
        end_time: form.end_time,
        multiplier: Number(form.multiplier),
        reason: form.reason,
      }),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["overtime"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
      setModalOpen(false);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal mengajukan lembur"),
  });

  const approveMutation = useMutation({
    mutationFn: (id: number) => overtimeService.approve(id),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["overtime"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menyetujui lembur"),
  });

  const rejectMutation = useMutation({
    mutationFn: () => overtimeService.reject(rejectTarget!.id, rejectReason),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["overtime"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
      setRejectTarget(null);
      setRejectReason("");
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menolak lembur"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => overtimeService.remove(id),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["overtime"] });
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menghapus lembur"),
  });

  const columns = useMemo<ColumnDef<OvertimeRequest, unknown>[]>(
    () => [
      {
        id: "overtime_date",
        header: "Tanggal",
        cell: ({ row }) => (
          <div className="text-xs">
            <p className="font-medium text-text-primary">{formatDateID(row.original.overtime_date)}</p>
            <p className="text-text-tertiary">
              {row.original.start_time.slice(0, 5)} - {row.original.end_time.slice(0, 5)}
            </p>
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
        id: "hours",
        header: "Durasi & Pengali",
        cell: ({ row }) => (
          <div className="text-xs">
            <p className="font-semibold text-text-primary">{row.original.hours} jam</p>
            <p className="text-text-tertiary">Multiplier {row.original.multiplier}x</p>
          </div>
        ),
      },
      {
        id: "reason",
        header: "Aktivitas",
        cell: ({ row }) => <p className="max-w-xs truncate text-xs text-text-secondary">{row.original.reason}</p>,
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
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
      <ServerDataTable
        title="Pengajuan Lembur (Overtime)"
        description="Lembur yang disetujui otomatis dihitung ke dalam upah lembur pada periode Payroll."
        columns={columns}
        data={res?.data ?? []}
        meta={res?.meta}
        isLoading={isLoading}
        state={state}
        onStateChange={handleStateChange}
        sortableKeys={["overtime_date", "hours", "status"]}
        searchPlaceholder="Cari karyawan atau aktivitas lembur..."
        filterSlot={
          <select
            aria-label="Filter Status Lembur"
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
            <PermissionGuard permission="overtime.create">
              <Button
                onPress={() => {
                  setForm({
                    employee_id: String(user?.employee_id ?? empsRes?.data?.[0]?.id ?? ""),
                    overtime_date: new Date().toISOString().slice(0, 10),
                    start_time: "18:00",
                    end_time: "20:30",
                    multiplier: "1.5",
                    reason: "",
                  });
                  setModalOpen(true);
                }}
              >
                + Ajukan Lembur
              </Button>
            </PermissionGuard>
          ) : null
        }
      />

      <FormModal isOpen={modalOpen} onOpenChange={setModalOpen} title="Ajukan Lembur Baru" maxWidthClass="max-w-lg">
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
          <div className="grid grid-cols-2 gap-3">
            <TextInputField
              label="Tanggal Lembur"
              type="date"
              required
              value={form.overtime_date}
              onChange={(e) => setForm((p) => ({ ...p, overtime_date: e.target.value }))}
            />
            <SelectInputField
              label="Pengali (Multiplier)"
              value={form.multiplier}
              onChange={(e) => setForm((p) => ({ ...p, multiplier: e.target.value }))}
            >
              <option value="1.5">1.5x (Hari Kerja)</option>
              <option value="2.0">2.0x (Akhir Pekan / Libur)</option>
            </SelectInputField>
            <TextInputField
              label="Jam Mulai"
              type="time"
              required
              value={form.start_time}
              onChange={(e) => setForm((p) => ({ ...p, start_time: e.target.value }))}
            />
            <TextInputField
              label="Jam Selesai"
              type="time"
              required
              value={form.end_time}
              onChange={(e) => setForm((p) => ({ ...p, end_time: e.target.value }))}
            />
          </div>
          <TextAreaField
            label="Uraian Pekerjaan Lembur"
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
        title="Tolak Pengajuan Lembur"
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
          />
          <div className="flex justify-end gap-2">
            <Button type="button" appearance="outline" onPress={() => setRejectTarget(null)}>
              Batal
            </Button>
            <Button type="submit" variant="danger" isDisabled={rejectMutation.isPending}>
              {rejectMutation.isPending ? "Memproses..." : "Tolak Lembur"}
            </Button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Hapus Pengajuan Lembur"
        description={`Yakin ingin menghapus pengajuan lembur dari ${deleteTarget?.full_name}?`}
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
