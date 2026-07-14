import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type FormCardProps = {
  title: string;
  description: string;
  children: ReactNode;
  active?: boolean;
  action?: ReactNode;
};

export function FormCard({ title, description, children, active = false, action }: FormCardProps) {
  return (
    <section
      className={cn(
        "rounded-lg border bg-white p-5 transition md:p-7",
        active ? "border-2 border-blue-500" : "border-line",
      )}
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="flex gap-4">
          <span className="h-12 w-12 shrink-0 rounded-md bg-brand-50" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-bold text-ink">{title}</h2>
            <p className="mt-1 text-xs text-muted">{description}</p>
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
