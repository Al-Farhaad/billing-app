import { format, isValid, parseISO } from "date-fns";
import { clsx, type ClassValue } from "clsx";
import sanitizeHtml from "sanitize-html";
import { twMerge } from "tailwind-merge";
import { CURRENCY_SYMBOL, DATE_DISPLAY_FORMAT } from "@/lib/constants";
import type { ApiResponse } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function apiSuccess<T>(data: T, init?: ResponseInit): Response {
  return Response.json(
    { success: true, data } satisfies ApiResponse<T>,
    {
      ...init,
      headers: {
        "Cache-Control": "no-store",
        ...(init?.headers ?? {}),
      },
    },
  );
}

export function apiError(message: string, status = 500, init?: ResponseInit): Response {
  return Response.json(
    { success: false, error: message } satisfies ApiResponse<never>,
    {
      status,
      ...init,
      headers: {
        "Cache-Control": "no-store",
        ...(init?.headers ?? {}),
      },
    },
  );
}

export function formatCurrency(value: number | null | undefined): string {
  return `${CURRENCY_SYMBOL} ${Number(value ?? 0).toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "-";
  const date = value instanceof Date ? value : parseISO(String(value));
  return isValid(date) ? format(date, DATE_DISPLAY_FORMAT) : "-";
}

export function sanitizeText(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const clean = sanitizeHtml(value, {
    allowedTags: [],
    allowedAttributes: {},
  }).trim();
  return clean.length > 0 ? clean : undefined;
}

export function initials(name: string | null | undefined): string {
  const parts = (name ?? "MD").trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part.charAt(0).toUpperCase()).join("") || "MD";
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "Something went wrong";
}

export function statusTone(status: string): string {
  switch (status) {
    case "paid":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "partial":
      return "bg-amber-50 text-amber-700 ring-amber-200";
    default:
      return "bg-rose-50 text-rose-700 ring-rose-200";
  }
}
