"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function IconButton({
  label,
  children,
  onClick,
}: {
  label: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="grid h-9 w-9 place-items-center rounded bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-ink"
      aria-label={label}
    >
      {children}
    </button>
  );
}

export function PriceMetric({
  label,
  value,
  green = false,
  strong = false,
  strike = false,
}: {
  label: string;
  value: string;
  green?: boolean;
  strong?: boolean;
  strike?: boolean;
}) {
  return (
    <div className="border-line md:border-r md:last:border-r-0">
      <p className={cn("text-xs font-semibold", green ? "text-brand-600" : "text-muted")}>{label}</p>
      <p className={cn("mt-2 text-lg", green ? "text-brand-600" : "text-ink", strong ? "font-bold" : "font-medium", strike && "line-through")}>{value}</p>
    </div>
  );
}
