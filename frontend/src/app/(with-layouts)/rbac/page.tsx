"use client";

import { PermissionGuard } from "@/components/common/permission-guard";
import { TabContent, TabList, TabRoot, TabTrigger } from "@/components/tailgrids/core/tabs";
import { useAuth } from "@/contexts/auth-context";
import { RolesTab } from "./_components/roles-tab";
import { UsersTab } from "./_components/users-tab";

export default function RbacPage() {
  const { hasPermission } = useAuth();
  const canUsers = hasPermission("users.manage");
  const canRoles = hasPermission("roles.manage");

  return (
    <PermissionGuard
      permission={["users.manage", "roles.manage"]}
      fallback={
        <div className="p-8 text-center text-sm text-text-tertiary">
          Anda tidak memiliki hak akses untuk mengelola Pengguna &amp; RBAC.
        </div>
      }
    >
      <div className="mt-6 space-y-5 px-2 lg:px-6">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">RBAC &amp; Manajemen Pengguna</h1>
          <p className="text-sm text-text-tertiary">
            Pengaturan akun login, peran pengguna (Role), dan matriks izin akses per modul.
          </p>
        </div>

        <TabRoot defaultValue={canUsers ? "users" : "roles"} variant="minimal" className="border-0">
          <TabList>
            {canUsers && <TabTrigger value="users">Pengguna</TabTrigger>}
            {canRoles && <TabTrigger value="roles">Role &amp; Permission</TabTrigger>}
          </TabList>

          {canUsers && (
            <TabContent value="users" className="px-0">
              <UsersTab />
            </TabContent>
          )}
          {canRoles && (
            <TabContent value="roles" className="px-0">
              <RolesTab />
            </TabContent>
          )}
        </TabRoot>
      </div>
    </PermissionGuard>
  );
}
