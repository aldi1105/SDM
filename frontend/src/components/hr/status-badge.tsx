"use client";

import { Badge } from "@/components/tailgrids/core/badge";

type BadgeColor =
  | "gray"
  | "primary"
  | "error"
  | "warning"
  | "success"
  | "cyan"
  | "sky"
  | "blue"
  | "violet"
  | "purple"
  | "pink"
  | "rose"
  | "orange";

const STATUS_MAP: Record<string, { label: string; color: BadgeColor }> = {
  active: { label: "Aktif", color: "success" },
  "1": { label: "Aktif", color: "success" },
  "0": { label: "Nonaktif", color: "gray" },
  inactive: { label: "Nonaktif", color: "gray" },
  on_leave: { label: "Cuti", color: "warning" },
  resigned: { label: "Resign", color: "gray" },
  terminated: { label: "Diberhentikan", color: "error" },
  permanent: { label: "Tetap", color: "primary" },
  contract: { label: "Kontrak", color: "blue" },
  probation: { label: "Probation", color: "warning" },
  intern: { label: "Magang", color: "cyan" },
  present: { label: "Hadir", color: "success" },
  late: { label: "Terlambat", color: "warning" },
  absent: { label: "Alpa", color: "error" },
  leave: { label: "Cuti", color: "blue" },
  holiday: { label: "Libur", color: "purple" },
  remote: { label: "Remote / WFH", color: "cyan" },
  pending: { label: "Menunggu", color: "warning" },
  approved: { label: "Disetujui", color: "success" },
  rejected: { label: "Ditolak", color: "error" },
  cancelled: { label: "Dibatalkan", color: "gray" },
  draft: { label: "Draft", color: "gray" },
  calculated: { label: "Terkalkulasi", color: "blue" },
  paid: { label: "Dibayarkan", color: "success" },
  earning: { label: "Pendapatan", color: "success" },
  deduction: { label: "Potongan", color: "error" },
  CREATE: { label: "Tambah", color: "success" },
  UPDATE: { label: "Ubah", color: "blue" },
  DELETE: { label: "Hapus", color: "error" },
  LOGIN: { label: "Login", color: "cyan" },
  LOGIN_FAILED: { label: "Login Gagal", color: "error" },
  LOGOUT: { label: "Logout", color: "gray" },
  APPROVE: { label: "Setujui", color: "success" },
  REJECT: { label: "Tolak", color: "error" },
  PAYROLL_GENERATE: { label: "Kalkulasi", color: "blue" },
  PAYROLL_APPROVE: { label: "Approve Payroll", color: "violet" },
  PAYROLL_PAY: { label: "Bayar Payroll", color: "success" },
};

export function StatusBadge({ status, labelOverride }: { status: string | number; labelOverride?: string }) {
  const key = String(status);
  const cfg = STATUS_MAP[key] ?? { label: key, color: "gray" as BadgeColor };
  return (
    <Badge size="sm" color={cfg.color}>
      {labelOverride ?? cfg.label}
    </Badge>
  );
}
