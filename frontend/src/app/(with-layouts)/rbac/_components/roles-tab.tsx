"use client";

import { TextAreaField, TextInputField } from "@/components/hr/form-fields";
import { ConfirmDialog, FormModal } from "@/components/hr/form-modal";
import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { Badge } from "@/components/tailgrids/core/badge";
import { Button } from "@/components/tailgrids/core/button";
import { ApiClientError } from "@/lib/api-client";
import { rolesService } from "@/services/api/hr";
import type { Permission, Role } from "@/types/hr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

export function RolesTab() {
  const qc = useQueryClient();
  const [state, setState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "id",
    sort_dir: "asc",
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Role | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);

  const [form, setForm] = useState<{
    code: string;
    name: string;
    description: string;
    permission_ids: number[];
  }>({
    code: "",
    name: "",
    description: "",
    permission_ids: [],
  });

  const handleStateChange = useCallback((next: Partial<ServerTableState>) => {
    setState((prev) => ({ ...prev, ...next }));
  }, []);

  const { data: res, isLoading } = useQuery({
    queryKey: ["roles", state],
    queryFn: () => rolesService.list(state),
  });

  const { data: permsRes } = useQuery({
    queryKey: ["permissions-catalog"],
    queryFn: () => rolesService.permissions(),
  });

  const groupedPermissions = useMemo(() => {
    const groups: Record<string, Permission[]> = {};
    for (const p of permsRes?.data ?? []) {
      if (!groups[p.module]) groups[p.module] = [];
      groups[p.module].push(p);
    }
    return groups;
  }, [permsRes?.data]);

  const openModal = (role: Role | null) => {
    setEditing(role);
    if (role) {
      setForm({
        code: role.code,
        name: role.name,
        description: role.description ?? "",
        permission_ids: role.permission_ids ?? [],
      });
    } else {
      setForm({ code: "", name: "", description: "", permission_ids: [] });
    }
    setModalOpen(true);
  };

  const togglePermission = (id: number) => {
    setForm((prev) => ({
      ...prev,
      permission_ids: prev.permission_ids.includes(id)
        ? prev.permission_ids.filter((x) => x !== id)
        : [...prev.permission_ids, id],
    }));
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      editing ? rolesService.update(editing.id, form) : rolesService.create(form),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["roles"] });
      qc.invalidateQueries({ queryKey: ["roles-options"] });
      setModalOpen(false);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menyimpan role"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => rolesService.remove(id),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["roles"] });
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menghapus role"),
  });

  const columns = useMemo<ColumnDef<Role, unknown>[]>(
    () => [
      {
        id: "code",
        header: "Kode",
        cell: ({ row }) => <span className="font-mono text-xs font-semibold text-primary-600">{row.original.code}</span>,
      },
      {
        id: "name",
        header: "Nama Role",
        cell: ({ row }) => (
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-text-primary">{row.original.name}</span>
              {row.original.is_system === 1 && (
                <Badge size="sm" color="blue">
                  Sistem
                </Badge>
              )}
            </div>
            <p className="text-xs text-text-tertiary">{row.original.description || "-"}</p>
          </div>
        ),
      },
      {
        id: "permission_count",
        header: "Hak Akses",
        cell: ({ row }) => <span className="font-medium">{row.original.permission_count ?? 0} izin</span>,
      },
      {
        id: "user_count",
        header: "Pengguna",
        cell: ({ row }) => <span>{row.original.user_count ?? 0} akun</span>,
      },
      {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) => (
          <div className="flex gap-1.5">
            <Button size="xs" appearance="ghost" onPress={() => openModal(row.original)}>
              Atur Hak Akses
            </Button>
            {row.original.is_system !== 1 && (
              <Button size="xs" variant="danger" appearance="ghost" onPress={() => setDeleteTarget(row.original)}>
                Hapus
              </Button>
            )}
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-4">
      <ServerDataTable
        title="Role & Matriks Permission"
        description="Atur peran dan daftar izin granular per modul."
        columns={columns}
        data={res?.data ?? []}
        meta={res?.meta}
        isLoading={isLoading}
        state={state}
        onStateChange={handleStateChange}
        sortableKeys={["code", "name"]}
        searchPlaceholder="Cari nama atau kode role..."
        headerActions={<Button onPress={() => openModal(null)}>+ Tambah Role</Button>}
      />

      <FormModal
        isOpen={modalOpen}
        onOpenChange={setModalOpen}
        title={editing ? `Atur Role: ${editing.name}` : "Tambah Role Baru"}
        maxWidthClass="max-w-3xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextInputField
              label="Kode Role"
              required
              disabled={editing?.is_system === 1}
              value={form.code}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
              placeholder="finance_auditor"
            />
            <TextInputField
              label="Nama Role"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
            <TextAreaField
              label="Deskripsi"
              className="sm:col-span-2"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-text-primary">
                Matriks Permission ({form.permission_ids.length} dipilih)
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="xs"
                  appearance="outline"
                  onPress={() =>
                    setForm((p) => ({
                      ...p,
                      permission_ids: (permsRes?.data ?? []).map((x) => x.id),
                    }))
                  }
                >
                  Pilih Semua
                </Button>
                <Button
                  type="button"
                  size="xs"
                  appearance="outline"
                  onPress={() => setForm((p) => ({ ...p, permission_ids: [] }))}
                >
                  Kosongkan
                </Button>
              </div>
            </div>

            <div className="grid max-h-72 grid-cols-1 gap-3 overflow-y-auto rounded-xl border border-card-border p-3 md:grid-cols-2">
              {Object.entries(groupedPermissions).map(([moduleName, perms]) => (
                <div key={moduleName} className="rounded-lg border border-card-border bg-background-gray-primary p-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary-600">
                    {moduleName}
                  </p>
                  <div className="space-y-1.5">
                    {perms.map((perm) => (
                      <label key={perm.id} className="flex items-start gap-2 text-xs text-text-primary cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.permission_ids.includes(perm.id)}
                          onChange={() => togglePermission(perm.id)}
                          className="mt-0.5"
                        />
                        <span>
                          <span className="font-mono text-[11px] font-medium">{perm.code}</span>
                          <span className="block text-[11px] text-text-tertiary">{perm.description}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" appearance="outline" onPress={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" isDisabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Menyimpan..." : "Simpan Role"}
            </Button>
          </div>
        </form>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Hapus Role"
        description={`Yakin ingin menghapus role ${deleteTarget?.name}?`}
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
