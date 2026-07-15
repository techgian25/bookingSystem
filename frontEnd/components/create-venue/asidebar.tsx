"use client";

import Link from "next/link";
import { wizardSteps } from "@/data/venue-data";
import { cn } from "@/lib/utils";

export function Stepper({ activeStep }: { activeStep: number }) {
  return (
    <nav aria-label="Venue setup steps">
      <ol className="relative space-y-11 before:absolute before:left-[10px] before:top-3 before:h-[calc(100%-24px)] before:w-1 before:bg-slate-300">
        {wizardSteps.map((step, index) => {
          const isDone = index < activeStep;
          const isActive = index === activeStep;
          return (
            <li key={step.id} className="relative flex items-center gap-5">
              <Link
                href={`/create-venue/${step.id}`}
                className={cn(
                  "z-10 flex h-6 w-6 items-center justify-center rounded-full border-4 border-panel transition",
                  isActive || isDone ? "bg-brand-500" : "bg-slate-400",
                )}
                aria-current={isActive ? "step" : undefined}
                aria-label={`Go to ${step.label}`}
              />
              <Link
                href={`/create-venue/${step.id}`}
                className={cn("text-left text-sm font-bold transition", isActive ? "text-ink" : "text-muted hover:text-ink")}
              >
                {step.label}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
