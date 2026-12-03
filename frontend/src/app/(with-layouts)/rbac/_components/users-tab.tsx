"use client";

import { SelectInputField, TextInputField } from "@/components/hr/form-fields";
import { ConfirmDialog, FormModal } from "@/components/hr/form-modal";
import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { ApiClientError } from "@/lib/api-client";
import { rolesService, usersService } from "@/services/api/hr";
import type { UserAccount } from "@/types/hr";
import { formatDateTimeID } from "@/utils/format-idr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

export function UsersTab() {
  const qc = useQueryClient();
  const [state, setState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "id",
    sort_dir: "desc",
  });
  const [roleFilter, setRoleFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<UserAccount | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserAccount | null>(null);

  const [form, setForm] = useState({
    role_id: "5",
    name: "",
    email: "",
    username: "",
    password: "",
    is_active: "1",
  });

  const handleStateChange = useCallback((next: Partial<ServerTableState>) => {
    setState((prev) => ({ ...prev, ...next }));
  }, []);

  const { data: res, isLoading } = useQuery({
    queryKey: ["users", state, roleFilter],
    queryFn: () => usersService.list({ ...state, role_id: roleFilter || undefined }),
  });

  const { data: rolesRes } = useQuery({
    queryKey: ["roles-options"],
    queryFn: () => rolesService.list({ per_page: 100 }),
  });

  const openModal = (u: UserAccount | null) => {
    setEditing(u);
    if (u) {
      setForm({
        role_id: String(u.role_id),
        name: u.name,
        email: u.email,
        username: u.username,
        password: "",
        is_active: String(u.is_active),
      });
    } else {
      setForm({
        role_id: String(rolesRes?.data?.[0]?.id ?? "5"),
        name: "",
        email: "",
        username: "",
        password: "",
        is_active: "1",
      });
    }
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload: Record<string, unknown> = {
        role_id: Number(form.role_id),
        name: form.name,
        email: form.email,
        username: form.username,
        is_active: form.is_active === "1",
      };
      if (form.password.trim() !== "") {
        payload.password = form.password;
      }
      return editing ? usersService.update(editing.id, payload) : usersService.create(payload);
    },
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["users"] });
      setModalOpen(false);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menyimpan pengguna"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => usersService.remove(id),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["users"] });
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menghapus pengguna"),
  });

  const columns = useMemo<ColumnDef<UserAccount, unknown>[]>(
    () => [
      {
        id: "name",
        header: "Pengguna",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-text-primary">{row.original.name}</p>
            <p className="text-xs text-text-tertiary">
              @{row.original.username} · {row.original.email}
            </p>
          </div>
        ),
      },
      {
        id: "role_name",
        header: "Role",
        cell: ({ row }) => <span className="text-xs font-semibold text-primary-600">{row.original.role_name}</span>,
      },
      {
        id: "employee_code",
        header: "Karyawan Tertaut",
        cell: ({ row }) => <span className="text-xs">{row.original.employee_code || "-"}</span>,
      },
      {
        id: "last_login_at",
        header: "Login Terakhir",
        cell: ({ row }) => <span className="text-xs text-text-tertiary">{formatDateTimeID(row.original.last_login_at)}</span>,
      },
      {
        id: "is_active",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.is_active} />,
      },
      {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) => (
          <div className="flex gap-1.5">
            <Button size="xs" appearance="ghost" onPress={() => openModal(row.original)}>
              Ubah
            </Button>
            <Button size="xs" variant="danger" appearance="ghost" onPress={() => setDeleteTarget(row.original)}>
              Hapus
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-4">
      <ServerDataTable
        title="Manajemen Akun Pengguna"
        description="Kelola akun login, penetapan role RBAC, dan status aktivasi."
        columns={columns}
        data={res?.data ?? []}
        meta={res?.meta}
        isLoading={isLoading}
        state={state}
        onStateChange={handleStateChange}
        sortableKeys={["name", "email", "role_name", "is_active", "last_login_at"]}
        searchPlaceholder="Cari nama, username, atau email..."
        filterSlot={
          <select
            aria-label="Filter Role Pengguna"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              handleStateChange({ page: 1 });
            }}
            className="rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-xs text-text-primary outline-none"
          >
            <option value="">Semua Role</option>
            {(rolesRes?.data ?? []).map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        }
        headerActions={<Button onPress={() => openModal(null)}>+ Tambah Pengguna</Button>}
      />

      <FormModal
        isOpen={modalOpen}
        onOpenChange={setModalOpen}
        title={editing ? "Ubah Pengguna" : "Tambah Pengguna Baru"}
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
            label="Nama Lengkap"
            required
            className="sm:col-span-2"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <TextInputField
            label="Email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          />
          <TextInputField
            label="Username"
            required
            value={form.username}
            onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
          />
          <SelectInputField
            label="Role RBAC"
            required
            value={form.role_id}
            onChange={(e) => setForm((p) => ({ ...p, role_id: e.target.value }))}
          >
            {(rolesRes?.data ?? []).map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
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
          <TextInputField
            label={editing ? "Kata Sandi Baru (Opsional)" : "Kata Sandi"}
            type="password"
            required={!editing}
            minLength={8}
            className="sm:col-span-2"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
            placeholder={editing ? "Kosongkan jika tidak mengubah kata sandi" : "Minimal 8 karakter"}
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
        title="Hapus Pengguna"
        description={`Yakin ingin menghapus pengguna ${deleteTarget?.email}?`}
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
