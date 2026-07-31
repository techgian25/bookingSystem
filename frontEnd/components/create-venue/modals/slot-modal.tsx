"use client";

import { CalendarDays, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type PriceType = "same" | "split";

type SlotDraft = {
  startTime: string;
  endTime: string;
  durationMinutes: number;
  priceType: PriceType;
  price: number;
  weekdayPrice: number;
  weekendPrice: number;
};

type PreviewSlot = {
  id: string;
  startTime: string;
  endTime: string;
};

function formatTime(time: string) {
  const [rawHour, rawMinute] = time.split(":").map(Number);
  const meridiem = rawHour >= 12 ? "PM" : "AM";
  const hour = rawHour % 12 || 12;
  return `${String(hour).padStart(2, "0")}:${String(rawMinute).padStart(2, "0")} ${meridiem}`;
}

function formatDuration(minutes: number) {
  if (minutes % 60 === 0) {
    const hours = minutes / 60;
    return `${hours} Hour${hours > 1 ? "s" : ""}`;
  }

  if (minutes > 60) {
    const hours = minutes / 60;
    return `${hours} Hours`;
  }

  return `${minutes} Min`;
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/70 px-3 py-2">
      <p className="text-[11px] text-muted">{label}</p>
      <p className="mt-1 text-sm font-semibold text-ink">{value}</p>
    </div>
  );
}

export function AddSlotsModal({
  open,
  courtName,
  draft,
  totalMinutes,
  totalSlots,
  previewSlots,
  durationOptions,
  onClose,
  onSave,
  onStartTimeChange,
  onEndTimeChange,
  onDurationChange,
  onPriceTypeChange,
  onPriceChange,
  onWeekdayPriceChange,
  onWeekendPriceChange,
}: {
  open: boolean;
  courtName: string | null;
  draft: SlotDraft;
  totalMinutes: number;
  totalSlots: number;
  previewSlots: PreviewSlot[];
  durationOptions: { label: string; value: number }[];
  onClose: () => void;
  onSave: () => void;
  onStartTimeChange: (value: string) => void;
  onEndTimeChange: (value: string) => void;
  onDurationChange: (value: number) => void;
  onPriceTypeChange: (value: PriceType) => void;
  onPriceChange: (value: number) => void;
  onWeekdayPriceChange: (value: number) => void;
  onWeekendPriceChange: (value: number) => void;
}) {
  if (!open || !courtName) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between rounded-t-2xl bg-[#e6f6ef] px-6 py-5">
          <div>
            <h3 className="text-2xl font-semibold text-ink">Add New Slots</h3>
            <p className="mt-1 text-sm text-muted">
              Create multiple booking slots for <span className="font-medium">{courtName}</span>.
            </p>
          </div>
          <button
            type="button"
            className="text-slate-500 transition hover:text-ink"
            onClick={onClose}
            aria-label="Close add slots modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 px-6 py-6">
          <div className="grid gap-5 md:grid-cols-2">
            <label>
              <span className="label">Start Time (Day) *</span>
              <div className="relative">
                <input
                  type="time"
                  className="field pr-10"
                  value={draft.startTime}
                  onChange={(event) => onStartTimeChange(event.target.value)}
                />
                <CalendarDays className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              </div>
            </label>

            <label>
              <span className="label">Duration *</span>
              <select
                className="field"
                value={draft.durationMinutes}
                onChange={(event) => onDurationChange(Number(event.target.value))}
              >
                {durationOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="label">End Time (Day) *</span>
              <div className="relative">
                <input
                  type="time"
                  className="field pr-10"
                  value={draft.endTime}
                  onChange={(event) => onEndTimeChange(event.target.value)}
                />
                <CalendarDays className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              </div>
            </label>



            <label>
              <span className="label">Price Type *</span>
              <select
                className="field"
                value={draft.priceType}
                onChange={(event) => onPriceTypeChange(event.target.value as PriceType)}
              >
                <option value="same">Same price for all days</option>
                <option value="split">Different price for days</option>
              </select>
            </label>
          </div>

          <div className="rounded-xl border border-[#d9ebdf] p-4">
            {draft.priceType === "same" ? (
              <label className="block">
                <span className="label">Price *</span>
                <input
                  type="number"
                  className="field mt-2"
                  value={draft.price}
                  onChange={(event) => onPriceChange(Number(event.target.value) || 0)}
                />
              </label>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                <label>
                  <span className="label">Mon-Fri Price *</span>
                  <input
                    type="number"
                    className="field mt-2"
                    value={draft.weekdayPrice}
                    onChange={(event) => onWeekdayPriceChange(Number(event.target.value) || 0)}
                  />
                </label>
                <label>
                  <span className="label">Sat-Sun Price *</span>
                  <input
                    type="number"
                    className="field mt-2"
                    value={draft.weekendPrice}
                    onChange={(event) => onWeekendPriceChange(Number(event.target.value) || 0)}
                  />
                </label>
              </div>
            )}
          </div>

          <div className="grid gap-3 rounded-xl border border-[#d9ebdf] bg-[#f9fbf8] p-4 md:grid-cols-4">
            <StatCard
              label="Time Range"
              value={`${formatTime(draft.startTime)} - ${formatTime(draft.endTime)}`}
            />
            <StatCard
              label="Total Hour"
              value={`${Math.max(totalMinutes, 0) / 60} hour`}
            />
            <StatCard label="Duration" value={formatDuration(draft.durationMinutes)} />
            <StatCard label="Total Slots Created" value={String(totalSlots)} />
          </div>

          <div className="rounded-xl border border-[#d9ebdf] bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-sm font-semibold text-ink">Slot Preview</h4>
              <span className="text-sm font-medium text-green-700">
                Total Slots to be Created: {totalSlots}
              </span>
            </div>

            {previewSlots.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-3 max-h-48 overflow-y-auto">
                {previewSlots.map((slot, index) => (
                  <div
                    key={slot.id}
                    className="flex items-center gap-3 rounded-lg border border-[#edf3ee] px-3 py-2 text-sm text-ink"
                  >
                    <span className="min-w-6 font-medium text-muted">{index + 1}.</span>
                    <span>
                      {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted">
                Select a valid start time, end time, and duration to preview slots.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-4">
            <p className="text-xs italic text-muted">
              Slots are created from the selected start time, end time, and duration.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="text-sm font-medium text-ink transition hover:text-slate-700"
                onClick={onClose}
              >
                Cancel
              </button>
              <Button type="button" size="sm" className="h-11 px-6" onClick={onSave}>
                <Plus className="h-4 w-4" />
                Add Slots
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}