"use client";

import { PermissionGuard } from "@/components/hr/permission-guard";
import { TabContent, TabList, TabRoot, TabTrigger } from "@/components/tailgrids/core/tabs";
import { useAuth } from "@/contexts/auth-context";
import { AttendanceTab } from "./_components/attendance-tab";
import { BranchesTab } from "./_components/branches-tab";
import { ClockWidget } from "./_components/clock-widget";
import { ShiftsTab } from "./_components/shifts-tab";

export default function AttendancePage() {
  const { hasPermission } = useAuth();
  const canClock = hasPermission("attendance.clock");
  const canManageAtt = hasPermission("attendance.manage");
  const canViewAll = hasPermission("attendance.view");
  const canManageShift = hasPermission("shifts.manage");
  const canManageBranches = hasPermission("branches.manage");

  return (
    <PermissionGuard permission={["attendance.view", "attendance.clock", "shifts.manage"]}>
      <div className="mt-6 space-y-5 px-2 lg:px-6">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Absensi &amp; Shift Kerja</h1>
          <p className="text-sm text-text-tertiary">
            Pencatatan kehadiran harian, clock-in/out mandiri, rekap keterlambatan, dan konfigurasi shift.
          </p>
        </div>

        {canClock && <ClockWidget />}

        <TabRoot defaultValue="attendance" variant="minimal" className="border-0 px-0 pt-0">
          <TabList>
            <TabTrigger value="attendance">Riwayat Absensi</TabTrigger>
            {(canManageShift || canViewAll) && <TabTrigger value="shifts">Shift Kerja</TabTrigger>}
            {canManageBranches && <TabTrigger value="branches">Cabang &amp; GPS</TabTrigger>}
          </TabList>

          <TabContent value="attendance" className="py-4">
            <AttendanceTab canManage={canManageAtt} canViewAll={canViewAll} />
          </TabContent>

          {(canManageShift || canViewAll) && (
            <TabContent value="shifts" className="py-4">
              <ShiftsTab canManage={canManageShift} />
            </TabContent>
          )}

          {canManageBranches && (
            <TabContent value="branches" className="py-4">
              <BranchesTab canManage={canManageBranches} />
            </TabContent>
          )}
        </TabRoot>
      </div>
    </PermissionGuard>
  );
}
