"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Boxes,
  FileText,
  Home,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials, cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";
import { useAppStore } from "@/store/useAppStore";
import type { UserSummary } from "@/types";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: Home },
  { label: "Shopkeepers", href: "/shopkeepers", icon: Users },
  { label: "Products", href: "/products", icon: Boxes },
  { label: "Invoices", href: "/invoices", icon: FileText },
  { label: "Settings", href: "/settings", icon: Settings },
];

function BrandMark({ user }: { user: UserSummary | null }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-600 text-sm font-bold text-white shadow-sm">
        {user?.businessLogo ? (
          <Image
            src={user.businessLogo}
            alt=""
            width={40}
            height={40}
            unoptimized
            className="h-10 w-10 rounded-lg object-cover"
          />
        ) : (
          "MD"
        )}
      </div>
      <div className="min-w-0">
        <p className="truncate text-base font-bold text-slate-950">
          {user?.businessName ?? APP_NAME}
        </p>
        <p className="text-xs text-slate-500">Invoice Manager</p>
      </div>
    </div>
  );
}

function SidebarContent({ user }: { user: UserSummary | null }) {
  const pathname = usePathname();
  const setSidebarOpen = useAppStore((state) => state.setSidebarOpen);

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <BrandMark user={user} />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700",
                active && "bg-emerald-50 text-emerald-700",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-4">
        <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
          <Avatar>
            {user?.businessLogo ? <AvatarImage src={user.businessLogo} alt="" /> : null}
            <AvatarFallback>{initials(user?.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-950">{user?.name ?? "Admin"}</p>
            <p className="truncate text-xs text-slate-500">{user?.email ?? "admin@miladbdairy.com"}</p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          className="mt-3 w-full justify-start text-slate-600"
          onClick={() => void signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}

export function Sidebar({ user }: { user: UserSummary | null }) {
  const sidebarOpen = useAppStore((state) => state.sidebarOpen);
  const setSidebarOpen = useAppStore((state) => state.setSidebarOpen);

  return (
    <>
      <Button
        type="button"
        size="icon"
        variant="outline"
        className="no-print fixed left-4 top-4 z-50 bg-white lg:hidden"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open sidebar"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-slate-200 bg-white lg:block">
        <SidebarContent user={user} />
      </aside>

      {sidebarOpen ? (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/40"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar overlay"
          />
          <div className="relative h-full w-80 max-w-[86vw] border-r border-slate-200 bg-white shadow-xl">
            <SidebarContent user={user} />
          </div>
        </div>
      ) : null}
    </>
  );
}
