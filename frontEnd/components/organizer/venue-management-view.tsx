import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { StatsCards } from "./stats-cards";
import { venuesRows } from "@/data/organizer-data";

export function VenueManagementView() {
  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Venue Management</h1>
          <p className="mt-1 text-sm text-muted">Add, update, and manage your venues with ease.</p>
        </div>
        <Link
          href="/create-venue/basic"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-800"
        >
          <Plus className="h-4 w-4" />
          Add New Venue
        </Link>
      </header>

      <StatsCards />

      <section className="overflow-x-auto rounded-lg border border-line bg-white p-5">
        <h2 className="mb-4 text-base font-bold text-ink">Venue Details</h2>
        <table className="min-w-[720px] w-full text-left text-sm">
          <thead className="bg-brand-50 text-xs font-bold text-ink">
            <tr>
              <th className="px-3 py-3.5">Name</th>
              <th className="px-3 py-3.5">Start Time</th>
              <th className="px-3 py-3.5">Status</th>
              <th className="px-3 py-3.5">Actions</th>
            </tr>
          </thead>
          <tbody>
            {venuesRows.map((venue) => (
              <tr key={venue.name} className="border-b border-line last:border-b-0">
                <td className="px-3 py-4 text-base text-ink">{venue.name}</td>
                <td className="px-3 py-4 text-base text-ink">{venue.startTime}</td>
                <td className="px-3 py-4">
                  <span className="rounded-md border border-brand-100 bg-brand-50 px-2 py-1 text-sm text-brand-700">
                    {venue.status}
                  </span>
                </td>
                <td className="px-3 py-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Edit ${venue.name}`}
                      className="grid h-9 w-9 place-items-center rounded-sm bg-slate-50 text-slate-500 transition hover:bg-slate-100 hover:text-ink"
                    >
                      <Pencil className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${venue.name}`}
                      className="grid h-9 w-9 place-items-center rounded-sm bg-slate-50 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
