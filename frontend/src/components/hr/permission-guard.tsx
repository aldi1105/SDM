"use client";

import { Card } from "@/components/tailgrids/core/card";
import { useAuth } from "@/contexts/auth-context";
import React from "react";

export function PermissionGuard({
  permission,
  children,
  fallback,
}: {
  permission: string | string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { hasPermission, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!hasPermission(permission)) {
    return (
      fallback ?? (
        <div className="mt-6 px-2 lg:px-6">
          <Card className="p-8 text-center">
            <h2 className="text-lg font-semibold text-text-primary">Akses Dibatasi</h2>
            <p className="mt-1 text-sm text-text-tertiary">
              Peran Anda tidak memiliki izin untuk membuka modul ini.
            </p>
          </Card>
        </div>
      )
    );
  }

  return <>{children}</>;
}
