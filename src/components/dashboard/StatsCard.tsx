import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string;
  helper?: string;
  icon: LucideIcon;
  tone?: "green" | "blue" | "amber" | "rose" | "violet";
}

const toneMap = {
  green: "bg-emerald-50 text-emerald-600",
  blue: "bg-sky-50 text-sky-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
  violet: "bg-violet-50 text-violet-600",
};

export function StatsCard({ title, value, helper, icon: Icon, tone = "green" }: StatsCardProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-4">
        <div className={cn("grid h-12 w-12 place-items-center rounded-lg", toneMap[tone])}>
          <Icon className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm text-slate-500">{title}</p>
          <p className="mt-1 text-2xl font-semibold tracking-normal text-slate-950">{value}</p>
        </div>
      </div>
      {helper ? <p className="mt-4 text-sm text-emerald-600">{helper}</p> : null}
    </div>
  );
}
