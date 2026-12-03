import type { ReactNode } from "react";
import {
  AlphabetIcon,
  HomeIcon,
  PieChartIcon,
  TableIcon,
  UserIcon,
  Widget4Icon,
  WindowIcon,
} from "./icon";

export interface NavSubItem {
  title: string;
  url: string;
  permissions?: string[];
}

export interface NavEntry {
  title: string;
  url?: string;
  icon: ReactNode;
  permissions?: string[];
  items: NavSubItem[];
}

export interface NavSection {
  label: string;
  items: NavEntry[];
}

export const NAV_DATA: NavSection[] = [
  {
    label: "UTAMA",
    items: [
      {
        title: "Dashboard",
        url: "/",
        icon: <HomeIcon />,
        permissions: ["dashboard.view"],
        items: [],
      },
      {
        title: "Karyawan",
        url: "/employees",
        icon: <UserIcon />,
        permissions: ["employees.view"],
        items: [],
      },
      {
        title: "Organisasi & Gaji",
        url: "/organization",
        icon: <Widget4Icon />,
        permissions: ["departments.manage", "positions.manage", "salary_components.manage"],
        items: [],
      },
    ],
  },
  {
    label: "OPERASIONAL SDM",
    items: [
      {
        title: "Absensi & Shift",
        url: "/attendance",
        icon: <TableIcon />,
        permissions: ["attendance.view", "attendance.clock", "shifts.manage"],
        items: [],
      },
      {
        title: "Cuti & Lembur",
        url: "/leaves",
        icon: <AlphabetIcon />,
        permissions: ["leaves.view", "leaves.create", "overtime.view", "overtime.create"],
        items: [],
      },
      {
        title: "Penggajian (Payroll)",
        url: "/payroll",
        icon: <PieChartIcon />,
        permissions: ["payroll.view", "payroll.view_own"],
        items: [],
      },
    ],
  },
  {
    label: "KEAMANAN & SISTEM",
    items: [
      {
        title: "RBAC & Pengguna",
        url: "/rbac",
        icon: <WindowIcon />,
        permissions: ["users.manage", "roles.manage"],
        items: [],
      },
      {
        title: "Audit Log",
        url: "/audit-logs",
        icon: <TableIcon />,
        permissions: ["audit_logs.view"],
        items: [],
      },
      {
        title: "Profil Saya",
        url: "/profile",
        icon: <UserIcon />,
        items: [],
      },
    ],
  },
];
