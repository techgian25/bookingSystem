"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddSlotsModal } from "../modals/slot-modal";

type PriceType = "same" | "split";

export type CourtSlot = {
  id: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  priceType: PriceType;
  price?: number;
  weekdayPrice?: number;
  weekendPrice?: number;
};

export type CourtSlotsMap = Record<string, CourtSlot[]>;

type SlotDraft = {
  startTime: string;
  endTime: string;
  durationMinutes: number;
  priceType: PriceType;
  price: number;
  weekdayPrice: number;
  weekendPrice: number;
};

const DURATION_OPTIONS = [
  { label: "30 Min", value: 30 },
  { label: "45 Min", value: 45 },
  { label: "1 Hour", value: 60 },
  { label: "1.5 Hour", value: 90 },
  { label: "2 Hour", value: 120 },
  { label: "3 Hour", value: 180 },
];

const DEFAULT_START_TIME = "06:00";
const DEFAULT_END_TIME = "19:00";

const createDraft = (slot?: CourtSlot): SlotDraft => ({
  startTime: slot?.startTime ?? DEFAULT_START_TIME,
  endTime: slot?.endTime ?? addMinutes(DEFAULT_START_TIME, 60),
  durationMinutes: slot?.durationMinutes ?? 60,
  priceType: slot?.priceType ?? "same",
  price: slot?.price ?? 1400,
  weekdayPrice: slot?.weekdayPrice ?? 1400,
  weekendPrice: slot?.weekendPrice ?? 1600,
});

const createSlotFromDraft = (draft: SlotDraft, id: string): CourtSlot => ({
  id,
  startTime: draft.startTime,
  endTime: draft.endTime,
  durationMinutes: draft.durationMinutes,
  priceType: draft.priceType,
  price: draft.priceType === "same" ? draft.price : undefined,
  weekdayPrice: draft.priceType === "split" ? draft.weekdayPrice : undefined,
  weekendPrice: draft.priceType === "split" ? draft.weekendPrice : undefined,
});

