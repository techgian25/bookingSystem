import { cn } from "@/lib/utils";
import { dashboardStats } from "../../data/organizer-data";

const toneClasses = {
  mint: "bg-brand-50",
  blue: "bg-sky-50",
  amber: "bg-amber-50",
  violet: "bg-violet-50",
} as const;

export function StatsCards() {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      {dashboardStats.map((stat) => (
        <article key={stat.label} className="rounded-lg border border-line bg-white p-4">
          <p className="text-xs text-muted">{stat.label}</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="text-2xl font-bold text-ink">{stat.value}</p>
            <span className={cn("h-8 w-8 rounded-md", toneClasses[stat.tone])} />
          </div>
        </article>
      ))}
    </div>
  );
}
