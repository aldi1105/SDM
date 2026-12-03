"use client";

import { useAuth } from "@/contexts/auth-context";
import { CollapsibleGroup } from "@/components/tailgrids/core/collapsible";
import { cn } from "@/utils/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import type { Key } from "react-aria-components";
import { NAV_DATA } from "./data";
import { CloseIcon, SidebarExpandedIcon, ThreeDots } from "./icon";
import NavItem from "./nav-item";
import { findActiveGroupKey } from "./utils";

export default function Sidebar({
  isSidebarOpen,
  toggleSidebar,
  isMobileSheet = false,
  onItemClick,
}: {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  isMobileSheet?: boolean;
  onItemClick?: () => void;
}) {
  const pathname = usePathname();
  const { user, hasPermission } = useAuth();

  const activeGroupKey = useMemo(() => findActiveGroupKey(pathname), [pathname]);

  const [expandedKeys, setExpandedKeys] = useState<Set<Key>>(
    () => new Set<Key>(activeGroupKey ? [activeGroupKey] : []),
  );

  const visibleSections = useMemo(() => {
    return NAV_DATA.map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => !item.permissions || item.permissions.length === 0 || hasPermission(item.permissions),
      ),
    })).filter((section) => section.items.length > 0);
  }, [hasPermission]);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div
        className={cn(
          "flex items-center px-4 pt-7 text-white",
          isSidebarOpen ? "justify-between" : "flex-col justify-center gap-4",
        )}
      >
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-bold text-black">
            SP
          </span>
          {isSidebarOpen && (
            <span className="flex flex-col leading-tight">
              <span className="text-base font-bold tracking-tight text-white">SDM Pro</span>
              <span className="text-[11px] font-medium text-neutral-400">HRIS &amp; Payroll</span>
            </span>
          )}
        </Link>

        <button
          onClick={() => toggleSidebar()}
          className={cn(
            "p-1.5 transition-colors",
            isMobileSheet
              ? "rounded-lg text-icon-tertiary hover:bg-background-gray-primary hover:text-text-primary"
              : "text-icon-tertiary hover:text-text-secondary",
          )}
          aria-label={isMobileSheet ? "Close sidebar" : "Toggle sidebar"}
        >
          {isMobileSheet ? <CloseIcon /> : <SidebarExpandedIcon />}
        </button>
      </div>

      {/* Navigation */}
      <nav
        className={cn(
          "scrollbar-thin flex-1 overflow-y-auto",
          isSidebarOpen ? "mt-6 space-y-5 px-4" : "mt-5 px-2",
        )}
      >
        <CollapsibleGroup expandedKeys={expandedKeys} onExpandedChange={setExpandedKeys}>
          {visibleSections.map((section) => (
            <div key={section.label}>
              {isSidebarOpen ? (
                <p className="mt-5 mb-3 text-xs font-medium tracking-wider text-neutral-400 uppercase">
                  {section.label}
                </p>
              ) : (
                section.label && (
                  <span className="flex items-center justify-center pt-5 pb-3 text-icon-secondary">
                    <ThreeDots />
                  </span>
                )
              )}

              <div className={cn("space-y-1", !isSidebarOpen && "space-y-1.5")}>
                {section.items.map((item) => (
                  <NavItem
                    key={item.title}
                    id={item.title}
                    icon={item.icon}
                    label={item.title}
                    href={item.url}
                    items={item.items}
                    collapsed={!isSidebarOpen}
                    onItemClick={onItemClick}
                  />
                ))}
              </div>
            </div>
          ))}
        </CollapsibleGroup>
      </nav>

      {/* Active Role Info Footer */}
      {isSidebarOpen && user && (
        <div className="px-4 py-4">
          <div className="rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-3">
            <p className="text-xs font-semibold text-white truncate">{user.role_name}</p>
            <p className="mt-0.5 text-[11px] text-neutral-400 truncate">
              {user.permissions.length} hak akses aktif
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
