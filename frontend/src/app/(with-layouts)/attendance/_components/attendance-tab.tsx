"use client";

import { SelectInputField, TextInputField } from "@/components/hr/form-fields";
import { ConfirmDialog, FormModal } from "@/components/hr/form-modal";
import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { ApiClientError } from "@/lib/api-client";
import { attendanceService, employeesService, shiftsService } from "@/services/api/hr";
import type { AttendanceRecord } from "@/types/hr";
import { formatDateID, formatDateTimeID, formatMinutesToHours } from "@/utils/format-idr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import React, { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

export function AttendanceTab({ canManage, canViewAll }: { canManage: boolean; canViewAll: boolean }) {
  const qc = useQueryClient();
  const [tableState, setTableState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "attendance_date",
    sort_dir: "desc",
  });
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AttendanceRecord | null>(null);
  const [deleting, setDeleting] = useState<AttendanceRecord | null>(null);

  const [form, setForm] = useState({
    employee_id: "",
    shift_id: "",
    attendance_date: new Date().toISOString().slice(0, 10),
    clock_in: "08:30",
    clock_out: "17:30",
    status: "present",
    notes: "",
  });

  const handleStateChange = useCallback((next: Partial<ServerTableState>) => {
    setTableState((prev) => ({ ...prev, ...next }));
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["attendance-list", tableState, statusFilter, dateFrom, dateTo],
    queryFn: () =>
      attendanceService.list({
        ...tableState,
        status: statusFilter || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
      }),
  });

  const employeesQuery = useQuery({
    queryKey: ["employees-select"],
    queryFn: async () => (await employeesService.list({ per_page: 100 })).data,
    enabled: canManage && canViewAll,
  });

  const shiftsQuery = useQuery({
    queryKey: ["shifts-select"],
    queryFn: async () => (await shiftsService.list({ per_page: 100 })).data,
    enabled: canManage,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editing) {
        return attendanceService.update(editing.id, {
          shift_id: form.shift_id ? Number(form.shift_id) : undefined,
          clock_in: form.clock_in || null,
          clock_out: form.clock_out || null,
          status: form.status,
          notes: form.notes || null,
        });
      }
      return attendanceService.create({
        employee_id: Number(form.employee_id),
        shift_id: form.shift_id ? Number(form.shift_id) : undefined,
        attendance_date: form.attendance_date,
        clock_in: form.clock_in || null,
        clock_out: form.clock_out || null,
        status: form.status,
        notes: form.notes || null,
      });
    },
    onSuccess: (res) => {
      toast.success(res.message);
      setModalOpen(false);
      void qc.invalidateQueries({ queryKey: ["attendance-list"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal menyimpan absensi");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => attendanceService.remove(id),
    onSuccess: () => {
      toast.success("Data absensi berhasil dihapus");
      setDeleting(null);
      void qc.invalidateQueries({ queryKey: ["attendance-list"] });
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal menghapus absensi");
    },
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      employee_id: String(employeesQuery.data?.[0]?.id ?? ""),
      shift_id: String(shiftsQuery.data?.[0]?.id ?? ""),
      attendance_date: new Date().toISOString().slice(0, 10),
      clock_in: "08:30",
      clock_out: "17:30",
      status: "present",
      notes: "",
    });
    setModalOpen(true);
  };

  const openEdit = (rec: AttendanceRecord) => {
    setEditing(rec);
    setForm({
      employee_id: String(rec.employee_id),
      shift_id: String(rec.shift_id),
      attendance_date: rec.attendance_date,
      clock_in: rec.clock_in ? rec.clock_in.slice(11, 16) : "",
      clock_out: rec.clock_out ? rec.clock_out.slice(11, 16) : "",
      status: rec.status,
      notes: rec.notes ?? "",
    });
    setModalOpen(true);
  };

  const columns = useMemo<ColumnDef<AttendanceRecord, unknown>[]>(
    () => [
      {
        accessorKey: "attendance_date",
        header: "Tanggal",
        cell: ({ row }) => formatDateID(row.original.attendance_date),
      },
      {
        accessorKey: "full_name",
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
        accessorKey: "clock_in",
        header: "Masuk / Pulang",
        cell: ({ row }) => (
          <div className="text-xs">
            <p>In: {row.original.clock_in ? formatDateTimeID(row.original.clock_in) : "-"}</p>
            <p className="text-text-tertiary">
              Out: {row.original.clock_out ? formatDateTimeID(row.original.clock_out) : "-"}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "work_minutes",
        header: "Durasi & Telat",
        cell: ({ row }) => (
          <div className="text-xs">
            <p>{formatMinutesToHours(row.original.work_minutes)}</p>
            {row.original.late_minutes > 0 && (
              <p className="text-warning-500">Telat {row.original.late_minutes} mnt</p>
            )}
          </div>
        ),
      },
      { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusBadge status={row.original.status} /> },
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
        title="Riwayat Kehadiran"
        description={canViewAll ? "Monitoring absensi seluruh karyawan" : "Riwayat kehadiran pribadi"}
        columns={columns}
        data={data?.data ?? []}
        meta={data?.meta}
        isLoading={isLoading}
        state={tableState}
        onStateChange={handleStateChange}
        sortableKeys={["attendance_date", "full_name", "status", "late_minutes", "work_minutes"]}
        searchPlaceholder="Cari nama atau NIK karyawan..."
        filterSlot={
          <>
            <select
              aria-label="Filter status absensi"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                handleStateChange({ page: 1 });
              }}
              className="rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-xs text-text-primary outline-none"
            >
              <option value="">Semua Status</option>
              <option value="present">Hadir</option>
              <option value="late">Terlambat</option>
              <option value="remote">Remote / WFH</option>
              <option value="absent">Alpa</option>
              <option value="leave">Cuti</option>
            </select>
            <input
              type="date"
              aria-label="Dari tanggal"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                handleStateChange({ page: 1 });
              }}
              className="rounded-lg border border-card-border bg-input-background px-2.5 py-1.5 text-xs text-text-primary outline-none"
            />
            <input
              type="date"
              aria-label="Sampai tanggal"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                handleStateChange({ page: 1 });
              }}
              className="rounded-lg border border-card-border bg-input-background px-2.5 py-1.5 text-xs text-text-primary outline-none"
            />
          </>
        }
        headerActions={
          canManage ? (
            <Button size="sm" onPress={openCreate}>
              + Input Absensi
            </Button>
          ) : null
        }
      />

      <FormModal
        isOpen={modalOpen}
        onOpenChange={setModalOpen}
        title={editing ? "Koreksi Data Absensi" : "Input Absensi Manual"}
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
          {!editing && (
            <SelectInputField
              label="Karyawan"
              required
              value={form.employee_id}
              onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
            >
              {(employeesQuery.data ?? []).map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.employee_code} - {emp.full_name}
                </option>
              ))}
            </SelectInputField>
          )}
          <SelectInputField
            label="Shift"
            value={form.shift_id}
            onChange={(e) => setForm({ ...form, shift_id: e.target.value })}
          >
            {(shiftsQuery.data ?? []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </SelectInputField>
          {!editing && (
            <TextInputField
              label="Tanggal"
              type="date"
              required
              value={form.attendance_date}
              onChange={(e) => setForm({ ...form, attendance_date: e.target.value })}
            />
          )}
          <SelectInputField
            label="Status Kehadiran"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="present">Hadir</option>
            <option value="late">Terlambat</option>
            <option value="remote">Remote / WFH</option>
            <option value="absent">Alpa</option>
            <option value="leave">Cuti</option>
            <option value="holiday">Libur</option>
          </SelectInputField>
          <TextInputField
            label="Jam Masuk (HH:MM)"
            type="time"
            value={form.clock_in}
            onChange={(e) => setForm({ ...form, clock_in: e.target.value })}
          />
          <TextInputField
            label="Jam Pulang (HH:MM)"
            type="time"
            value={form.clock_out}
            onChange={(e) => setForm({ ...form, clock_out: e.target.value })}
          />
          <TextInputField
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
        title="Hapus Data Absensi"
        description={`Yakin ingin menghapus absensi ${deleting?.full_name} tanggal ${deleting?.attendance_date}?`}
        confirmLabel="Hapus"
        isPending={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting.id)}
      />
    </>
  );
}
