"use client";

import { useEffect, useState } from "react";
import { CalendarDays, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { 
  formatTimeLabel, 
  parseTimeLabel, 
  generateSlots, 
  formatCurrency 
} from "../venue-discount-component";
import type { Slot, SportConfig } from "../sport-slot-section";

type SlotModalState =
  | { mode: "add"; sportName: string }
  | { mode: "edit"; sportName: string; slotId: string };

const durationOptions = [
  { label: "30 Minutes", minutes: 30 },
  { label: "1 Hour", minutes: 60 },
  { label: "90 Minutes", minutes: 90 },
  { label: "2 Hours", minutes: 120 },
];

export function SlotModal({
  modal,
  sports,
  onClose,
  onGenerate,
  onUpdate,
}: {
  modal: SlotModalState | null;
  sports: SportConfig[];
  onClose: () => void;
  onGenerate: (sportName: string, slots: Slot[]) => void;
  onUpdate: (sportName: string, slotId: string, price: number, durationMinutes: number) => void;
}) {
  const [count, setCount] = useState(10);
  const [priceText, setPriceText] = useState("1400");
  const [startTime, setStartTime] = useState("06:00 AM");
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [error, setError] = useState("");

  const sport = modal ? sports.find((item) => item.name === modal.sportName) : undefined;
  const slot = modal?.mode === "edit" && sport ? sport.slots.find((item) => item.id === modal.slotId) : undefined;
  const isOpen = Boolean(modal && sport);
  const isEdit = modal?.mode === "edit";
  const isAddMore = modal?.mode === "add" && (sport?.slots.length ?? 0) > 0;
  const lastSlot = sport?.slots[sport.slots.length - 1];
  const inheritedStartMinutes = lastSlot ? lastSlot.startMinutes + lastSlot.durationMinutes : parseTimeLabel(startTime);
  const inheritedDurationMinutes = lastSlot?.durationMinutes ?? durationMinutes;
  const previewCount = Math.max(count, 0);

  useEffect(() => {
    if (!modal || !sport) return;

    if (modal.mode === "edit" && slot) {
      setCount(1);
      setPriceText(String(slot.price));
      setStartTime(formatTimeLabel(slot.startMinutes));
      setDurationMinutes(slot.durationMinutes);
      setError("");
      return;
    }

    setCount(sport.slots.length > 0 ? 5 : 10);
    setPriceText(String(sport.slots.at(-1)?.price ?? 1400));
    setStartTime(sport.slots.length > 0 ? formatTimeLabel(inheritedStartMinutes) : "06:00 AM");
    setDurationMinutes(sport.slots.length > 0 ? inheritedDurationMinutes : 60);
    setError("");
  }, [modal, sport, slot]);

  if (!isOpen) {
    return null;
  }

  const existingSlots = sport?.slots.length;
  const totalSlots = isEdit ? existingSlots : existingSlots + previewCount;
  const modalTitle = isEdit ? "Edit Slot" : "Add New Slots";

  const handleSubmit = () => {
    if (!sport || !modal) return;

    if (isEdit) {
      const price = Number(priceText);
      if (!slot) {
        setError("Selected slot could not be found.");
        return;
      }
      if (!Number.isFinite(price) || price <= 0) {
        setError("Price must be greater than 0.");
        return;
      }
      if (!durationMinutes || durationMinutes <= 0) {
        setError("Duration is required.");
        return;
      }

      onUpdate(sport.name, slot.id, price, durationMinutes);
      onClose();
      return;
    }

    const parsedCount = Math.floor(Number(count));
    if (!Number.isFinite(parsedCount) || parsedCount <= 0) {
      setError("Slot count must be greater than 0.");
      return;
    }

    const parsedPrice = Number(priceText);
    const price =
      Number.isFinite(parsedPrice) && parsedPrice > 0
        ? parsedPrice
        : sport.slots.length > 0
          ? sport.slots.at(-1)?.price ?? 0
          : 0;

    if (price <= 0) {
      setError("Price must be greater than 0.");
      return;
    }

    if (sport.slots.length === 0 && !startTime) {
      setError("Start time is required for the first slot batch.");
      return;
    }

    if (sport.slots.length === 0 && (!durationMinutes || durationMinutes <= 0)) {
      setError("Duration is required for the first slot batch.");
      return;
    }

    const startMinutes = sport.slots.length > 0 ? inheritedStartMinutes : parseTimeLabel(startTime);
    const slotDuration = sport.slots.length > 0 ? inheritedDurationMinutes : durationMinutes;
    const generatedSlots = generateSlots(parsedCount, startMinutes, slotDuration, price);

    onGenerate(sport.name, generatedSlots);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/25 px-5" role="dialog" aria-modal="true" aria-labelledby="slot-modal-title">
      <div className="w-full max-w-xl rounded-2xl bg-white p-7 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 id="slot-modal-title" className="text-base font-bold">{modalTitle}</h2>
          <button type="button" onClick={onClose} aria-label="Close add slots modal" className="text-slate-400 hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>

        {isEdit ? (
          <div className="mt-7 grid gap-x-8 gap-y-5 md:grid-cols-2">
            <label className="md:col-span-2">
              <span className="label">Start Time</span>
              <input className="field-muted" value={slot ? formatTimeLabel(slot.startMinutes) : ""} disabled />
            </label>
            <label>
              <span className="label">
                Price <span className="required">*</span>
              </span>
              <input className="field" type="number" min={1} value={priceText} onChange={(event) => setPriceText(event.target.value)} />
            </label>
            <label>
              <span className="label">
                Duration <span className="required">*</span>
              </span>
              <select className="field" value={durationMinutes} onChange={(event) => setDurationMinutes(Number(event.target.value))}>
                {durationOptions.map((option) => (
                  <option key={option.minutes} value={option.minutes}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : (
          <div className="mt-7 grid gap-x-8 gap-y-5 md:grid-cols-2">
            <label>
              <span className="label">
                {isAddMore ? "More Slots" : "Number of Slots"} <span className="required">*</span>
              </span>
              <input className="field" type="number" min={1} value={count} onChange={(event) => setCount(Number(event.target.value))} />
              <span className="mt-2 block text-xs text-muted">
                Existing Slots: {existingSlots} | Total Slots: <strong className="text-brand-600">{totalSlots}</strong>
              </span>
            </label>
            <label>
              <span className="label">
                Price <span className="required">*</span>
              </span>
              <input
                className="field"
                type="number"
                min={0}
                value={priceText}
                onChange={(event) => setPriceText(event.target.value)}
                placeholder={isAddMore ? "Optional" : "1400"}
              />
            </label>
            <label>
              <span className={cn("label", isAddMore ? "text-slate-400" : "")}>
                Start Time <span className="required">*</span>
              </span>
              <div className="relative">
                <input
                  className={cn(isAddMore ? "field-muted pr-10" : "field pr-10")}
                  value={isAddMore ? formatTimeLabel(inheritedStartMinutes) : startTime}
                  onChange={(event) => setStartTime(event.target.value)}
                  disabled={isAddMore}
                />
                <CalendarDays className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </label>
            <label>
              <span className={cn("label", isAddMore ? "text-slate-400" : "")}>
                Duration <span className="required">*</span>
              </span>
              <select
                className={cn(isAddMore ? "field-muted" : "field")}
                value={isAddMore ? inheritedDurationMinutes : durationMinutes}
                onChange={(event) => setDurationMinutes(Number(event.target.value))}
                disabled={isAddMore}
              >
                {durationOptions.map((option) => (
                  <option key={option.minutes} value={option.minutes}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {isAddMore ? (
          <p className="mt-4 rounded-md bg-yellow-50 px-4 py-3 text-xs italic text-ink">
            Next slot time is calculated automatically from the last generated slot. Duration stays locked to the current sport batch.
          </p>
        ) : null}

        {error ? <p className="mt-4 text-sm font-medium text-red-600">{error}</p> : null}

        <div className="mt-7 flex justify-end gap-4 border-t border-line pt-5">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit}>
            {isEdit ? "Save Slot" : "Add Slots"}
          </Button>
        </div>
      </div>
    </div>
  );
}
