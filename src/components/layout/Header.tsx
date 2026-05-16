"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Bell, ChevronDown, Search, Settings, UserCircle } from "lucide-react";
import { signOut } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { initials } from "@/lib/utils";
import type { UserSummary } from "@/types";

interface HeaderProps {
  title: string;
  breadcrumb?: string;
  user?: UserSummary | null;
  actions?: ReactNode;
}

export function Header({ title, breadcrumb, user, actions }: HeaderProps) {
  return (
    <header className="no-print relative mb-6 flex flex-col gap-4 border-b border-slate-200 bg-white/80 px-4 py-5 backdrop-blur lg:-mx-8 lg:px-8">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0 pl-14 pr-12 sm:pr-0 lg:pl-0 2xl:max-w-80 2xl:shrink-0">
          <h1 className="text-2xl font-semibold tracking-normal text-slate-950">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{breadcrumb ?? "Welcome back, Farhaad"}</p>
        </div>

        <div className="grid min-w-0 gap-3 xl:flex xl:flex-wrap xl:items-center xl:justify-end">
          <div className="hidden h-10 min-w-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm shadow-sm md:flex md:max-w-md xl:w-64 xl:shrink-0">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="search"
              placeholder="Search..."
              className="h-full w-full rounded-full border-0 bg-transparent outline-none placeholder:text-slate-400"
            />
          </div>
          <div className="flex min-w-0 items-center gap-2 overflow-x-auto pb-1 sm:overflow-visible sm:pb-0">
            <div className="min-w-0 flex-none">{actions}</div>
            <Button type="button" variant="outline" size="icon" className="hidden sm:inline-flex" aria-label="Notifications">
              <Bell className="h-4 w-4" />
            </Button>
          </div>
          <div className="absolute right-4 top-4 flex-none sm:static">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 rounded-none border-0 bg-transparent p-0 hover:bg-transparent sm:w-auto sm:rounded-lg sm:border sm:bg-white sm:px-3 sm:hover:bg-slate-50"
                >
                  <Avatar className="h-10 w-10 shrink-0 sm:h-6 sm:w-6">
                    {user?.businessLogo ? <AvatarImage src={user.businessLogo} alt="" /> : null}
                    <AvatarFallback>{initials(user?.name)}</AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-36 truncate sm:inline">
                    {user?.businessName ?? "Milad Dairy"}
                  </span>
                  <ChevronDown className="hidden h-4 w-4 shrink-0 text-slate-500 sm:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{user?.name ?? "Farhaad Khan"}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/settings">
                    <Settings className="h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <UserCircle className="h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => void signOut({ callbackUrl: "/login" })}>
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
