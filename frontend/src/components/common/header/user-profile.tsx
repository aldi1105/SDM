"use client";

import { GearIcon, LogoutIcon, UserCircleIcon } from "@/components/common/header/icons";
import { useAuth } from "@/contexts/auth-context";
import { Avatar, AvatarFallback } from "@/components/tailgrids/core/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuHeader,
  DropdownMenuItem,
  DropdownMenuSection,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/tailgrids/core/dropdown";
import { AltArrowDownIcon } from "@/utils/icon";
import Link from "next/link";

export function UserProfileButton() {
  const { user, logout, hasPermission } = useAuth();

  const displayName = user?.name || "Pengguna";
  const displayEmail = user?.email || "-";
  const initials = displayName
    .split(" ")
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");

  const menuItems = [
    {
      href: "/profile",
      icon: <UserCircleIcon />,
      label: "Profil & Kata Sandi",
      visible: true,
    },
    {
      href: "/rbac",
      icon: <GearIcon />,
      label: "Pengguna & RBAC",
      visible: hasPermission(["users.manage", "roles.manage"]),
    },
  ].filter((item) => item.visible);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="group flex items-center gap-2.5 rounded-lg border-0 p-0 transition-all outline-none focus-visible:ring-4 focus-visible:ring-input-primary-focus-border/20 focus-visible:ring-offset-1">
        <Avatar>
          <AvatarFallback className="rounded-lg border border-border-secondary-alt bg-primary-50 text-xs font-semibold text-primary-600">
            {initials || "U"}
          </AvatarFallback>
        </Avatar>

        <div className="hidden text-left sm:block">
          <p className="text-sm leading-4 font-medium text-white">{displayName}</p>
          <p className="mt-0.5 text-[11px] leading-3 text-neutral-300">{user?.role_name || ""}</p>
        </div>

        <AltArrowDownIcon className="text-neutral-300 transition-transform duration-200 group-aria-expanded:-rotate-180" />
      </DropdownMenuTrigger>

      <DropdownMenuContent placement="bottom end" className="w-70 overflow-hidden p-0 shadow-3xl">
        <DropdownMenuHeader className="flex w-full items-center justify-start gap-2.5 border-b border-border-secondary-alt px-4 py-3">
          <Avatar size="md">
            <AvatarFallback className="border border-border-secondary-alt bg-primary-50 font-semibold text-primary-600">
              {initials || "U"}
            </AvatarFallback>
          </Avatar>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-medium text-text-primary">{displayName}</span>
            <span className="truncate text-xs text-text-tertiary">{displayEmail}</span>
          </span>
        </DropdownMenuHeader>

        <DropdownMenuSection className="p-1.5">
          {menuItems.map((item) => (
            <DropdownMenuItem
              key={item.label}
              href={item.href}
              className="cursor-pointer px-3 py-2.5"
              render={(domProps) =>
                "href" in domProps ? <Link {...domProps} /> : <div {...domProps} />
              }
            >
              <span className="shrink-0 text-icon-secondary group-hover:text-text-primary">
                {item.icon}
              </span>
              <span className="leading-5 font-medium">{item.label}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuSection>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onAction={() => {
            void logout();
          }}
          className="m-1.5 w-auto cursor-pointer px-3 py-2.5 text-error-500"
        >
          <span className="text-error-500">
            <LogoutIcon />
          </span>
          <span className="leading-5 font-medium">Keluar</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
