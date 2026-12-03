"use client";

import { StatusBadge } from "@/components/hr/status-badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/tailgrids/core/card";
import type { DashboardSummary } from "@/types/hr";
import { formatDateTimeID } from "@/utils/format-idr";
import Link from "next/link";

export function PendingApprovalsCard({
  items,
}: {
  items: DashboardSummary["pending_approvals"];
}) {
  return (
    <Card>
      <CardHeader className="mb-4">
        <div>
          <CardTitle>Antrean Persetujuan</CardTitle>
          <CardDescription className="text-xs">Pengajuan cuti &amp; lembur menunggu keputusan</CardDescription>
        </div>
        <Link href="/leaves" className="text-xs font-medium text-primary-500 hover:underline">
          Kelola semua →
        </Link>
      </CardHeader>

      {items.length === 0 ? (
        <p className="py-6 text-center text-xs text-text-tertiary">
          Semua pengajuan telah diproses.
        </p>
      ) : (
        <div className="divide-y divide-border-primary">
          {items.map((item) => (
            <div key={`${item.kind}-${item.id}`} className="flex items-start justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-medium text-text-primary">
                  {item.full_name}{" "}
                  <span className="text-xs font-normal text-text-tertiary">({item.employee_code})</span>
                </p>
                <p className="text-xs text-text-secondary">
                  {item.title} · {item.detail}
                </p>
              </div>
              <StatusBadge status="pending" />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export function RecentAuditCard({
  logs,
}: {
  logs: DashboardSummary["recent_logs"];
}) {
  return (
    <Card>
      <CardHeader className="mb-4">
        <div>
          <CardTitle>Aktivitas Keamanan &amp; Audit</CardTitle>
          <CardDescription className="text-xs">Jejak perubahan sistem terbaru</CardDescription>
        </div>
        <Link href="/audit-logs" className="text-xs font-medium text-primary-500 hover:underline">
          Lihat log →
        </Link>
      </CardHeader>

      {logs.length === 0 ? (
        <p className="py-6 text-center text-xs text-text-tertiary">
          Tidak ada aktivitas audit yang ditampilkan untuk peran ini.
        </p>
      ) : (
        <div className="divide-y divide-border-primary">
          {logs.map((log) => (
            <div key={log.id} className="flex items-start justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-text-primary">{log.description}</p>
                <p className="mt-0.5 text-[11px] text-text-tertiary">
                  {log.user_email || "System"} · {formatDateTimeID(log.created_at)}
                </p>
              </div>
              <StatusBadge status={log.action} />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