const createEmptySlot = (previousSlot?: CourtSlot): CourtSlot => {
  const startTime = previousSlot?.endTime ?? DEFAULT_START_TIME;
  const durationMinutes = previousSlot?.durationMinutes ?? 60;

  return {
    id: createId(),
    startTime,
    endTime: addMinutes(startTime, durationMinutes),
    durationMinutes,
    priceType: previousSlot?.priceType ?? "same",
    price: previousSlot?.price ?? 1400,
    weekdayPrice: previousSlot?.weekdayPrice ?? 1400,
    weekendPrice: previousSlot?.weekendPrice ?? 1600,
  };
};

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function parseTimeToMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function formatMinutesToTime(totalMinutes: number) {
  const safeMinutes = ((totalMinutes % 1440) + 1440) % 1440;
  const hours = String(Math.floor(safeMinutes / 60)).padStart(2, "0");
  const minutes = String(safeMinutes % 60).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function addMinutes(time: string, minutesToAdd: number) {
  return formatMinutesToTime(parseTimeToMinutes(time) + minutesToAdd);
}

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

function normalizeDraftWithDuration(draft: SlotDraft, durationMinutes: number) {
  return {
    ...draft,
    durationMinutes,
    endTime: addMinutes(draft.startTime, durationMinutes),
  };
}

function normalizeDraftWithStart(draft: SlotDraft, startTime: string) {
  return {
    ...draft,
    startTime,
    endTime: addMinutes(startTime, draft.durationMinutes),
  };
}

function normalizeDraftWithEnd(draft: SlotDraft, endTime: string) {
  const nextDuration = Math.max(parseTimeToMinutes(endTime) - parseTimeToMinutes(draft.startTime), 30);
  return {
    ...draft,
    endTime,
    durationMinutes: nextDuration,
  };
}

function normalizePreviewDraftWithEnd(draft: SlotDraft, endTime: string) {
  return {
    ...draft,
    endTime,
  };
}

function syncSlotsAfterChange(slots: CourtSlot[], changedIndex: number) {
  const nextSlots = slots.map((slot) => ({ ...slot }));

  if (nextSlots.length === 0) {
    return nextSlots;
  }

  if (changedIndex >= 0) {
    nextSlots[changedIndex].endTime = addMinutes(
      nextSlots[changedIndex].startTime,
      nextSlots[changedIndex].durationMinutes,
    );
  }

  for (let index = changedIndex + 1; index < nextSlots.length; index += 1) {
    nextSlots[index].startTime = nextSlots[index - 1].endTime;
    nextSlots[index].endTime = addMinutes(
      nextSlots[index].startTime,
      nextSlots[index].durationMinutes,
    );
  }

  return nextSlots;
}

function buildSlotsFromDraft(
  startTime: string,
  endTime: string,
  durationMinutes: number,
  pricing: Pick<SlotDraft, "priceType" | "price" | "weekdayPrice" | "weekendPrice">,
) {
  const startMinutes = parseTimeToMinutes(startTime);
  const endMinutes = parseTimeToMinutes(endTime);
  const totalMinutes = endMinutes - startMinutes;

  if (totalMinutes < durationMinutes || durationMinutes <= 0) {
    return [];
  }

  const slotCount = Math.floor(totalMinutes / durationMinutes);

  return Array.from({ length: slotCount }, (_, index) => {
    const slotStart = formatMinutesToTime(startMinutes + index * durationMinutes);
    const slotEnd = addMinutes(slotStart, durationMinutes);

    return {
      id: createId(),
      startTime: slotStart,
      endTime: slotEnd,
      durationMinutes,
      priceType: pricing.priceType,
      price: pricing.priceType === "same" ? pricing.price : undefined,
      weekdayPrice: pricing.priceType === "split" ? pricing.weekdayPrice : undefined,
      weekendPrice: pricing.priceType === "split" ? pricing.weekendPrice : undefined,
    } satisfies CourtSlot;
  });
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/70 px-3 py-2">
      <p className="text-[11px] text-muted">{label}</p>
      <p className="mt-1 text-sm font-semibold text-ink">{value}</p>
    </div>
  );
}

