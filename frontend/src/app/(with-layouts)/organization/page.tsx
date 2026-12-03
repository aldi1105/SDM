"use client";

import { PermissionGuard } from "@/components/hr/permission-guard";
import { TabContent, TabList, TabRoot, TabTrigger } from "@/components/tailgrids/core/tabs";
import { useAuth } from "@/contexts/auth-context";
import { DepartmentsTab } from "./_components/departments-tab";
import { PositionsTab } from "./_components/positions-tab";
import { SalaryComponentsTab } from "./_components/salary-components-tab";

export default function OrganizationPage() {
  const { hasPermission } = useAuth();
  const canDept = hasPermission("departments.manage");
  const canPos = hasPermission("positions.manage");
  const canComp = hasPermission("salary_components.manage");

  const defaultTab = canDept ? "departments" : canPos ? "positions" : "components";

  return (
    <PermissionGuard permission={["departments.manage", "positions.manage", "salary_components.manage"]}>
      <div className="mt-6 space-y-5 px-2 lg:px-6">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">Organisasi &amp; Komponen Gaji</h1>
          <p className="text-sm text-text-tertiary">
            Kelola struktur departemen, jabatan, rentang gaji, dan aturan komponen penggajian.
          </p>
        </div>

        <TabRoot defaultValue={defaultTab} variant="minimal" className="border-0 px-0 pt-0">
          <TabList>
            <TabTrigger value="departments">Departemen</TabTrigger>
            <TabTrigger value="positions">Jabatan &amp; Grade</TabTrigger>
            <TabTrigger value="components">Komponen Gaji</TabTrigger>
          </TabList>

          <TabContent value="departments" className="py-4">
            <DepartmentsTab />
          </TabContent>

          <TabContent value="positions" className="py-4">
            <PositionsTab />
          </TabContent>

          <TabContent value="components" className="py-4">
            <SalaryComponentsTab />
          </TabContent>
        </TabRoot>
      </div>
    </PermissionGuard>
  );
}
