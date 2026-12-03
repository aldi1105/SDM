"use client";

import { PermissionGuard } from "@/components/common/permission-guard";
import { FormModal } from "@/components/hr/form-modal";
import { ServerDataTable, type ServerTableState } from "@/components/hr/server-data-table";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { auditLogsService } from "@/services/api/hr";
import type { AuditLog } from "@/types/hr";
import { formatDateTimeID } from "@/utils/format-idr";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";

export default function AuditLogsPage() {
  const [state, setState] = useState<ServerTableState>({
    page: 1,
    per_page: 15,
    search: "",
    sort_by: "id",
    sort_dir: "desc",
  });
  const [moduleFilter, setModuleFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [inspectLog, setInspectLog] = useState<AuditLog | null>(null);

  const handleStateChange = useCallback((next: Partial<ServerTableState>) => {
    setState((prev) => ({ ...prev, ...next }));
  }, []);

  const { data: res, isLoading } = useQuery({
    queryKey: ["audit-logs", state, moduleFilter, actionFilter],
    queryFn: () =>
      auditLogsService.list({
        ...state,
        module: moduleFilter || undefined,
        action: actionFilter || undefined,
      }),
  });

  const columns = useMemo<ColumnDef<AuditLog, unknown>[]>(
    () => [
      {
        id: "created_at",
        header: "Waktu",
        cell: ({ row }) => (
          <span className="text-xs text-text-secondary whitespace-nowrap">
            {formatDateTimeID(row.original.created_at)}
          </span>
        ),
      },
      {
        id: "user_email",
        header: "Aktor",
        cell: ({ row }) => (
          <div className="text-xs">
            <p className="font-medium text-text-primary">{row.original.user_name || "System / Guest"}</p>
            <p className="text-text-tertiary">{row.original.user_email || "-"}</p>
          </div>
        ),
      },
      {
        id: "module",
        header: "Modul & Aksi",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <span className="rounded bg-background-gray-primary px-2 py-0.5 font-mono text-[11px] font-medium text-text-primary">
              {row.original.module}
            </span>
            <StatusBadge status={row.original.action} />
          </div>
        ),
      },
      {
        id: "description",
        header: "Aktivitas",
        cell: ({ row }) => (
          <div className="max-w-md text-xs">
            <p className="text-text-primary">{row.original.description}</p>
            <p className="text-[11px] text-text-tertiary">
              {row.original.entity_type} {row.original.entity_id ? `#${row.original.entity_id}` : ""} · IP{" "}
              {row.original.ip_address || "-"}
            </p>
          </div>
        ),
      },
      {
        id: "actions",
        header: "Detail",
        cell: ({ row }) => (
          <Button size="xs" appearance="outline" onPress={() => setInspectLog(row.original)}>
            Inspeksi
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <PermissionGuard
      permission="audit_logs.view"
      fallback={
        <div className="p-8 text-center text-sm text-text-tertiary">
          Anda tidak memiliki hak akses untuk melihat Audit Log sistem.
        </div>
      }
    >
      <div className="mt-6 space-y-5 px-2 lg:px-6">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Audit Log &amp; Keamanan</h1>
          <p className="text-sm text-text-tertiary">
            Jejak audit permanen untuk seluruh aktivitas autentikasi, perubahan data, dan persetujuan payroll.
          </p>
        </div>

        <ServerDataTable
          title="Riwayat Aktivitas Sistem"
          description="Data sensitif seperti password dan token disensor otomatis sebelum dicatat."
          columns={columns}
          data={res?.data ?? []}
          meta={res?.meta}
          isLoading={isLoading}
          state={state}
          onStateChange={handleStateChange}
          sortableKeys={["id", "module", "action", "created_at"]}
          searchPlaceholder="Cari email, deskripsi, atau entitas..."
          filterSlot={
            <>
              <select
                aria-label="Filter Modul Audit"
                value={moduleFilter}
                onChange={(e) => {
                  setModuleFilter(e.target.value);
                  handleStateChange({ page: 1 });
                }}
                className="rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-xs text-text-primary outline-none"
              >
                <option value="">Semua Modul</option>
                <option value="auth">auth</option>
                <option value="employees">employees</option>
                <option value="departments">departments</option>
                <option value="positions">positions</option>
                <option value="salary_components">salary_components</option>
                <option value="attendance">attendance</option>
                <option value="leaves">leaves</option>
                <option value="overtime">overtime</option>
                <option value="payroll">payroll</option>
                <option value="users">users</option>
                <option value="roles">roles</option>
              </select>
              <select
                aria-label="Filter Aksi Audit"
                value={actionFilter}
                onChange={(e) => {
                  setActionFilter(e.target.value);
                  handleStateChange({ page: 1 });
                }}
                className="rounded-lg border border-card-border bg-input-background py-2 pl-3 pr-8 text-xs text-text-primary outline-none"
              >
                <option value="">Semua Aksi</option>
                <option value="CREATE">CREATE</option>
                <option value="UPDATE">UPDATE</option>
                <option value="DELETE">DELETE</option>
                <option value="LOGIN">LOGIN</option>
                <option value="LOGIN_FAILED">LOGIN_FAILED</option>
                <option value="APPROVE">APPROVE</option>
                <option value="REJECT">REJECT</option>
                <option value="PAYROLL_GENERATE">PAYROLL_GENERATE</option>
                <option value="PAYROLL_APPROVE">PAYROLL_APPROVE</option>
                <option value="PAYROLL_PAY">PAYROLL_PAY</option>
              </select>
            </>
          }
        />

        <FormModal
          isOpen={Boolean(inspectLog)}
          onOpenChange={(o) => !o && setInspectLog(null)}
          title={`Detail Audit Log #${inspectLog?.id ?? ""}`}
          description={inspectLog?.description}
          maxWidthClass="max-w-3xl"
        >
          {inspectLog && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-lg border border-card-border bg-background-gray-primary p-3">
                <div>
                  <span className="text-text-tertiary">Pengguna:</span>{" "}
                  <strong className="text-text-primary">{inspectLog.user_email || "-"}</strong>
                </div>
                <div>
                  <span className="text-text-tertiary">IP Address:</span>{" "}
                  <strong className="text-text-primary">{inspectLog.ip_address || "-"}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-text-tertiary">User Agent:</span>{" "}
                  <span className="text-text-secondary">{inspectLog.user_agent || "-"}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <p className="mb-1.5 font-semibold text-text-primary">Nilai Sebelum (old_values)</p>
                  <pre className="max-h-64 overflow-auto rounded-lg border border-card-border bg-background-gray-primary p-3 text-[11px] text-text-secondary">
                    {inspectLog.old_values ? JSON.stringify(inspectLog.old_values, null, 2) : "null"}
                  </pre>
                </div>
                <div>
                  <p className="mb-1.5 font-semibold text-text-primary">Nilai Sesudah (new_values)</p>
                  <pre className="max-h-64 overflow-auto rounded-lg border border-card-border bg-background-gray-primary p-3 text-[11px] text-text-secondary">
                    {inspectLog.new_values ? JSON.stringify(inspectLog.new_values, null, 2) : "null"}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </FormModal>
      </div>
    </PermissionGuard>
  );
}
