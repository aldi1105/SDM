"use client";

import { SelectInputField, TextInputField } from "@/components/hr/form-fields";
import { ConfirmDialog, FormModal } from "@/components/hr/form-modal";
import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { ApiClientError } from "@/lib/api-client";
import { shiftsService } from "@/services/api/hr";
import type { Shift } from "@/types/hr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import React, { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

export function ShiftsTab({ canManage }: { canManage: boolean }) {
  const qc = useQueryClient();
  const [tableState, setTableState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "id",
    sort_dir: "asc",
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Shift | null>(null);
  const [deleting, setDeleting] = useState<Shift | null>(null);

  const [form, setForm] = useState({
    code: "",
    name: "",
    start_time: "08:30",
    end_time: "17:30",
    grace_minutes: "15",
    break_minutes: "60",
    is_active: "1",
  });

  const handleStateChange = useCallback((next: Partial<ServerTableState>) => {
    setTableState((prev) => ({ ...prev, ...next }));
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["shifts-list", tableState],
    queryFn: () => shiftsService.list(tableState),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        code: form.code,
        name: form.name,
        start_time: form.start_time,
        end_time: form.end_time,
        grace_minutes: Number(form.grace_minutes),
        break_minutes: Number(form.break_minutes),
        is_active: form.is_active === "1",
      };
      return editing ? shiftsService.update(editing.id, payload) : shiftsService.create(payload);
    },
    onSuccess: (res) => {
      toast.success(res.message);
      setModalOpen(false);
      void qc.invalidateQueries({ queryKey: ["shifts-list"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal menyimpan shift");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => shiftsService.remove(id),
    onSuccess: () => {
      toast.success("Shift berhasil dihapus");
      setDeleting(null);
      void qc.invalidateQueries({ queryKey: ["shifts-list"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal menghapus shift");
    },
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      code: "",
      name: "",
      start_time: "08:30",
      end_time: "17:30",
      grace_minutes: "15",
      break_minutes: "60",
      is_active: "1",
    });
    setModalOpen(true);
  };

  const openEdit = (s: Shift) => {
    setEditing(s);
    setForm({
      code: s.code,
      name: s.name,
      start_time: s.start_time.slice(0, 5),
      end_time: s.end_time.slice(0, 5),
      grace_minutes: String(s.grace_minutes),
      break_minutes: String(s.break_minutes),
      is_active: String(s.is_active),
    });
    setModalOpen(true);
  };

  const columns = useMemo<ColumnDef<Shift, unknown>[]>(
    () => [
      { accessorKey: "code", header: "Kode", cell: ({ row }) => <span className="font-semibold">{row.original.code}</span> },
      { accessorKey: "name", header: "Nama Shift" },
      { accessorKey: "start_time", header: "Jam Kerja", cell: ({ row }) => `${row.original.start_time} - ${row.original.end_time}` },
      { accessorKey: "grace_minutes", header: "Toleransi", cell: ({ row }) => `${row.original.grace_minutes} menit` },
      { accessorKey: "break_minutes", header: "Istirahat", cell: ({ row }) => `${row.original.break_minutes} menit` },
      { accessorKey: "is_active", header: "Status", cell: ({ row }) => <StatusBadge status={row.original.is_active} /> },
      {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) =>
          canManage ? (
            <div className="flex items-center gap-1.5">
              <Button size="xs" appearance="outline" onPress={() => openEdit(row.original)}>
                Ubah
              </Button>
              <Button size="xs" variant="danger" appearance="outline" onPress={() => setDeleting(row.original)}>
                Hapus
              </Button>
            </div>
          ) : null,
      },
    ],
    [canManage],
  );

  return (
    <>
      <ServerDataTable
        title="Pengaturan Shift Kerja"
        description="Definisi jam masuk, jam pulang, toleransi keterlambatan, dan durasi istirahat"
        columns={columns}
        data={data?.data ?? []}
        meta={data?.meta}
        isLoading={isLoading}
        state={tableState}
        onStateChange={handleStateChange}
        sortableKeys={["code", "name", "start_time"]}
        searchPlaceholder="Cari shift..."
        headerActions={
          canManage ? (
            <Button size="sm" onPress={openCreate}>
              + Tambah Shift
            </Button>
          ) : null
        }
      />

      <FormModal
        isOpen={modalOpen}
        onOpenChange={setModalOpen}
        title={editing ? "Ubah Shift" : "Tambah Shift"}
        footer={
          <>
            <Button appearance="outline" onPress={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button onPress={() => saveMutation.mutate()} isDisabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextInputField
            label="Kode Shift"
            required
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
          />
          <TextInputField
            label="Nama Shift"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <TextInputField
            label="Jam Masuk"
            type="time"
            required
            value={form.start_time}
            onChange={(e) => setForm({ ...form, start_time: e.target.value })}
          />
          <TextInputField
            label="Jam Pulang"
            type="time"
            required
            value={form.end_time}
            onChange={(e) => setForm({ ...form, end_time: e.target.value })}
          />
          <TextInputField
            label="Toleransi Terlambat (menit)"
            type="number"
            required
            value={form.grace_minutes}
            onChange={(e) => setForm({ ...form, grace_minutes: e.target.value })}
          />
          <TextInputField
            label="Durasi Istirahat (menit)"
            type="number"
            required
            value={form.break_minutes}
            onChange={(e) => setForm({ ...form, break_minutes: e.target.value })}
          />
          <SelectInputField
            label="Status"
            value={form.is_active}
            onChange={(e) => setForm({ ...form, is_active: e.target.value })}
          >
            <option value="1">Aktif</option>
            <option value="0">Nonaktif</option>
          </SelectInputField>
        </div>
      </FormModal>

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Hapus Shift"
        description={`Yakin ingin menghapus shift ${deleting?.name}?`}
        confirmLabel="Hapus"
        isPending={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
      />
    </>
  );
}