export function CourtSlotsSection({
  sportName,
  courts,
  courtSlots,
  onSlotsChange,
  onRemoveCourt,
}: {
  sportName: string;
  courts: string[];
  courtSlots: CourtSlotsMap;
  onSlotsChange: (sportName: string, courtName: string, slots: CourtSlot[]) => void;
  onRemoveCourt: (sportName: string, courtName: string) => void;
}) {
  const [expandedCourts, setExpandedCourts] = useState<Record<string, boolean>>({});
  const [modalCourt, setModalCourt] = useState<string | null>(null);
  const [modalDraft, setModalDraft] = useState<SlotDraft>(() => createDraft());
  const [editingRows, setEditingRows] = useState<Record<string, string | null>>({});
  const [rowDrafts, setRowDrafts] = useState<Record<string, SlotDraft>>({});
  const [newRowCourts, setNewRowCourts] = useState<Record<string, CourtSlot | null>>({});
  const [courtMessages, setCourtMessages] = useState<Record<string, string>>({});

  const modalSummary = useMemo(() => {
    const totalMinutes =
      parseTimeToMinutes(modalDraft.endTime) - parseTimeToMinutes(modalDraft.startTime);
    const previewSlots = buildSlotsFromDraft(
      modalDraft.startTime,
      modalDraft.endTime,
      modalDraft.durationMinutes,
      modalDraft,
    );

    return {
      totalMinutes,
      totalSlots: previewSlots.length,
      previewSlots,
    };
  }, [modalDraft]);

  const openAddSlots = (courtName: string) => {
    const slots = courtSlots[courtName] ?? [];

    if (slots.length > 0) {
      setExpandedCourts((current) => ({ ...current, [courtName]: true }));
      return;
    }

    setCourtMessages((current) => ({ ...current, [courtName]: "" }));
    setModalCourt(courtName);
    setModalDraft(createDraft());
  };

  const closeModal = () => {
    setModalCourt(null);
    setModalDraft(createDraft());
  };

  const saveGeneratedSlots = () => {
    if (!modalCourt) return;

    const generatedSlots = buildSlotsFromDraft(
      modalDraft.startTime,
      modalDraft.endTime,
      modalDraft.durationMinutes,
      modalDraft,
    );

    if (generatedSlots.length === 0) {
      setCourtMessages((current) => ({
        ...current,
        [modalCourt]: "Please choose a valid time range and duration.",
      }));
      return;
    }

    onSlotsChange(sportName, modalCourt, generatedSlots);
    setExpandedCourts((current) => ({ ...current, [modalCourt]: true }));
    setCourtMessages((current) => ({ ...current, [modalCourt]: "" }));
    closeModal();
  };

  const startEditing = (courtName: string, slot: CourtSlot) => {
    setExpandedCourts((current) => ({ ...current, [courtName]: true }));
    setEditingRows((current) => ({ ...current, [courtName]: slot.id }));
    setRowDrafts((current) => ({ ...current, [`${courtName}:${slot.id}`]: createDraft(slot) }));
  };

  const cancelEditing = (courtName: string, slotId: string) => {
    setEditingRows((current) => ({ ...current, [courtName]: null }));
    setRowDrafts((current) => {
      const nextValue = { ...current };
      delete nextValue[`${courtName}:${slotId}`];
      return nextValue;
    });
  };

  const saveRow = (courtName: string, slotId: string) => {
    const draft = rowDrafts[`${courtName}:${slotId}`];
    const slots = courtSlots[courtName] ?? [];
    const slotIndex = slots.findIndex((slot) => slot.id === slotId);

    if (!draft || slotIndex === -1) return;

    const nextSlots = slots.map((slot) => ({ ...slot }));
    nextSlots[slotIndex] = createSlotFromDraft(draft, slotId);

    onSlotsChange(sportName, courtName, syncSlotsAfterChange(nextSlots, slotIndex));
    setEditingRows((current) => ({ ...current, [courtName]: null }));
  };

  const deleteRow = (courtName: string, slotId: string) => {
    const slots = courtSlots[courtName] ?? [];
    const deletedIndex = slots.findIndex((slot) => slot.id === slotId);
    const nextSlots = slots.filter((slot) => slot.id !== slotId).map((slot) => ({ ...slot }));

    if (deletedIndex > 0) {
      for (let index = deletedIndex; index < nextSlots.length; index += 1) {
        nextSlots[index].startTime = nextSlots[index - 1].endTime;
        nextSlots[index].endTime = addMinutes(
          nextSlots[index].startTime,
          nextSlots[index].durationMinutes,
        );
      }
    }

    onSlotsChange(sportName, courtName, nextSlots);

    setEditingRows((current) => {
      if (current[courtName] !== slotId) return current;
      return { ...current, [courtName]: null };
    });
  };

  const startNewRow = (courtName: string) => {
    const slots = courtSlots[courtName] ?? [];
    const nextSlot = createEmptySlot(slots[slots.length - 1]);
    setExpandedCourts((current) => ({ ...current, [courtName]: true }));
    setNewRowCourts((current) => ({ ...current, [courtName]: nextSlot }));
  };

  const cancelNewRow = (courtName: string) => {
    setNewRowCourts((current) => ({ ...current, [courtName]: null }));
  };

  const saveNewRow = (courtName: string) => {
    const draftSlot = newRowCourts[courtName];
    const slots = courtSlots[courtName] ?? [];

    if (!draftSlot) return;

    onSlotsChange(sportName, courtName, syncSlotsAfterChange([...slots, draftSlot], slots.length));
    setNewRowCourts((current) => ({ ...current, [courtName]: null }));
  };

  const updateExistingDraft = (
    courtName: string,
    slotId: string,
    updater: (draft: SlotDraft) => SlotDraft,
  ) => {
    setRowDrafts((current) => {
      const key = `${courtName}:${slotId}`;
      const activeDraft = current[key];
      if (!activeDraft) return current;

      return {
        ...current,
        [key]: updater(activeDraft),
      };
    });
  };

  const updateNewRow = (
    courtName: string,
    updater: (slot: CourtSlot) => CourtSlot,
  ) => {
    setNewRowCourts((current) => {
      const slot = current[courtName];
      if (!slot) return current;

      return {
        ...current,
        [courtName]: updater(slot),
      };
    });
  };

  const renderPriceValue = (slot: CourtSlot) => {
    if (slot.priceType === "split") {
      return (
        <>
          <td className="px-3 py-4 text-lg text-ink">{slot.weekdayPrice ?? 0}</td>
          <td className="px-3 py-4 text-lg text-ink">{slot.weekendPrice ?? 0}</td>
        </>
      );
    }

    return <td className="px-3 py-4 text-lg text-ink">{slot.price ?? 0}</td>;
  };

  return (
    <>
      <div className="space-y-4">
        {courts.map((court, index) => {
          const slots = courtSlots[court] ?? [];
          const isExpanded = expandedCourts[court] ?? slots.length > 0;
          const editingSlotId = editingRows[court] ?? null;
          const newSlot = newRowCourts[court] ?? null;
          const showSplitPrice =
            slots.some((slot) => slot.priceType === "split") || newSlot?.priceType === "split";

          return (
            <div key={court} className="rounded-2xl border border-[#cfe4d4] bg-white px-4 py-4">
              <div className="grid gap-4 md:grid-cols-[auto_1fr_auto_auto_auto] md:items-center">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-[#ddf6ea] text-base font-semibold text-[#1f9d64]">
                  C{index + 1}
                </div>
                <div>
                  <p className="text-2xl font-semibold text-ink">{court}</p>
                </div>
                <p className="text-sm italic text-muted md:justify-self-end">
                  {slots.length > 0
                    ? `${slots.length} slot${slots.length > 1 ? "s" : ""} added`
                    : "No time slots added yet"}
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-11 px-6"
                  onClick={() => openAddSlots(court)}
                >
                  Add Slots
                </Button>
                <div className="flex items-center gap-2 md:justify-self-end">
                  <button
                    type="button"
                    className="grid h-11 w-11 place-items-center rounded-md border border-line bg-white text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                    onClick={() => onRemoveCourt(sportName, court)}
                    aria-label={`Remove ${court}`}
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    className="grid h-11 w-11 place-items-center rounded-md border border-line bg-white text-slate-500 transition hover:bg-slate-50"
                    onClick={() =>
                      setExpandedCourts((current) => ({ ...current, [court]: !isExpanded }))
                    }
                    aria-label={isExpanded ? `Collapse ${court}` : `Expand ${court}`}
                  >
                    {isExpanded ? (
                      <ChevronUp className="h-5 w-5" />
                    ) : (
                      <ChevronDown className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {courtMessages[court] ? (
                <p className="mt-3 text-sm font-medium text-red-600">{courtMessages[court]}</p>
              ) : null}

              {isExpanded && slots.length > 0 ? (
                <div className="mt-5 overflow-hidden rounded-2xl border border-[#d9eadf]">
                  <div className="overflow-x-auto">
                    <table className="min-w-full">
                      <thead className="bg-[#e6f6ef] text-left">
                        <tr className="text-lg font-semibold text-ink">
                          <th className="px-3 py-4">Start Time</th>
                          <th className="px-3 py-4">End Time</th>
                          <th className="px-3 py-4">Duration</th>
                          {showSplitPrice ? (
                            <>
                              <th className="px-3 py-4">Weekday Price</th>
                              <th className="px-3 py-4">Weekend Price</th>
                            </>
                          ) : (
                            <th className="px-3 py-4">Price</th>
                          )}
                          <th className="px-3 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {slots.map((slot) => {
                          const isEditing = editingSlotId === slot.id;
                          const draft = rowDrafts[`${court}:${slot.id}`];

                          return (
                            <tr key={slot.id} className="border-t border-[#e4ebe6] align-top">
                              {isEditing && draft ? (
                                <>
                                  <td className="px-3 py-4">
                                    <input
                                      type="time"
                                      className="field min-w-[150px]"
                                      value={draft.startTime}
                                      onChange={(event) =>
                                        updateExistingDraft(court, slot.id, (current) =>
                                          normalizeDraftWithStart(current, event.target.value),
                                        )
                                      }
                                    />
                                  </td>
                                  <td className="px-3 py-4">
                                    <input
                                      type="time"
                                      className="field min-w-[150px]"
                                      value={draft.endTime}
                                      onChange={(event) =>
                                        updateExistingDraft(court, slot.id, (current) =>
                                          normalizeDraftWithEnd(current, event.target.value),
                                        )
                                      }
                                    />
                                  </td>
                                  <td className="px-3 py-4">
                                    <select
                                      className="field min-w-[130px]"
                                      value={draft.durationMinutes}
                                      onChange={(event) =>
                                        updateExistingDraft(court, slot.id, (current) =>
                                          normalizeDraftWithDuration(
                                            current,
                                            Number(event.target.value),
                                          ),
                                        )
                                      }
                                    >
                                      {DURATION_OPTIONS.map((option) => (
                                        <option key={option.value} value={option.value}>
                                          {option.label}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                  {showSplitPrice ? (
                                    <>
                                      <td className="px-3 py-4">
                                        <input
                                          type="number"
                                          className="field min-w-[130px]"
                                          value={
                                            draft.priceType === "same"
                                              ? draft.price
                                              : draft.weekdayPrice
                                          }
                                          onChange={(event) =>
                                            updateExistingDraft(court, slot.id, (current) =>
                                              current.priceType === "same"
                                                ? {
                                                  ...current,
                                                  price: Number(event.target.value) || 0,
                                                }
                                                : {
                                                  ...current,
                                                  weekdayPrice:
                                                    Number(event.target.value) || 0,
                                                },
                                            )
                                          }
                                        />
                                      </td>
                                      <td className="px-3 py-4">
                                        <input
                                          type="number"
                                          className="field min-w-[130px]"
                                          value={
                                            draft.priceType === "same"
                                              ? draft.price
                                              : draft.weekendPrice
                                          }
                                          onChange={(event) =>
                                            updateExistingDraft(court, slot.id, (current) =>
                                              current.priceType === "same"
                                                ? {
                                                  ...current,
                                                  price: Number(event.target.value) || 0,
                                                }
                                                : {
                                                  ...current,
                                                  weekendPrice:
                                                    Number(event.target.value) || 0,
                                                },
                                            )
                                          }
                                        />
                                      </td>
                                    </>
                                  ) : (
                                    <td className="px-3 py-4">
                                      <input
                                        type="number"
                                        className="field min-w-[130px]"
                                        value={draft.price}
                                        onChange={(event) =>
                                          updateExistingDraft(court, slot.id, (current) => ({
                                            ...current,
                                            price: Number(event.target.value) || 0,
                                          }))
                                        }
                                      />
                                    </td>
                                  )}
                                  <td className="px-3 py-4">
                                    <div className="flex justify-end gap-3">
                                      <button
                                        type="button"
                                        className="grid h-11 w-11 place-items-center rounded-md bg-slate-100 text-slate-500 transition hover:bg-green-50 hover:text-green-600"
                                        onClick={() => saveRow(court, slot.id)}
                                        aria-label={`Save ${court} slot`}
                                      >
                                        <Save className="h-5 w-5" />
                                      </button>
                                      <button
                                        type="button"
                                        className="grid h-11 w-11 place-items-center rounded-md bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                                        onClick={() => cancelEditing(court, slot.id)}
                                        aria-label={`Cancel editing for ${court} slot`}
                                      >
                                        <X className="h-5 w-5" />
                                      </button>
                                    </div>
                                  </td>
                                </>
                              ) : (
                                <>
                                  <td className="px-3 py-4 text-lg text-ink">
                                    {formatTime(slot.startTime)}
                                  </td>
                                  <td className="px-3 py-4 text-lg text-ink">
                                    {formatTime(slot.endTime)}
                                  </td>
                                  <td className="px-3 py-4 text-lg text-ink">
                                    {formatDuration(slot.durationMinutes)}
                                  </td>
                                  {renderPriceValue(slot)}
                                  <td className="px-3 py-4">
                                    <div className="flex justify-end gap-3">
                                      <button
                                        type="button"
                                        className="grid h-11 w-11 place-items-center rounded-md bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-ink"
                                        onClick={() => startEditing(court, slot)}
                                        aria-label={`Edit ${court} slot`}
                                      >
                                        <Pencil className="h-5 w-5" />
                                      </button>
                                      <button
                                        type="button"
                                        className="grid h-11 w-11 place-items-center rounded-md bg-slate-100 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                                        onClick={() => deleteRow(court, slot.id)}
                                        aria-label={`Delete ${court} slot`}
                                      >
                                        <Trash2 className="h-5 w-5" />
                                      </button>
                                    </div>
                                  </td>
                                </>
                              )}
                            </tr>
                          );
                        })}

                        {newSlot ? (
                          <tr className="border-t border-[#e4ebe6] align-top">
                            <td className="px-3 py-4">
                              <input
                                type="time"
                                className="field min-w-[150px]"
                                value={newSlot.startTime}
                                onChange={(event) =>
                                  updateNewRow(court, (current) => ({
                                    ...current,
                                    startTime: event.target.value,
                                    endTime: addMinutes(
                                      event.target.value,
                                      current.durationMinutes,
                                    ),
                                  }))
                                }
                              />
                            </td>
                            <td className="px-3 py-4">
                              <input
                                type="time"
                                className="field min-w-[150px]"
                                value={newSlot.endTime}
                                onChange={(event) =>
                                  updateNewRow(court, (current) => {
                                    const durationMinutes = Math.max(
                                      parseTimeToMinutes(event.target.value) -
                                      parseTimeToMinutes(current.startTime),
                                      30,
                                    );

                                    return {
                                      ...current,
                                      endTime: event.target.value,
                                      durationMinutes,
                                    };
                                  })
                                }
                              />
                            </td>
                            <td className="px-3 py-4">
                              <select
                                className="field min-w-[130px]"
                                value={newSlot.durationMinutes}
                                onChange={(event) =>
                                  updateNewRow(court, (current) => ({
                                    ...current,
                                    durationMinutes: Number(event.target.value),
                                    endTime: addMinutes(
                                      current.startTime,
                                      Number(event.target.value),
                                    ),
                                  }))
                                }
                              >
                                {DURATION_OPTIONS.map((option) => (
                                  <option key={option.value} value={option.value}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                            {showSplitPrice ? (
                              <>
                                <td className="px-3 py-4">
                                  <input
                                    type="number"
                                    className="field min-w-[130px]"
                                    value={
                                      newSlot.priceType === "same"
                                        ? newSlot.price ?? 0
                                        : newSlot.weekdayPrice ?? 0
                                    }
                                    onChange={(event) =>
                                      updateNewRow(court, (current) =>
                                        current.priceType === "same"
                                          ? {
                                            ...current,
                                            price: Number(event.target.value) || 0,
                                          }
                                          : {
                                            ...current,
                                            weekdayPrice: Number(event.target.value) || 0,
                                          },
                                      )
                                    }
                                  />
                                </td>
                                <td className="px-3 py-4">
                                  <input
                                    type="number"
                                    className="field min-w-[130px]"
                                    value={
                                      newSlot.priceType === "same"
                                        ? newSlot.price ?? 0
                                        : newSlot.weekendPrice ?? 0
                                    }
                                    onChange={(event) =>
                                      updateNewRow(court, (current) =>
                                        current.priceType === "same"
                                          ? {
                                            ...current,
                                            price: Number(event.target.value) || 0,
                                          }
                                          : {
                                            ...current,
                                            weekendPrice: Number(event.target.value) || 0,
                                          },
                                      )
                                    }
                                  />
                                </td>
                              </>
                            ) : (
                              <td className="px-3 py-4">
                                <input
                                  type="number"
                                  className="field min-w-[130px]"
                                  value={newSlot.price ?? 0}
                                  onChange={(event) =>
                                    updateNewRow(court, (current) => ({
                                      ...current,
                                      price: Number(event.target.value) || 0,
                                    }))
                                  }
                                />
                              </td>
                            )}
                            <td className="px-3 py-4">
                              <div className="flex justify-end gap-3">
                                <button
                                  type="button"
                                  className="grid h-11 w-11 place-items-center rounded-md bg-slate-100 text-slate-500 transition hover:bg-green-50 hover:text-green-600"
                                  onClick={() => saveNewRow(court)}
                                  aria-label={`Save new slot for ${court}`}
                                >
                                  <Save className="h-5 w-5" />
                                </button>
                                <button
                                  type="button"
                                  className="grid h-11 w-11 place-items-center rounded-md bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                                  onClick={() => cancelNewRow(court)}
                                  aria-label={`Cancel new slot for ${court}`}
                                >
                                  <X className="h-5 w-5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ) : null}
                      </tbody>
                    </table>
                  </div>

                  <div className="border-t border-[#e4ebe6] px-4 py-4">
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 transition hover:text-green-800"
                      onClick={() => startNewRow(court)}
                    >
                      <Plus className="h-4 w-4" />
                      Add Slot
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* {modalCourt ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between rounded-t-2xl bg-[#e6f6ef] px-6 py-5">
              <div>
                <h3 className="text-2xl font-semibold text-ink">Add New Slots</h3>
                <p className="mt-1 text-sm text-muted">
                  Create multiple booking slots for <span className="font-medium">{modalCourt}</span>.
                </p>
              </div>
              <button
                type="button"
                className="text-slate-500 transition hover:text-ink"
                onClick={closeModal}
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
                      value={modalDraft.startTime}
                      onChange={(event) =>
                        setModalDraft((current) =>
                          normalizeDraftWithStart(current, event.target.value),
                        )
                      }
                    />
                    <CalendarDays className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  </div>
                </label>

                <label>
                  <span className="label">End Time (Day) *</span>
                  <div className="relative">
                    <input
                      type="time"
                      className="field pr-10"
                      value={modalDraft.endTime}
                      onChange={(event) =>
                        setModalDraft((current) =>
                          normalizePreviewDraftWithEnd(current, event.target.value),
                        )
                      }
                    />
                    <CalendarDays className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  </div>
                </label>

                <label>
                  <span className="label">Duration *</span>
                  <select
                    className="field"
                    value={modalDraft.durationMinutes}
                    onChange={(event) =>
                      setModalDraft((current) =>
                        normalizeDraftWithDuration(current, Number(event.target.value)),
                      )
                    }
                  >
                    {DURATION_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span className="label">Price Type *</span>
                  <select
                    className="field"
                    value={modalDraft.priceType}
                    onChange={(event) =>
                      setModalDraft((current) => ({
                        ...current,
                        priceType: event.target.value as PriceType,
                      }))
                    }
                  >
                    <option value="same">Same price for all days</option>
                    <option value="split">Different price for days</option>
                  </select>
                </label>
              </div>

              <div className="rounded-xl border border-[#d9ebdf] p-4">
                {modalDraft.priceType === "same" ? (
                  <label className="block">
                    <span className="label">Price *</span>
                    <input
                      type="number"
                      className="field mt-2"
                      value={modalDraft.price}
                      onChange={(event) =>
                        setModalDraft((current) => ({
                          ...current,
                          price: Number(event.target.value) || 0,
                        }))
                      }
                    />
                  </label>
                ) : (
                  <div className="grid gap-5 md:grid-cols-2">
                    <label>
                      <span className="label">Mon-Fri Price *</span>
                      <input
                        type="number"
                        className="field mt-2"
                        value={modalDraft.weekdayPrice}
                        onChange={(event) =>
                          setModalDraft((current) => ({
                            ...current,
                            weekdayPrice: Number(event.target.value) || 0,
                          }))
                        }
                      />
                    </label>
                    <label>
                      <span className="label">Sat-Sun Price *</span>
                      <input
                        type="number"
                        className="field mt-2"
                        value={modalDraft.weekendPrice}
                        onChange={(event) =>
                          setModalDraft((current) => ({
                            ...current,
                            weekendPrice: Number(event.target.value) || 0,
                          }))
                        }
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="grid gap-3 rounded-xl border border-[#d9ebdf] bg-[#f9fbf8] p-4 md:grid-cols-4">
                <StatCard
                  label="Time Range"
                  value={`${formatTime(modalDraft.startTime)} - ${formatTime(modalDraft.endTime)}`}
                />
                <StatCard
                  label="Total Hour"
                  value={`${Math.max(modalSummary.totalMinutes, 0) / 60} hour`}
                />
                <StatCard
                  label="Duration"
                  value={formatDuration(modalDraft.durationMinutes)}
                />
                <StatCard label="Total Slots Created" value={String(modalSummary.totalSlots)} />
              </div>

              <div className="rounded-xl border border-[#d9ebdf] bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="text-sm font-semibold text-ink">Slot Preview</h4>
                  <span className="text-sm font-medium text-green-700">
                    Total Slots to be Created: {modalSummary.totalSlots}
                  </span>
                </div>

                {modalSummary.previewSlots.length > 0 ? (
                  <div className="mt-4 space-y-2">
                    {modalSummary.previewSlots.map((slot, index) => (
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
                    onClick={closeModal}
                  >
                    Cancel
                  </button>
                  <Button type="button" size="sm" className="h-11 px-6" onClick={saveGeneratedSlots}>
                    <Plus className="h-4 w-4" />
                    Add Slots
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null} */}

      <AddSlotsModal
        open={Boolean(modalCourt)}
        courtName={modalCourt}
        draft={modalDraft}
        totalMinutes={modalSummary.totalMinutes}
        totalSlots={modalSummary.totalSlots}
        previewSlots={modalSummary.previewSlots}
        durationOptions={DURATION_OPTIONS}
        onClose={closeModal}
        onSave={saveGeneratedSlots}
        onStartTimeChange={(value) =>
          setModalDraft((current) => normalizeDraftWithStart(current, value))
        }
        onEndTimeChange={(value) =>
          setModalDraft((current) => normalizePreviewDraftWithEnd(current, value))
        }
        onDurationChange={(value) =>
          setModalDraft((current) => normalizeDraftWithDuration(current, value))
        }
        onPriceTypeChange={(value) =>
          setModalDraft((current) => ({
            ...current,
            priceType: value,
          }))
        }
        onPriceChange={(value) =>
          setModalDraft((current) => ({
            ...current,
            price: value,
          }))
        }
        onWeekdayPriceChange={(value) =>
          setModalDraft((current) => ({
            ...current,
            weekdayPrice: value,
          }))
        }
        onWeekendPriceChange={(value) =>
          setModalDraft((current) => ({
            ...current,
            weekendPrice: value,
          }))
        }
      />
    </>
  );
}
