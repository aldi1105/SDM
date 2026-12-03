"use client";

import { PermissionGuard } from "@/components/common/permission-guard";
import { SelectInputField, TextAreaField, TextInputField } from "@/components/hr/form-fields";
import { ConfirmDialog, FormModal } from "@/components/hr/form-modal";
import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { useAuth } from "@/contexts/auth-context";
import { ApiClientError } from "@/lib/api-client";
import { departmentsService } from "@/services/api/hr";
import type { Department } from "@/types/hr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import React, { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

export function DepartmentsTab() {
  const { hasPermission } = useAuth();
  const qc = useQueryClient();
  const canManage = hasPermission("departments.manage");

  const [state, setState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "id",
    sort_dir: "asc",
  });
  const [statusFilter, setStatusFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);

  const [form, setForm] = useState({
    code: "",
    name: "",
    parent_id: "",
    description: "",
    is_active: "1",
  });

  const handleStateChange = useCallback((next: Partial<ServerTableState>) => {
    setState((prev) => ({ ...prev, ...next }));
  }, []);

  const { data: res, isLoading } = useQuery({
    queryKey: ["departments", state, statusFilter],
    queryFn: () =>
      departmentsService.list({
        ...state,
        is_active: statusFilter || undefined,
      }),
  });

  const openModal = (item: Department | null) => {
    setEditing(item);
    if (item) {
      setForm({
        code: item.code,
        name: item.name,
        parent_id: item.parent_id ? String(item.parent_id) : "",
        description: item.description ?? "",
        is_active: String(item.is_active),
      });
    } else {
      setForm({ code: "", name: "", parent_id: "", description: "", is_active: "1" });
    }
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        code: form.code,
        name: form.name,
        parent_id: form.parent_id ? Number(form.parent_id) : null,
        description: form.description || null,
        is_active: form.is_active === "1",
      };
      return editing ? departmentsService.update(editing.id, payload) : departmentsService.create(payload);
    },
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["departments"] });
      qc.invalidateQueries({ queryKey: ["departments-options"] });
      setModalOpen(false);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menyimpan departemen"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => departmentsService.remove(id),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["departments"] });
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menghapus departemen"),
  });

  const columns = useMemo<ColumnDef<Department, unknown>[]>(
    () => [
      {
        id: "code",
        header: "Kode",
        cell: ({ row }) => <span className="font-mono text-xs font-semibold text-primary-600">{row.original.code}</span>,
      },
      {
        id: "name",
        header: "Nama Departemen",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-text-primary">{row.original.name}</p>
            {row.original.description && <p className="text-xs text-text-tertiary">{row.original.description}</p>}
          </div>
        ),
      },
      {
        id: "parent_name",
        header: "Induk Unit",
        cell: ({ row }) => <span className="text-xs text-text-secondary">{row.original.parent_name || "-"}</span>,
      },
      {
        id: "employee_count",
        header: "Karyawan",
        cell: ({ row }) => <span className="font-medium text-text-primary">{row.original.employee_count ?? 0}</span>,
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
        title="Master Departemen"
        description="Struktur unit organisasi perusahaan beserta hirarki induk."
        columns={columns}
        data={res?.data ?? []}
        meta={res?.meta}
        isLoading={isLoading}
        state={state}
        onStateChange={handleStateChange}
        sortableKeys={["code", "name", "is_active"]}
        searchPlaceholder="Cari kode atau nama departemen..."
        filterSlot={
          <select
            aria-label="Filter Status Departemen"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              handleStateChange({ page: 1 });
            }}
            className="rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-xs text-text-primary outline-none"
          >
            <option value="">Semua Status</option>
            <option value="1">Aktif</option>
            <option value="0">Nonaktif</option>
          </select>
        }
        headerActions={
          <PermissionGuard permission="departments.manage">
            <Button onPress={() => openModal(null)}>+ Tambah Departemen</Button>
          </PermissionGuard>
        }
      />

      <FormModal
        isOpen={modalOpen}
        onOpenChange={setModalOpen}
        title={editing ? "Ubah Departemen" : "Tambah Departemen"}
        maxWidthClass="max-w-lg"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <TextInputField
            label="Kode Departemen"
            required
            value={form.code}
            onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
            placeholder="ENG"
          />
          <TextInputField
            label="Nama Departemen"
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <SelectInputField
            label="Departemen Induk"
            value={form.parent_id}
            onChange={(e) => setForm((p) => ({ ...p, parent_id: e.target.value }))}
          >
            <option value="">-- Tidak Ada (Root) --</option>
            {(res?.data ?? [])
              .filter((d) => d.id !== editing?.id)
              .map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
          </SelectInputField>
          <SelectInputField
            label="Status"
            value={form.is_active}
            onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.value }))}
          >
            <option value="1">Aktif</option>
            <option value="0">Nonaktif</option>
          </SelectInputField>
          <TextAreaField
            label="Deskripsi"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />
          <div className="flex justify-end gap-2 pt-2">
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
        title="Hapus Departemen"
        description={`Yakin ingin menghapus departemen ${deleteTarget?.name}?`}
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
