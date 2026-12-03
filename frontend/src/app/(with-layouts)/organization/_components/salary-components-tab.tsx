"use client";

import { PermissionGuard } from "@/components/common/permission-guard";
import { SelectInputField, TextInputField } from "@/components/hr/form-fields";
import { ConfirmDialog, FormModal } from "@/components/hr/form-modal";
import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { useAuth } from "@/contexts/auth-context";
import { ApiClientError } from "@/lib/api-client";
import { salaryComponentsService } from "@/services/api/hr";
import type { SalaryComponent } from "@/types/hr";
import { formatIDR } from "@/utils/format-idr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

export function SalaryComponentsTab() {
  const { hasPermission } = useAuth();
  const qc = useQueryClient();
  const canManage = hasPermission("salary_components.manage");

  const [state, setState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "id",
    sort_dir: "asc",
  });
  const [typeFilter, setTypeFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SalaryComponent | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SalaryComponent | null>(null);

  const [form, setForm] = useState({
    code: "",
    name: "",
    type: "earning",
    calculation_type: "fixed",
    default_amount: "500000",
    is_taxable: true,
    is_default: true,
    is_active: true,
  });

  const handleStateChange = useCallback((next: Partial<ServerTableState>) => {
    setState((prev) => ({ ...prev, ...next }));
  }, []);

  const { data: res, isLoading } = useQuery({
    queryKey: ["salary-components", state, typeFilter],
    queryFn: () => salaryComponentsService.list({ ...state, type: typeFilter || undefined }),
  });

  const openModal = (item: SalaryComponent | null) => {
    setEditing(item);
    if (item) {
      setForm({
        code: item.code,
        name: item.name,
        type: item.type,
        calculation_type: item.calculation_type,
        default_amount: String(item.default_amount),
        is_taxable: Boolean(item.is_taxable),
        is_default: Boolean(item.is_default),
        is_active: Boolean(item.is_active),
      });
    } else {
      setForm({
        code: "",
        name: "",
        type: "earning",
        calculation_type: "fixed",
        default_amount: "500000",
        is_taxable: true,
        is_default: false,
        is_active: true,
      });
    }
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = { ...form, default_amount: Number(form.default_amount) };
      return editing
        ? salaryComponentsService.update(editing.id, payload)
        : salaryComponentsService.create(payload);
    },
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["salary-components"] });
      setModalOpen(false);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menyimpan komponen"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => salaryComponentsService.remove(id),
    onSuccess: (r) => {
      toast.success(r.message);
      qc.invalidateQueries({ queryKey: ["salary-components"] });
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(err instanceof ApiClientError ? err.message : "Gagal menghapus komponen"),
  });

  const columns = useMemo<ColumnDef<SalaryComponent, unknown>[]>(
    () => [
      {
        id: "code",
        header: "Kode",
        cell: ({ row }) => <span className="font-mono text-xs font-semibold text-primary-600">{row.original.code}</span>,
      },
      {
        id: "name",
        header: "Nama Komponen",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-text-primary">{row.original.name}</p>
            <p className="text-xs text-text-tertiary">
              {row.original.is_default ? "Otomatis diterapkan (Default)" : "Penugasan manual"} ·{" "}
              {row.original.is_taxable ? "Kena PPh21" : "Non-Pajak"}
            </p>
          </div>
        ),
      },
      {
        id: "type",
        header: "Jenis",
        cell: ({ row }) => <StatusBadge status={row.original.type} />,
      },
      {
        id: "default_amount",
        header: "Nilai Default",
        cell: ({ row }) => (
          <span className="font-medium text-text-primary">
            {row.original.calculation_type === "percentage_of_base"
              ? `${row.original.default_amount}% gaji pokok`
              : formatIDR(row.original.default_amount)}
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
        title="Master Komponen Gaji"
        description="Aturan tunjangan dan potongan yang digunakan oleh mesin kalkulasi Payroll."
        columns={columns}
        data={res?.data ?? []}
        meta={res?.meta}
        isLoading={isLoading}
        state={state}
        onStateChange={handleStateChange}
        sortableKeys={["code", "name", "type", "default_amount"]}
        searchPlaceholder="Cari kode atau nama komponen..."
        filterSlot={
          <select
            aria-label="Filter Jenis Komponen"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              handleStateChange({ page: 1 });
            }}
            className="rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-xs text-text-primary outline-none"
          >
            <option value="">Semua Jenis</option>
            <option value="earning">Pendapatan (Earning)</option>
            <option value="deduction">Potongan (Deduction)</option>
          </select>
        }
        headerActions={
          <PermissionGuard permission="salary_components.manage">
            <Button onPress={() => openModal(null)}>+ Tambah Komponen</Button>
          </PermissionGuard>
        }
      />

      <FormModal
        isOpen={modalOpen}
        onOpenChange={setModalOpen}
        title={editing ? "Ubah Komponen Gaji" : "Tambah Komponen Gaji"}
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
            label="Kode"
            required
            value={form.code}
            onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
            placeholder="ALW-MED"
          />
          <SelectInputField
            label="Jenis"
            value={form.type}
            onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
          >
            <option value="earning">Pendapatan (Tunjangan)</option>
            <option value="deduction">Potongan</option>
          </SelectInputField>
          <TextInputField
            label="Nama Komponen"
            required
            className="sm:col-span-2"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <SelectInputField
            label="Metode Hitung"
            value={form.calculation_type}
            onChange={(e) => setForm((p) => ({ ...p, calculation_type: e.target.value }))}
          >
            <option value="fixed">Nominal Tetap (IDR)</option>
            <option value="percentage_of_base">Persentase Gaji Pokok (%)</option>
          </SelectInputField>
          <TextInputField
            label={form.calculation_type === "percentage_of_base" ? "Persentase (%)" : "Nominal Default (IDR)"}
            type="number"
            step="0.01"
            min={0}
            required
            value={form.default_amount}
            onChange={(e) => setForm((p) => ({ ...p, default_amount: e.target.value }))}
          />
          <div className="flex flex-wrap gap-4 sm:col-span-2">
            <label className="flex items-center gap-2 text-xs text-text-primary">
              <input
                type="checkbox"
                checked={form.is_default}
                onChange={(e) => setForm((p) => ({ ...p, is_default: e.target.checked }))}
              />
              Terapkan ke semua karyawan aktif (Default)
            </label>
            <label className="flex items-center gap-2 text-xs text-text-primary">
              <input
                type="checkbox"
                checked={form.is_taxable}
                onChange={(e) => setForm((p) => ({ ...p, is_taxable: e.target.checked }))}
              />
              Objek Pajak (PPh21)
            </label>
            <label className="flex items-center gap-2 text-xs text-text-primary">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
              />
              Aktif
            </label>
          </div>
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
        title="Hapus Komponen Gaji"
        description={`Yakin ingin menghapus komponen ${deleteTarget?.name}?`}
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
