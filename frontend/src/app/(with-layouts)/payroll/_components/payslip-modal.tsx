"use client";

import { FormModal } from "@/components/hr/form-modal";
import { StatusBadge } from "@/components/hr/status-badge";
import { Button } from "@/components/tailgrids/core/button";
import { payrollService } from "@/services/api/hr";
import { formatDateID, formatIDR } from "@/utils/format-idr";
import { useQuery } from "@tanstack/react-query";

export function PayslipModal({
  runId,
  onClose,
}: {
  runId: number | null;
  onClose: () => void;
}) {
  const { data: res, isLoading } = useQuery({
    queryKey: ["payroll-run-detail", runId],
    enabled: Boolean(runId),
    queryFn: () => payrollService.getRun(runId!),
  });

  const run = res?.data;
  const earnings = (run?.items ?? []).filter((i) => i.item_type === "earning");
  const deductions = (run?.items ?? []).filter((i) => i.item_type === "deduction");

  return (
    <FormModal
      isOpen={Boolean(runId)}
      onOpenChange={(o) => !o && onClose()}
      title={run ? `Slip Gaji — ${run.period_name}` : "Detail Slip Gaji"}
      description={run ? `${run.employee_code} · ${run.full_name}` : undefined}
      maxWidthClass="max-w-2xl"
    >
      {isLoading || !run ? (
        <p className="py-8 text-center text-sm text-text-tertiary">Memuat rincian slip gaji...</p>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-card-border bg-background-gray-primary p-4">
            <div className="space-y-0.5 text-xs">
              <p className="text-sm font-semibold text-text-primary">{run.full_name}</p>
              <p className="text-text-tertiary">
                {run.employee_code} · {run.position_title} ({run.department_name})
              </p>
              <p className="text-text-tertiary">
                PTKP: {run.ptkp_status} · Bank: {run.bank_name || "-"} · Tgl Bayar: {formatDateID(run.pay_date)}
              </p>
            </div>
            <div className="text-right">
              <StatusBadge status={run.status} />
              <p className="mt-1 text-xs text-text-tertiary">Periode {run.period_code}</p>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2 rounded-lg border border-card-border p-3 text-center text-xs">
            <div>
              <p className="text-text-tertiary">Hadir</p>
              <p className="font-semibold text-text-primary">{run.present_days} hr</p>
            </div>
            <div>
              <p className="text-text-tertiary">Telat</p>
              <p className="font-semibold text-warning-500">{run.late_count}x</p>
            </div>
            <div>
              <p className="text-text-tertiary">Alpa</p>
              <p className="font-semibold text-error-500">{run.absent_days} hr</p>
            </div>
            <div>
              <p className="text-text-tertiary">Cuti</p>
              <p className="font-semibold text-text-primary">{run.leave_days} hr</p>
            </div>
            <div>
              <p className="text-text-tertiary">Lembur</p>
              <p className="font-semibold text-primary-500">{run.overtime_hours} jam</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-card-border p-4">
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-success-500">
                Penerimaan (Earnings)
              </h4>
              <div className="space-y-2 text-xs">
                {earnings.map((it) => (
                  <div key={it.id} className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-text-primary">{it.item_name}</p>
                      {it.notes && <p className="text-[11px] text-text-tertiary">{it.notes}</p>}
                    </div>
                    <span className="font-semibold text-text-primary">{formatIDR(it.amount)}</span>
                  </div>
                ))}
                {earnings.length === 0 && (
                  <div className="flex justify-between">
                    <span>Gaji Pokok + Tunjangan</span>
                    <span className="font-semibold">{formatIDR(run.gross_salary)}</span>
                  </div>
                )}
              </div>
              <div className="mt-3 flex justify-between border-t border-card-border pt-2 text-xs font-semibold">
                <span>Total Pendapatan Kotor</span>
                <span className="text-success-500">{formatIDR(run.gross_salary)}</span>
              </div>
            </div>

            <div className="rounded-xl border border-card-border p-4">
              <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-error-500">
                Potongan (Deductions)
              </h4>
              <div className="space-y-2 text-xs">
                {deductions.map((it) => (
                  <div key={it.id} className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-text-primary">{it.item_name}</p>
                      {it.notes && <p className="text-[11px] text-text-tertiary">{it.notes}</p>}
                    </div>
                    <span className="font-semibold text-text-primary">{formatIDR(it.amount)}</span>
                  </div>
                ))}
                {deductions.length === 0 && (
                  <div className="flex justify-between">
                    <span>BPJS, PPh21 &amp; Potongan Lain</span>
                    <span className="font-semibold">{formatIDR(run.total_deductions)}</span>
                  </div>
                )}
              </div>
              <div className="mt-3 flex justify-between border-t border-card-border pt-2 text-xs font-semibold">
                <span>Total Potongan</span>
                <span className="text-error-500">-{formatIDR(run.total_deductions)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-primary-500/10 px-5 py-4">
            <div>
              <p className="text-xs font-medium text-text-secondary">Gaji Bersih Diterima (Take Home Pay)</p>
              <p className="text-2xl font-bold text-primary-600">{formatIDR(run.net_salary)}</p>
            </div>
            <div className="flex gap-2">
              <Button appearance="outline" onPress={() => window.print()}>
                Cetak Slip
              </Button>
              <Button onPress={onClose}>Tutup</Button>
            </div>
          </div>
        </div>
      )}
    </FormModal>
  );
}
