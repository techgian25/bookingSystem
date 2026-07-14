"use client";

import { useState } from "react";
import { Info, Tag } from "lucide-react";
import { sports } from "@/data/venue-data";
import { Button } from "@/components/ui/button";
import { FormCard } from "@/components/ui/form-card";
import { 
  getDiscountAmount, 
  formatCurrency 
} from "./venue-utils";
import { PriceMetric } from "./venue-components";
import { SlotModal } from "./slot-modal";
import { SportSlotSection, type SportConfig, type Slot } from "./sport-slot-section";

export function SportsPricing({
  discountEnabled,
  onDiscountChange,
  onDiscountConfigChange,
}: {
  discountEnabled: boolean;
  onDiscountChange: (value: boolean) => void;
  onDiscountConfigChange?: (value: { enabled: boolean; type: "percentage" | "fixed"; value: number }) => void;
}) {
  const [selectedSport, setSelectedSport] = useState("");
  const [sportConfigs, setSportConfigs] = useState<SportConfig[]>([]);
  const [slotModal, setSlotModal] = useState<{ mode: "add"; sportName: string } | { mode: "edit"; sportName: string; slotId: string } | null>(null);
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage");
  const [discountValue, setDiscountValue] = useState(10);
  const [message, setMessage] = useState("");

  const emitDiscountConfig = (enabled = discountEnabled, type = discountType, value = discountValue) => {
    onDiscountConfigChange?.({ enabled, type, value });
  };

  const selectedSportNames = sportConfigs.map((sport) => sport.name);
  const firstSlotPrice = sportConfigs.flatMap((sport) => sport.slots)[0]?.price ?? 1400;
  const normalizedDiscountValue = discountType === "percentage" ? Math.min(discountValue, 100) : discountValue;
  const discountAmount = getDiscountAmount(firstSlotPrice, discountType, normalizedDiscountValue);
  const memberPrice = Math.max(firstSlotPrice - discountAmount, 0);

  const addSport = () => {
    if (!selectedSport) {
      setMessage("Sport selection is required.");
      return;
    }

    if (selectedSportNames.includes(selectedSport)) {
      setMessage(`${selectedSport} is already selected.`);
      return;
    }

    setSportConfigs((current) => [...current, { name: selectedSport, slots: [] }]);
    setSelectedSport("");
    setMessage("");
  };

  const removeSport = (sportName: string) => {
    setSportConfigs((current) => current.filter((sport) => sport.name !== sportName));
  };

  const saveGeneratedSlots = (sportName: string, slots: Slot[]) => {
    setSportConfigs((current) =>
      current.map((sport) =>
        sport.name === sportName ? { ...sport, slots: [...sport.slots, ...slots] } : sport,
      ),
    );
  };

  const updateSlot = (sportName: string, slotId: string, price: number, durationMinutes: number) => {
    setSportConfigs((current) =>
      current.map((sport) => {
        if (sport.name !== sportName) return sport;

        const slotIndex = sport.slots.findIndex((slot) => slot.id === slotId);
        if (slotIndex === -1) return sport;

        const slots = sport.slots.map((slot) => ({ ...slot }));
        slots[slotIndex].price = price;
        slots[slotIndex].durationMinutes = durationMinutes;

        for (let index = slotIndex + 1; index < slots.length; index += 1) {
          slots[index].startMinutes = slots[index - 1].startMinutes + slots[index - 1].durationMinutes;
        }

        return { ...sport, slots };
      }),
    );
  };

  const deleteSlot = (sportName: string, slotId: string) => {
    setSportConfigs((current) =>
      current.map((sport) =>
        sport.name === sportName
          ? { ...sport, slots: sport.slots.filter((slot) => slot.id !== slotId) }
          : sport,
      ),
    );
  };

  return (
    <>
      <FormCard title="Sports & Pricing" description="Set pricing details for bookings and time slots">
        <div className="rounded-lg border border-line p-4">
          <div className="grid gap-3 md:grid-cols-[90px_1fr_auto] md:items-center">
            <span className="text-sm text-ink">Add Sport</span>
            <select className="field" value={selectedSport} onChange={(event) => setSelectedSport(event.target.value)}>
              <option value="" disabled>Select</option>
              {sports.map((sport) => (
                <option key={sport} disabled={selectedSportNames.includes(sport)}>{sport}</option>
              ))}
            </select>
            <Button type="button" size="sm" onClick={addSport}>Add Sport</Button>
          </div>
          {message ? <p className="mt-3 text-sm font-medium text-red-600">{message}</p> : null}
        </div>

        {sportConfigs.length === 0 ? (
          <div className="mt-5 rounded-lg border border-dashed border-line p-8 text-center">
            <p className="font-bold">No sport selected. Please select a sport to configure slots and pricing.</p>
          </div>
        ) : null}

        <div className="mt-5 space-y-5">
          {sportConfigs.map((sport) => (
            <SportSlotSection
              key={sport.name}
              sport={sport}
              onAddSlot={() => setSlotModal({ mode: "add", sportName: sport.name })}
              onEditSlot={(slotId) => setSlotModal({ mode: "edit", sportName: sport.name, slotId })}
              onDeleteSlot={(slotId) => deleteSlot(sport.name, slotId)}
              onRemoveSport={() => removeSport(sport.name)}
            />
          ))}
        </div>
      </FormCard>

      <FormCard
        title="Discount for Membership Holders"
        description="Offer a special discount on all slots for your members"
        action={
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              className="peer sr-only"
              checked={discountEnabled}
              onChange={(event) => {
                const nextValue = event.target.checked;
                onDiscountChange(nextValue);
                emitDiscountConfig(nextValue);
              }}
            />
            <span className="h-7 w-12 rounded-full bg-slate-300 transition peer-checked:bg-brand-500" />
            <span className="absolute left-1 h-5 w-5 rounded-full bg-white transition peer-checked:translate-x-5" />
          </label>
        }
      >
        {discountEnabled ? (
          <>
            <span className="mb-5 inline-flex rounded-md bg-brand-50 px-3 py-1 text-sm text-brand-600 md:absolute md:ml-[290px] md:mt-[-70px]">Recommended</span>
        <div className="grid gap-5 lg:grid-cols-[1fr_1fr_300px]">
          <label>
            <span className="label">Discount Type <Info className="inline h-3.5 w-3.5" /></span>
            <select className="field" value={discountType} onChange={(event) => setDiscountType(event.target.value as "percentage" | "fixed")}>
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount</option>
            </select>
          </label>
          <label>
            <span className="label">Discount Value</span>
            <div className="relative">
              <input
                className="field pr-9"
                min={0}
                max={discountType === "percentage" ? 100 : undefined}
                type="number"
                value={discountValue}
                onChange={(event) => {
                  const nextValue = Math.max(Number(event.target.value), 0);
                  setDiscountValue(nextValue);
                  emitDiscountConfig(discountEnabled, discountType, nextValue);
                }}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">{discountType === "percentage" ? "%" : "₹"}</span>
            </div>
            {discountType === "percentage" && discountValue > 100 ? (
              <span className="mt-2 block text-xs text-red-600">Membership discount cannot exceed 100%.</span>
            ) : null}
          </label>
          <div className="flex items-center gap-4 rounded-lg border border-brand-100 bg-brand-50 p-4">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand-600"><Tag className="h-4 w-4" /></span>
            <p className="text-xs leading-5 text-muted"><strong className="block text-brand-700">Applies to all slots</strong>This discount will be applied to the price of all slots for members only.</p>
          </div>
        </div>
        <div className="my-6 border-t border-dashed border-line" />
        <p className="mb-4 flex items-center gap-2 text-sm"><span className="grid h-5 w-5 place-items-center rounded-full bg-brand-50 text-brand-600">⊙</span> Price Example</p>
        <div className="grid gap-4 rounded-lg border border-line p-5 md:grid-cols-3">
          <PriceMetric label="Original Price" value={formatCurrency(firstSlotPrice)} strike={discountEnabled && discountAmount > 0} />
          <PriceMetric label={discountType === "percentage" ? `${normalizedDiscountValue}% Discount` : "Fixed Discount"} value={`- ${formatCurrency(discountAmount)}`} green />
          <PriceMetric label="Member Price" value={formatCurrency(memberPrice)} green strong />
        </div>
        <p className="mt-4 rounded-md bg-sky-100 px-4 py-3 text-xs italic text-ink">
          <Info className="mr-2 inline h-4 w-4" /> Ensure member validation at check-in. Discounts will be applied as configured here.
        </p>
          </>
        ) : null}
      </FormCard>

      <SlotModal
        modal={slotModal}
        sports={sportConfigs}
        onClose={() => setSlotModal(null)}
        onGenerate={saveGeneratedSlots}
        onUpdate={updateSlot}
      />
    </>
  );
}
