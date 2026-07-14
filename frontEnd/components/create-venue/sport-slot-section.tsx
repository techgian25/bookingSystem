"use client";

import { CalendarDays, ChevronDown, ChevronUp, Edit2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatTimeLabel, formatDurationLabel, formatCurrency } from "./venue-utils";
import { IconButton } from "./venue-components";

export type Slot = {
  id: string;
  startMinutes: number;
  durationMinutes: number;
  price: number;
};

export type SportConfig = {
  name: string;
  slots: Slot[];
};

export function SportSlotSection({
  sport,
  onAddSlot,
  onEditSlot,
  onDeleteSlot,
  onRemoveSport,
}: {
  sport: SportConfig;
  onAddSlot: () => void;
  onEditSlot: (slotId: string) => void;
  onDeleteSlot: (slotId: string) => void;
  onRemoveSport: () => void;
}) {
  return (
    <section className="rounded-lg border border-line p-5">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h3 className="text-lg font-bold">{sport.name}</h3>
        <div className="flex items-center gap-3">
          <Button type="button" size="sm" onClick={onAddSlot}>
            <Plus className="h-4 w-4" /> Add Slot <ChevronDown className="h-4 w-4" />
          </Button>
          <IconButton label={`Delete ${sport.name}`} onClick={onRemoveSport}>
            <Trash2 className="h-4 w-4" />
          </IconButton>
          <IconButton label={`Collapse ${sport.name}`}>
            <ChevronUp className="h-4 w-4" />
          </IconButton>
        </div>
      </div>

      {sport.slots.length === 0 ? (
        <div className="grid min-h-[170px] place-items-center rounded-lg border border-line bg-white text-center">
          <div className="max-w-md px-4 py-8">
            <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-slate-100 text-slate-400">
              <CalendarDays className="h-9 w-9" />
            </span>
            <p className="mt-6 text-xl font-bold">No slots added yet</p>
            <p className="mt-3 text-sm text-muted">
              Get started by adding time slots for this sport. Click on <span className="font-bold text-brand-600">"Add Slot"</span>
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold text-ink">
              <tr>
                <th className="px-3 py-4">Start Time</th>
                <th className="px-3 py-4">Duration</th>
                <th className="px-3 py-4">Price</th>
                <th className="px-3 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sport.slots.map((slot) => (
                <tr key={slot.id} className="border-b border-line last:border-0">
                  <td className="px-3 py-4">{formatTimeLabel(slot.startMinutes)}</td>
                  <td className="px-3 py-4">{formatDurationLabel(slot.durationMinutes)}</td>
                  <td className="px-3 py-4">{formatCurrency(slot.price)}</td>
                  <td className="px-3 py-4">
                    <div className="flex justify-end gap-3">
                      <IconButton label="Edit slot" onClick={() => onEditSlot(slot.id)}>
                        <Edit2 className="h-4 w-4" />
                      </IconButton>
                      <IconButton label="Delete slot" onClick={() => onDeleteSlot(slot.id)}>
                        <Trash2 className="h-4 w-4" />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
