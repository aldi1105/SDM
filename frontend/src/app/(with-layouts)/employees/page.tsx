"use client";

import { PermissionGuard } from "@/components/common/permission-guard";
import { ConfirmDialog } from "@/components/hr/form-modal";
import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { useAuth } from "@/contexts/auth-context";
import { ApiClientError } from "@/lib/api-client";
import {
  departmentsService,
  employeesService,
  positionsService,
  shiftsService,
} from "@/services/api/hr";
import type { Employee } from "@/types/hr";
import { formatDateID, formatIDR } from "@/utils/format-idr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { EmployeeDetailModal } from "./_components/employee-detail-modal";
import { EmployeeFormModal } from "./_components/employee-form-modal";

export default function EmployeesPage() {
  const { hasPermission } = useAuth();
  const qc = useQueryClient();

  const [tableState, setTableState] = useState<ServerTableState>({
    page: 1,
    per_page: 10,
    search: "",
    sort_by: "id",
    sort_dir: "desc",
  });
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [detailEmployeeId, setDetailEmployeeId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);

  const handleTableChange = useCallback((next: Partial<ServerTableState>) => {
    setTableState((prev) => ({ ...prev, ...next }));
  }, []);

  const { data: employeesRes, isLoading } = useQuery({
    queryKey: ["employees", tableState, departmentFilter, statusFilter, typeFilter],
    queryFn: () =>
      employeesService.list({
        ...tableState,
        department_id: departmentFilter || undefined,
        employment_status: statusFilter || undefined,
        employment_type: typeFilter || undefined,
      }),
  });

  const { data: departmentsRes } = useQuery({
    queryKey: ["departments-options"],
    queryFn: () => departmentsService.list({ per_page: 100 }),
  });
  const { data: positionsRes } = useQuery({
    queryKey: ["positions-options"],
    queryFn: () => positionsService.list({ per_page: 100 }),
  });
  const { data: shiftsRes } = useQuery({
    queryKey: ["shifts-options"],
    queryFn: () => shiftsService.list({ per_page: 100 }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => employeesService.remove(id),
    onSuccess: (res) => {
      toast.success(res.message);
      qc.invalidateQueries({ queryKey: ["employees"] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
      setDeleteTarget(null);
    },
    onError: (err) => {
      toast.error(err instanceof ApiClientError ? err.message : "Gagal menghapus karyawan");
    },
  });

  const canUpdate = hasPermission("employees.update");
  const canDelete = hasPermission("employees.delete");

  const columns = useMemo<ColumnDef<Employee, unknown>[]>(
    () => [
      {
        id: "employee_code",
        header: "NIK",
        accessorKey: "employee_code",
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-primary-600">
            {row.original.employee_code}
          </span>
        ),
      },
      {
        id: "full_name",
        header: "Karyawan",
        accessorKey: "full_name",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-text-primary">{row.original.full_name}</p>
            <p className="text-xs text-text-tertiary">{row.original.email}</p>
          </div>
        ),
      },
      {
        id: "department_name",
        header: "Departemen & Jabatan",
        cell: ({ row }) => (
          <div>
            <p className="text-xs font-medium text-text-primary">{row.original.department_name}</p>
            <p className="text-xs text-text-tertiary">{row.original.position_title}</p>
          </div>
        ),
      },
      {
        id: "employment_status",
        header: "Status",
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            <StatusBadge status={row.original.employment_status} />
            <StatusBadge status={row.original.employment_type} />
          </div>
        ),
      },
      {
        id: "base_salary",
        header: "Gaji Pokok",
        cell: ({ row }) => (
          <span className="font-medium text-text-primary">{formatIDR(row.original.base_salary)}</span>
        ),
      },
      {
        id: "join_date",
        header: "Bergabung",
        cell: ({ row }) => (
          <span className="text-xs text-text-secondary">{formatDateID(row.original.join_date)}</span>
        ),
      },
      {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <Button
              size="xs"
              appearance="outline"
              onPress={() => setDetailEmployeeId(row.original.id)}
            >
              Detail
            </Button>
            {canUpdate && (
              <Button
                size="xs"
                appearance="ghost"
                onPress={() => {
                  setEditingEmployee(row.original);
                  setFormOpen(true);
                }}
              >
                Ubah
              </Button>
            )}
            {canDelete && (
              <Button
                size="xs"
                variant="danger"
                appearance="ghost"
                onPress={() => setDeleteTarget(row.original)}
              >
                Hapus
              </Button>
            )}
          </div>
        ),
      },
    ],
    [canUpdate, canDelete],
  );

  return (
    <div className="mt-6 space-y-5 px-2 lg:px-6">
      <div>
        <h1 className="text-2xl font-semibold text-text-primary">Manajemen Karyawan</h1>
        <p className="text-sm text-text-tertiary">
          Direktori karyawan, data kepegawaian, enkripsi PII, dan komponen gaji personal.
        </p>
      </div>

      <ServerDataTable
        title="Daftar Karyawan"
        description="Gunakan pencarian, filter departemen/status, dan pengurutan kolom."
        columns={columns}
        data={employeesRes?.data ?? []}
        meta={employeesRes?.meta}
        isLoading={isLoading}
        state={tableState}
        onStateChange={handleTableChange}
        searchPlaceholder="Cari NIK, nama, email, departemen..."
        sortableKeys={["employee_code", "full_name", "department_name", "base_salary", "join_date", "employment_status"]}
        filterSlot={
          <>
            <select
              aria-label="Filter Departemen"
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                handleTableChange({ page: 1 });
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
            <select
              aria-label="Filter Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                handleTableChange({ page: 1 });
              }}
              className="rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-xs text-text-primary outline-none"
            >
              <option value="">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="on_leave">Cuti</option>
              <option value="resigned">Resign</option>
              <option value="terminated">Diberhentikan</option>
            </select>
            <select
              aria-label="Filter Tipe"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                handleTableChange({ page: 1 });
              }}
              className="rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-xs text-text-primary outline-none"
            >
              <option value="">Semua Tipe</option>
              <option value="permanent">Tetap</option>
              <option value="contract">Kontrak</option>
              <option value="probation">Probation</option>
              <option value="intern">Magang</option>
            </select>
          </>
        }
        headerActions={
          <PermissionGuard permission="employees.create">
            <Button
              onPress={() => {
                setEditingEmployee(null);
                setFormOpen(true);
              }}
            >
              + Tambah Karyawan
            </Button>
          </PermissionGuard>
        }
      />

      <EmployeeFormModal
        isOpen={formOpen}
        onOpenChange={setFormOpen}
        employee={editingEmployee}
        departments={departmentsRes?.data ?? []}
        positions={positionsRes?.data ?? []}
        shifts={shiftsRes?.data ?? []}
      />

      <EmployeeDetailModal
        employeeId={detailEmployeeId}
        isOpen={Boolean(detailEmployeeId)}
        onOpenChange={(open) => {
          if (!open) setDetailEmployeeId(null);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Hapus Data Karyawan"
        description={`Yakin ingin menghapus ${deleteTarget?.full_name}? Data tidak dapat dihapus jika sudah memiliki riwayat payroll.`}
        confirmLabel="Ya, Hapus"
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </div>
  );
}
