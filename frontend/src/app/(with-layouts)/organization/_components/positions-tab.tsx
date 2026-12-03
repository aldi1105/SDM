"use client";

import { PermissionGuard } from "@/components/common/permission-guard";
import { SelectInputField, TextInputField } from "@/components/hr/form-fields";
import { ConfirmDialog, FormModal } from "@/components/hr/form-modal";
import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { useAuth } from "@/contexts/auth-context";
import { ApiClientError } from "@/lib/api-client";
import { departmentsService, positionsService } from "@/services/api/hr";
import type { Position } from "@/types/hr";
import { formatIDR } from "@/utils/format-idr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

export function PositionsTab() {
  const { hasPermission } = useAuth();
  const qc = useQueryClient();
  const canManage = hasPermission("positions.manage");

  const [state, setState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "id",
    sort_dir: "asc",
  });
  const [deptFilter, setDeptFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Position | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Position | null>(null);

  const [form, setForm] = useState({
    department_id: "",
    code: "",
    title: "",
    level: "Staff",
    min_salary: "7000000",
    max_salary: "12000000",
    is_active: "1",
  });

  const handleStateChange = useCallback((next: Partial<ServerTableState>) => {
    setState((prev) => ({ ...prev, ...next }));
  }, []);

  const { data: res, isLoading } = useQuery({
    queryKey: ["positions", state, deptFilter],
    queryFn: () => positionsService.list({ ...state, department_id: deptFilter || undefined }),
  });

  const { data: departmentsRes } = useQuery({
    queryKey: ["departments-options"],
    queryFn: () => departmentsService.list({ per_page: 100 }),
  });

  const openModal = (item: Position | null) => {
    setEditing(item);
    if (item) {
      setForm({
        department_id: item.department_id ? String(item.department_id) : "",
        code: item.code,
        title: item.title,
        level: item.level,
        min_salary: String(item.min_salary),
        max_salary: String(item.max_salary),
        is_active: String(item.is_active),
      });
    } else {
      setForm({
        department_id: "",
        code: "",
        title: "",
        level: "Staff",
        min_salary: "7000000",
        max_salary: "12000000",
        is_active: "1",
      });
    }
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        department_id: form.department_id ? Number(form.department_id) : null,
        code: form.code,
        title: form.title,
        level: form.level,
        min_salary: Number(form.min_salary),
        max_salary: Number(form.max_salary),
        is_active: form.is_active === "1",
      };
      return editing ? positionsService.update(editing.id, payload) : positionsService.create(payload);
    },
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["positions"] });
      qc.invalidateQueries({ queryKey: ["positions-options"] });
      setModalOpen(false);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menyimpan jabatan"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => positionsService.remove(id),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["positions"] });
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menghapus jabatan"),
  });

  const columns = useMemo<ColumnDef<Position, unknown>[]>(
    () => [
      {
        id: "code",
        header: "Kode",
        cell: ({ row }) => <span className="font-mono text-xs font-semibold text-primary-600">{row.original.code}</span>,
      },
      {
        id: "title",
        header: "Jabatan",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-text-primary">{row.original.title}</p>
            <p className="text-xs text-text-tertiary">{row.original.department_name || "Lintas Departemen"}</p>
          </div>
        ),
      },
      {
        id: "level",
        header: "Level",
        cell: ({ row }) => <span className="text-xs font-medium text-text-secondary">{row.original.level}</span>,
      },
      {
        id: "min_salary",
        header: "Rentang Gaji",
        cell: ({ row }) => (
          <span className="text-xs text-text-primary">
            {formatIDR(row.original.min_salary)} - {formatIDR(row.original.max_salary)}
          </span>
        ),
      },
      {
        id: "is_active",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.is_active} />,
      },
      {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) =>
          canManage ? (
            <div className="flex gap-1.5">
              <Button size="xs" appearance="ghost" onPress={() => openModal(row.original)}>
                Ubah
              </Button>
              <Button size="xs" variant="danger" appearance="ghost" onPress={() => setDeleteTarget(row.original)}>
                Hapus
              </Button>
            </div>
          ) : null,
      },
    ],
    [canManage],
  );

  return (
    <div className="space-y-4">
      <ServerDataTable
        title="Master Jabatan (Positions)"
        description="Daftar posisi, level grade, dan standar rentang gaji pokok."
        columns={columns}
        data={res?.data ?? []}
        meta={res?.meta}
        isLoading={isLoading}
        state={state}
        onStateChange={handleStateChange}
        sortableKeys={["code", "title", "level", "min_salary"]}
        searchPlaceholder="Cari kode atau judul jabatan..."
        filterSlot={
          <select
            aria-label="Filter Departemen Jabatan"
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              handleStateChange({ page: 1 });
            }}
            className="rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-xs text-text-primary outline-none"
          >
            <option value="">Semua Departemen</option>
            {(departmentsRes?.data ?? []).map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        }
        headerActions={
          <PermissionGuard permission="positions.manage">
            <Button onPress={() => openModal(null)}>+ Tambah Jabatan</Button>
          </PermissionGuard>
        }
      />

      <FormModal
        isOpen={modalOpen}
        onOpenChange={setModalOpen}
        title={editing ? "Ubah Jabatan" : "Tambah Jabatan"}
        maxWidthClass="max-w-lg"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <TextInputField
            label="Kode Jabatan"
            required
            value={form.code}
            onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
          />
          <TextInputField
            label="Level"
            required
            value={form.level}
            onChange={(e) => setForm((p) => ({ ...p, level: e.target.value }))}
          />
          <TextInputField
            label="Nama Jabatan"
            required
            className="sm:col-span-2"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          />
          <SelectInputField
            label="Departemen"
            className="sm:col-span-2"
            value={form.department_id}
            onChange={(e) => setForm((p) => ({ ...p, department_id: e.target.value }))}
          >
            <option value="">-- Lintas Departemen --</option>
            {(departmentsRes?.data ?? []).map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </SelectInputField>
          <TextInputField
            label="Gaji Minimum (IDR)"
            type="number"
            min={0}
            required
            value={form.min_salary}
            onChange={(e) => setForm((p) => ({ ...p, min_salary: e.target.value }))}
          />
          <TextInputField
            label="Gaji Maksimum (IDR)"
            type="number"
            min={0}
            required
            value={form.max_salary}
            onChange={(e) => setForm((p) => ({ ...p, max_salary: e.target.value }))}
          />
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <Button type="button" appearance="outline" onPress={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" isDisabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Hapus Jabatan"
        description={`Yakin ingin menghapus jabatan ${deleteTarget?.title}?`}
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
