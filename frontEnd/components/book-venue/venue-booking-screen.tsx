"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Info,
  MapPin,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Sport = {
  id: string;
  name: string;
};

type Court = {
  id: string;
  sportId: string;
  name: string;
  openTime: string;
  closeTime: string;
  slotMinutes: number;
  pricePerSlot: number;
  closedDates?: string[];
  blockedStartTimes?: Record<string, string[]>;
};

type MembershipRecord = {
  cardNumber: string;
  holderName: string;
  discountPercentage: number;
  active: boolean;
};

type SlotOption = {
  id: string;
  startTime: string;
  endTime: string;
  label: string;
  price: number;
  available: boolean;
  sequence: number;
};

type BookingItem = {
  id: string;
  sportId: string;
  sportName: string;
  bookingDate: string;
  courtId: string;
  courtName: string;
  slotIds: string[];
  slotLabels: string[];
  durationMinutes: number;
  price: number;
};

type BookingCatalog = {
  sports: Sport[];
  courts: Court[];
  memberships: MembershipRecord[];
};

type VerifiedMembership = {
  cardNumber: string;
  holderName: string;
  discountPercentage: number;
};

type BookingDraft = {
  sportId: string;
  bookingDate: string;
  courtId: string;
  selectedSlotIds: string[];
};

type DraftSlotSelections = Record<string, string[]>;

const STORAGE_KEYS = {
  catalog: "venue-booking-catalog-v1",
  cart: "venue-booking-cart-v1",
} as const;

const DEFAULT_CATALOG: BookingCatalog = {
  sports: [
    { id: "pickleball", name: "Pickleball" },
    { id: "cricket", name: "Cricket" },
    { id: "badminton", name: "Badminton" },
  ],
  courts: [
    {
      id: "pickleball-court-1",
      sportId: "pickleball",
      name: "Outdoor Synthetic Court 1",
      openTime: "06:00",
      closeTime: "22:00",
      slotMinutes: 60,
      pricePerSlot: 1400,
      blockedStartTimes: {
        "2026-07-21": ["10:00", "16:00"],
        "2026-07-22": ["07:00", "18:00"],
      },
    },
    {
      id: "pickleball-court-2",
      sportId: "pickleball",
      name: "Outdoor Synthetic Court 2",
      openTime: "07:00",
      closeTime: "21:00",
      slotMinutes: 60,
      pricePerSlot: 1350,
      blockedStartTimes: {
        "2026-07-21": ["13:00", "14:00"],
      },
    },
    {
      id: "cricket-court-1",
      sportId: "cricket",
      name: "Outdoor Synthetic Court 5",
      openTime: "08:00",
      closeTime: "20:00",
      slotMinutes: 120,
      pricePerSlot: 2800,
      blockedStartTimes: {
        "2026-07-21": ["12:00"],
      },
    },
    {
      id: "badminton-court-1",
      sportId: "badminton",
      name: "Arena Court A",
      openTime: "06:00",
      closeTime: "23:00",
      slotMinutes: 60,
      pricePerSlot: 900,
      blockedStartTimes: {
        "2026-07-21": ["17:00", "18:00"],
      },
    },
  ],
  memberships: [
    {
      cardNumber: "MEM-1001",
      holderName: "Aarav Sharma",
      discountPercentage: 10,
      active: true,
    },
    {
      cardNumber: "MEM-2026",
      holderName: "Diya Verma",
      discountPercentage: 15,
      active: true,
    },
  ],
};

const DEFAULT_DRAFT: BookingDraft = {
  sportId: "",
  bookingDate: "",
  courtId: "",
  selectedSlotIds: [],
};

const todayDate = "2026-07-20";

const bookingRepository = {
  getCatalog(): BookingCatalog {
    if (typeof window === "undefined") return DEFAULT_CATALOG;

    const savedValue = window.localStorage.getItem(STORAGE_KEYS.catalog);
    if (!savedValue) {
      window.localStorage.setItem(STORAGE_KEYS.catalog, JSON.stringify(DEFAULT_CATALOG));
      return DEFAULT_CATALOG;
    }

    try {
      return JSON.parse(savedValue) as BookingCatalog;
    } catch {
      window.localStorage.setItem(STORAGE_KEYS.catalog, JSON.stringify(DEFAULT_CATALOG));
      return DEFAULT_CATALOG;
    }
  },

  getCart(): BookingItem[] {
    if (typeof window === "undefined") return [];

    const savedValue = window.localStorage.getItem(STORAGE_KEYS.cart);
    if (!savedValue) return [];

    try {
      return JSON.parse(savedValue) as BookingItem[];
    } catch {
      window.localStorage.removeItem(STORAGE_KEYS.cart);
      return [];
    }
  },

  saveCart(cart: BookingItem[]) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  },
};

function parseTimeToMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function formatMinutesToTime(totalMinutes: number) {
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const minutes = String(totalMinutes % 60).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function formatDisplayTime(time: string) {
  const [rawHour, rawMinute] = time.split(":").map(Number);
  const meridiem = rawHour >= 12 ? "PM" : "AM";
  const hour = rawHour % 12 || 12;
  return `${String(hour).padStart(2, "0")}:${String(rawMinute).padStart(2, "0")} ${meridiem}`;
}

function formatDisplayDate(date: string) {
  if (!date) return "";

  const [year, month, day] = date.split("-").map(Number);
  const dateValue = new Date(year, month - 1, day);

  return dateValue.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatCurrency(value: number) {
  return `INR ${value.toFixed(2)}`;
}

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getSelectedSport(catalog: BookingCatalog, sportId: string) {
  return catalog.sports.find((sport) => sport.id === sportId) ?? null;
}

function getSelectedCourt(catalog: BookingCatalog, courtId: string) {
  return catalog.courts.find((court) => court.id === courtId) ?? null;
}

function getCourtsBySport(catalog: BookingCatalog, sportId: string, bookingDate: string) {
  return catalog.courts.filter((court) => {
    if (court.sportId !== sportId) return false;
    if (!bookingDate) return true;
    return !(court.closedDates ?? []).includes(bookingDate);
  });
}

function buildSlotOptions(court: Court, bookingDate: string): SlotOption[] {
  if (!bookingDate) return [];

  const startMinutes = parseTimeToMinutes(court.openTime);
  const endMinutes = parseTimeToMinutes(court.closeTime);
  const blockedTimes = new Set(court.blockedStartTimes?.[bookingDate] ?? []);
  const slots: SlotOption[] = [];
  let sequence = 0;

  for (
    let minutes = startMinutes;
    minutes + court.slotMinutes <= endMinutes;
    minutes += court.slotMinutes
  ) {
    const startTime = formatMinutesToTime(minutes);
    const endTime = formatMinutesToTime(minutes + court.slotMinutes);
    const available = !blockedTimes.has(startTime);

    if (!available) continue;

    slots.push({
      id: `${court.id}-${bookingDate}-${startTime}`,
      startTime,
      endTime,
      label: `${formatDisplayTime(startTime)} - ${formatDisplayTime(endTime)}`,
      price: court.pricePerSlot,
      available,
      sequence,
    });

    sequence += 1;
  }

  return slots;
}

function areSlotSelectionsConsecutive(slotIds: string[], availableSlots: SlotOption[]) {
  if (slotIds.length <= 1) return true;

  const slotIndexes = slotIds
    .map((slotId) => availableSlots.find((slot) => slot.id === slotId)?.sequence)
    .filter((value): value is number => value !== undefined)
    .sort((left, right) => left - right);

  for (let index = 1; index < slotIndexes.length; index += 1) {
    if (slotIndexes[index] !== slotIndexes[index - 1] + 1) {
      return false;
    }
  }

  return true;
}

function calculateDraftPrice(selectedSlotIds: string[], availableSlots: SlotOption[]) {
  return availableSlots
    .filter((slot) => selectedSlotIds.includes(slot.id))
    .reduce((total, slot) => total + slot.price, 0);
}

function calculateDraftDurationMinutes(selectedSlotIds: string[], slotMinutes: number) {
  return selectedSlotIds.length * slotMinutes;
}

function buildBookingItem(
  catalog: BookingCatalog,
  draft: BookingDraft,
  availableSlots: SlotOption[],
): BookingItem | null {
  const sport = getSelectedSport(catalog, draft.sportId);
  const court = getSelectedCourt(catalog, draft.courtId);

  if (!sport || !court || !draft.bookingDate || draft.selectedSlotIds.length === 0) {
    return null;
  }

  const selectedSlots = availableSlots.filter((slot) => draft.selectedSlotIds.includes(slot.id));

  if (selectedSlots.length === 0) {
    return null;
  }

  return {
    id: createId("booking-item"),
    sportId: sport.id,
    sportName: sport.name,
    bookingDate: draft.bookingDate,
    courtId: court.id,
    courtName: court.name,
    slotIds: selectedSlots.map((slot) => slot.id),
    slotLabels: selectedSlots.map((slot) => slot.label),
    durationMinutes: selectedSlots.length * court.slotMinutes,
    price: selectedSlots.reduce((total, slot) => total + slot.price, 0),
  };
}

function getMembershipByCardNumber(catalog: BookingCatalog, cardNumber: string) {
  return (
    catalog.memberships.find(
      (membership) =>
        membership.active &&
        membership.cardNumber.toLowerCase() === cardNumber.trim().toLowerCase(),
    ) ?? null
  );
}

function calculateSummary(cart: BookingItem[], membership: VerifiedMembership | null) {
  const subtotal = cart.reduce((total, item) => total + item.price, 0);
  const membershipDiscount = membership
    ? (subtotal * membership.discountPercentage) / 100
    : 0;
  const finalTotal = Math.max(subtotal - membershipDiscount, 0);

  return {
    subtotal,
    membershipDiscount,
    finalTotal,
  };
}

function buildBookingKey(sportId: string, bookingDate: string, courtId: string) {
  return `${sportId}::${bookingDate}::${courtId}`;
}

export function VenueBookingScreen() {
  const [catalog, setCatalog] = useState<BookingCatalog>(DEFAULT_CATALOG);
  const [draft, setDraft] = useState<BookingDraft>(DEFAULT_DRAFT);
  const [draftSlotSelections, setDraftSlotSelections] = useState<DraftSlotSelections>({});
  const [cartItems, setCartItems] = useState<BookingItem[]>([]);
  const [isMembershipHolder, setIsMembershipHolder] = useState(false);
  const [membershipNumber, setMembershipNumber] = useState("");
  const [verifiedMembership, setVerifiedMembership] = useState<VerifiedMembership | null>(null);
  const [membershipMessage, setMembershipMessage] = useState("");
  const [slotMessage, setSlotMessage] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [pendingSportId, setPendingSportId] = useState("");
  const [showSportChangeDialog, setShowSportChangeDialog] = useState(false);

  useEffect(() => {
    setCatalog(bookingRepository.getCatalog());
    setCartItems(bookingRepository.getCart());
  }, []);

  useEffect(() => {
    bookingRepository.saveCart(cartItems);
  }, [cartItems]);

  const selectedSport = useMemo(
    () => getSelectedSport(catalog, draft.sportId),
    [catalog, draft.sportId],
  );

  const availableCourts = useMemo(
    () => getCourtsBySport(catalog, draft.sportId, draft.bookingDate),
    [catalog, draft.sportId, draft.bookingDate],
  );

  const selectedCourt = useMemo(
    () => getSelectedCourt(catalog, draft.courtId),
    [catalog, draft.courtId],
  );

  const availableSlots = useMemo(() => {
    if (!selectedCourt || !draft.bookingDate) return [];
    return buildSlotOptions(selectedCourt, draft.bookingDate);
  }, [selectedCourt, draft.bookingDate]);

  const selectedSlotOptions = useMemo(
    () => availableSlots.filter((slot) => draft.selectedSlotIds.includes(slot.id)),
    [availableSlots, draft.selectedSlotIds],
  );

  const draftPrice = useMemo(
    () => calculateDraftPrice(draft.selectedSlotIds, availableSlots),
    [availableSlots, draft.selectedSlotIds],
  );

  const draftDurationMinutes = useMemo(
    () =>
      selectedCourt
        ? calculateDraftDurationMinutes(draft.selectedSlotIds, selectedCourt.slotMinutes)
        : 0,
    [draft.selectedSlotIds, selectedCourt],
  );

  const summary = useMemo(
    () => calculateSummary(cartItems, verifiedMembership),
    [cartItems, verifiedMembership],
  );

  const groupedCartItems = useMemo(() => {
    return cartItems.reduce<
      Array<{ sportId: string; sportName: string; items: BookingItem[] }>
    >((groups, item) => {
      const existingGroup = groups.find((group) => group.sportId === item.sportId);

      if (existingGroup) {
        existingGroup.items.push(item);
        return groups;
      }

      groups.push({
        sportId: item.sportId,
        sportName: item.sportName,
        items: [item],
      });

      return groups;
    }, []);
  }, [cartItems]);

  const cartSportName = cartItems[0]?.sportName ?? "";
  const currentBookingKey =
    draft.sportId && draft.bookingDate && draft.courtId
      ? buildBookingKey(draft.sportId, draft.bookingDate, draft.courtId)
      : "";
  const existingCartItem = currentBookingKey
    ? cartItems.find(
      (item) => buildBookingKey(item.sportId, item.bookingDate, item.courtId) === currentBookingKey,
    ) ?? null
    : null;
  const savedSlotIds = existingCartItem?.slotIds ?? [];
  const hasDraftChanges =
    JSON.stringify(draft.selectedSlotIds) !== JSON.stringify(savedSlotIds);

  const onSportChange = (sportId: string) => {
    if (sportId === draft.sportId) return;

    const currentCartSportId = cartItems[0]?.sportId;
    const hasConflictingCart =
      cartItems.length > 0 && Boolean(currentCartSportId) && currentCartSportId !== sportId;

    if (hasConflictingCart) {
      setPendingSportId(sportId);
      setShowSportChangeDialog(true);
      return;
    }

    setDraft({
      sportId,
      bookingDate: "",
      courtId: "",
      selectedSlotIds: [],
    });
    setDraftSlotSelections({});
    setSlotMessage("");
  };

  const onCancelSportChange = () => {
    setPendingSportId("");
    setShowSportChangeDialog(false);
  };

  const onConfirmSportChange = () => {
    if (!pendingSportId) return;

    setCartItems([]);
    setDraft({
      sportId: pendingSportId,
      bookingDate: "",
      courtId: "",
      selectedSlotIds: [],
    });
    setDraftSlotSelections({});
    setMembershipNumber("");
    setVerifiedMembership(null);
    setMembershipMessage("");
    setAccepted(false);
    setSlotMessage("");
    setPendingSportId("");
    setShowSportChangeDialog(false);
  };

  const onDateChange = (bookingDate: string) => {
    if (draft.bookingDate && draft.courtId) {
      const currentKey = buildBookingKey(draft.sportId, draft.bookingDate, draft.courtId);
      setDraftSlotSelections((current) => ({
        ...current,
        [currentKey]: draft.selectedSlotIds,
      }));
    }

    setDraft((current) => ({
      ...current,
      bookingDate,
      courtId: "",
      selectedSlotIds: [],
    }));
    setSlotMessage("");
  };

  const onCourtChange = (courtId: string) => {
    if (draft.bookingDate && draft.courtId) {
      const currentKey = buildBookingKey(draft.sportId, draft.bookingDate, draft.courtId);
      setDraftSlotSelections((current) => ({
        ...current,
        [currentKey]: draft.selectedSlotIds,
      }));
    }

    const nextKey = buildBookingKey(draft.sportId, draft.bookingDate, courtId);
    const cartSelection =
      cartItems.find(
        (item) => buildBookingKey(item.sportId, item.bookingDate, item.courtId) === nextKey,
      )?.slotIds ?? [];
    const restoredSelection = cartSelection.length > 0 ? cartSelection : draftSlotSelections[nextKey] ?? [];

    setDraft((current) => ({
      ...current,
      courtId,
      selectedSlotIds: restoredSelection,
    }));
    setSlotMessage("");
  };

  const onSlotToggle = (slotId: string) => {
    setDraft((current) => {
      const isSelected = current.selectedSlotIds.includes(slotId);
      const nextSelectedSlotIds = isSelected
        ? current.selectedSlotIds.filter((value) => value !== slotId)
        : [...current.selectedSlotIds, slotId];

      if (!areSlotSelectionsConsecutive(nextSelectedSlotIds, availableSlots)) {
        setSlotMessage("Please select consecutive slots only.");
        return current;
      }

      setSlotMessage("");

      return {
        ...current,
        selectedSlotIds: availableSlots
          .filter((slot) => nextSelectedSlotIds.includes(slot.id))
          .map((slot) => slot.id),
      };
    });
  };

  useEffect(() => {
    if (!draft.bookingDate || !draft.courtId) return;

    const nextSelectedSlotIds = availableSlots
      .filter((slot) => draft.selectedSlotIds.includes(slot.id))
      .map((slot) => slot.id);

    const selectionKey = buildBookingKey(draft.sportId, draft.bookingDate, draft.courtId);

    setDraft((current) => {
      if (
        current.bookingDate !== draft.bookingDate ||
        current.courtId !== draft.courtId ||
        JSON.stringify(current.selectedSlotIds) === JSON.stringify(nextSelectedSlotIds)
      ) {
        return current;
      }

      return {
        ...current,
        selectedSlotIds: nextSelectedSlotIds,
      };
    });

    setDraftSlotSelections((current) => ({
      ...current,
      [selectionKey]: nextSelectedSlotIds,
    }));
  }, [availableSlots, draft.bookingDate, draft.courtId, draft.selectedSlotIds, draft.sportId]);

  const onVerifyMembership = () => {
    const membership = getMembershipByCardNumber(catalog, membershipNumber);

    if (!membership) {
      setVerifiedMembership(null);
      setMembershipMessage("Membership not found. Booking will continue without discount.");
      return;
    }

    setVerifiedMembership({
      cardNumber: membership.cardNumber,
      holderName: membership.holderName,
      discountPercentage: membership.discountPercentage,
    });
    setMembershipMessage(
      `${membership.holderName} verified. ${membership.discountPercentage}% membership discount applied.`,
    );
  };

  const onMembershipHolderChange = (checked: boolean) => {
    setIsMembershipHolder(checked);

    if (!checked) {
      setMembershipNumber("");
      setVerifiedMembership(null);
      setMembershipMessage("");
    }
  };

  const onAddToCart = () => {
    const bookingItem = buildBookingItem(catalog, draft, availableSlots);

    if (!bookingItem) {
      setSlotMessage("Select sport, date, court, and at least one slot before adding.");
      return;
    }

    const bookingKey = buildBookingKey(bookingItem.sportId, bookingItem.bookingDate, bookingItem.courtId);

    setCartItems((current) => {
      const existingIndex = current.findIndex(
        (item) => buildBookingKey(item.sportId, item.bookingDate, item.courtId) === bookingKey,
      );

      if (existingIndex === -1) {
        return [...current, bookingItem];
      }

      const nextValue = [...current];
      nextValue[existingIndex] = bookingItem;
      return nextValue;
    });

    setDraftSlotSelections((current) => ({
      ...current,
      [bookingKey]: bookingItem.slotIds,
    }));
    setSlotMessage("");
  };

  const onRemoveCartItem = (itemId: string) => {
    const removedItem = cartItems.find((item) => item.id === itemId);

    setCartItems((current) => current.filter((item) => item.id !== itemId));

    if (!removedItem) return;

    const removedBookingKey = buildBookingKey(
      removedItem.sportId,
      removedItem.bookingDate,
      removedItem.courtId,
    );

    setDraftSlotSelections((current) => {
      const nextValue = { ...current };
      delete nextValue[removedBookingKey];
      return nextValue;
    });

    if (currentBookingKey === removedBookingKey) {
      setDraft((current) => ({
        ...current,
        selectedSlotIds: [],
      }));
      setSlotMessage("");
    }
  };

  const onClearDraft = () => {
    if (draft.bookingDate && draft.courtId) {
      const currentKey = buildBookingKey(draft.sportId, draft.bookingDate, draft.courtId);
      setDraftSlotSelections((current) => {
        const nextValue = { ...current };
        delete nextValue[currentKey];
        return nextValue;
      });
    }

    setDraft((current) => ({
      sportId: current.sportId,
      bookingDate: "",
      courtId: "",
      selectedSlotIds: [],
    }));
    setSlotMessage("");
  };

  const isSlotSectionVisible =
    Boolean(draft.sportId) && Boolean(draft.bookingDate) && Boolean(draft.courtId);

  const canAddToCart =
    Boolean(draft.sportId) &&
    Boolean(draft.bookingDate) &&
    Boolean(draft.courtId) &&
    draft.selectedSlotIds.length > 0 &&
    hasDraftChanges;

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-white">
        <section className="bg-panel">
          <div className="mx-auto max-w-7xl px-6 py-5 lg:px-14">
            <h1 className="flex items-center gap-2 text-2xl font-bold text-ink">
              Arenaz Badminton Arena{" "}
              <BadgeCheck className="h-5 w-5 fill-sky-400 text-sky-400" />
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4" /> Chandigarh (~3.2km)
              </span>
              <span className="h-5 w-px bg-slate-300" />
              <span className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> 4.2 (17 Reviews)
              </span>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-6 px-6 py-10 lg:grid-cols-[1fr_376px] lg:px-14">
          <div className="min-w-0">
            <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center">
              <label className="text-lg font-bold" htmlFor="sport-select">
                Select Sport
              </label>
              <div className="relative w-full md:w-72">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink" />
                <select
                  id="sport-select"
                  className="field h-14 pl-11 font-bold"
                  value={draft.sportId}
                  onChange={(event) => onSportChange(event.target.value)}
                >
                  <option value="" disabled>
                    Select Sport
                  </option>
                  {catalog.sports.map((sport) => (
                    <option key={sport.id} value={sport.id}>
                      {sport.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <SportPanel
              title={selectedSport?.name ?? "Booking Details"}
              open={Boolean(selectedSport)}
            >
              {selectedSport ? (
                <>
                  <div className="grid gap-6 md:grid-cols-2">
                    <Field
                      label="Select Date"
                      required
                      type="date"
                      value={draft.bookingDate}
                      min={todayDate}
                      onChange={onDateChange}
                      icon={<CalendarDays className="h-4 w-4" />}
                    />
                    <SelectField
                      label="Select Court"
                      required
                      value={draft.courtId}
                      onChange={onCourtChange}
                      options={availableCourts.map((court) => ({
                        value: court.id,
                        label: court.name,
                      }))}
                    />
                  </div>

                  {isSlotSectionVisible ? (
                    <div className="mt-8">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-bold">Select Slot</h3>
                          <p className="mt-1 text-sm text-muted">
                            Available slots refresh automatically when sport, date, or court changes.
                          </p>
                        </div>
                        {selectedSlotOptions.length > 0 || savedSlotIds.length > 0 ? (
                          <div className="text-right text-sm">
                            <p className="font-bold text-ink">
                              {draft.selectedSlotIds.length} slot selected
                            </p>
                            <p className="text-muted">
                              {draftDurationMinutes / 60} hour • {formatCurrency(draftPrice)}
                            </p>
                          </div>
                        ) : null}
                      </div>

                      {availableSlots.length === 0 ? (
                        <div className="mt-5 rounded-lg border border-dashed border-line px-5 py-8 text-center text-sm text-muted">
                          No available slots found for this court on the selected date.
                        </div>
                      ) : (
                        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                          {availableSlots.map((slot) => {
                            const isSelected = draft.selectedSlotIds.includes(slot.id);
                            const isSaved = savedSlotIds.includes(slot.id);

                            return (
                              <button
                                key={slot.id}
                                type="button"
                                className={cn(
                                  "rounded-md border px-4 py-3 text-left text-sm font-medium transition",
                                  isSelected
                                    ? "border-green-600 bg-green-600 text-white"
                                    : isSaved
                                      ? "border-green-300 bg-green-50 text-green-800 hover:border-green-400"
                                      : "border-line bg-white text-ink hover:border-green-400 hover:bg-green-50",
                                )}
                                onClick={() => onSlotToggle(slot.id)}
                              >
                                <span className="flex items-center justify-between gap-2">
                                  <span>{slot.label}</span>
                                  {isSaved ? <Check className="h-4 w-4 shrink-0" /> : null}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {selectedSlotOptions.length > 0 ? (
                        <div className="mt-5 rounded-lg border border-green-100 bg-green-50/60 p-4">
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <h4 className="text-sm font-bold text-ink">Selected Slots</h4>
                              <p className="mt-1 text-xs text-muted">
                                You can select more slots or remove any selected slot before adding
                                to cart.
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-ink">
                                {formatCurrency(draftPrice)}
                              </p>
                              <p className="text-xs text-muted">
                                {draftDurationMinutes / 60} hour total
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            {selectedSlotOptions.map((slot) => (
                              <button
                                key={slot.id}
                                type="button"
                                className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-3 py-2 text-sm font-medium text-ink transition hover:border-red-200 hover:text-red-600"
                                onClick={() => onSlotToggle(slot.id)}
                              >
                                <Clock className="h-3.5 w-3.5" />
                                {slot.label}
                                <X className="h-3.5 w-3.5" />
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {slotMessage ? (
                        <p className="mt-4 text-sm font-medium text-red-600">{slotMessage}</p>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="mt-4 rounded-lg bg-yellow-50 px-4 py-3 text-xs italic leading-5">
                    <Info className="mr-2 inline h-4 w-4" />
                    Select sport, date, and court first. Time slots appear only after all required
                    selections are completed.
                  </div>

                  <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <label className="inline-flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={isMembershipHolder}
                        onChange={(event) => onMembershipHolderChange(event.target.checked)}
                        className="rounded border-line text-brand-600 focus:ring-brand-500"
                      />
                      Membership Card Holder? <Info className="h-4 w-4" />
                    </label>

                    <button type="button" className="text-sm font-bold" onClick={onClearDraft}>
                      Clear
                    </button>

                    <div className="flex justify-end">
                      <Button type="button" disabled={!canAddToCart} onClick={onAddToCart}>
                        {existingCartItem
                          ? hasDraftChanges
                            ? "Update Cart"
                            : "Already Added"
                          : "Add to Cart"}
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-lg border border-dashed border-line px-5 py-10 text-center text-sm text-muted">
                  Select a sport to begin your booking.
                </div>
              )}
            </SportPanel>

            <section className="mt-8 rounded-lg border border-line p-6">
              <h2 className="text-lg font-bold">Terms and Conditions</h2>
              <div className="mt-5 space-y-6 text-sm leading-7 text-ink">
                <p>
                  Booking confirmation is subject to slot availability and venue operating rules.
                  The venue may request identity or membership verification before check-in.
                </p>
                <p>
                  Booked slots must follow venue timing rules. Non-consecutive slot combinations are
                  not allowed in this flow.
                </p>
                <p>
                  Payments and discounts shown here are based on the current booking configuration
                  and membership verification status.
                </p>
              </div>
            </section>
          </div>

          <aside className="space-y-5">
            <section className="rounded-lg border border-line p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Cart ({cartItems.length})</h2>
              </div>

              {cartItems.length === 0 ? (
                <div className="mt-4 rounded-lg border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
                  No booking items added yet. Choose a sport, date, court, and slots, then click
                  Add to Cart.
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  {groupedCartItems.map((group) => (
                    <div key={group.sportId} className="rounded-lg border border-line">
                      <div className="flex items-center justify-between border-b border-line bg-slate-50 px-4 py-3">
                        <h3 className="font-bold text-ink">{group.sportName}</h3>
                        <span className="text-xs font-medium text-muted">
                          {group.items.length} court booking{group.items.length > 1 ? "s" : ""}
                        </span>
                      </div>

                      <div className="space-y-4 p-4">
                        {group.items.map((item) => (
                          <div key={item.id} className="rounded-lg border border-line p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="font-medium text-ink">{item.courtName}</p>
                                <p className="mt-1 inline-flex items-center gap-1 text-xs text-brand-600">
                                  <CalendarDays className="h-3.5 w-3.5" />
                                  {formatDisplayDate(item.bookingDate)}
                                </p>
                              </div>
                              <button
                                type="button"
                                className="text-slate-500 transition hover:text-red-600"
                                onClick={() => onRemoveCartItem(item.id)}
                                aria-label={`Remove ${item.courtName}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>

                            <ul className="mt-3 space-y-1 text-sm text-muted">
                              {item.slotLabels.map((slotLabel) => (
                                <li key={slotLabel} className="inline-flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" />
                                  {slotLabel}
                                </li>
                              ))}
                            </ul>

                            <div className="mt-4 flex items-center justify-between text-sm">
                              <span>{item.durationMinutes / 60} hour</span>
                              <span className="font-bold text-ink">
                                {formatCurrency(item.price)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
            {isMembershipHolder ? (
              <section className="rounded-lg border border-line bg-[#eefaf5] p-5">
                <h2 className="text-lg font-bold">Verify Membership</h2>
                <p className="mt-2 text-sm text-muted">
                  Enter your membership card number to verify and unlock membership benefits.
                </p>

                <div className="mt-4 flex gap-3">
                  <div className="relative flex-1">
                    <input
                      className="field h-11 pr-4"
                      placeholder="Enter card number"
                      value={membershipNumber}
                      onChange={(event) => setMembershipNumber(event.target.value)}
                    />
                  </div>
                  <Button type="button" className="h-11 px-5" onClick={onVerifyMembership}>
                    Verify
                  </Button>
                </div>

                {membershipMessage ? (
                  <p
                    className={cn(
                      "mt-3 text-sm",
                      verifiedMembership ? "text-green-700" : "text-amber-700",
                    )}
                  >
                    {membershipMessage}
                  </p>
                ) : null}
              </section>
            ) : null}

            <section className="rounded-lg border border-line p-5">
              <h2 className="text-lg font-bold">Summary</h2>

              {cartItems.length === 0 ? (
                <div className="mt-4 rounded-lg border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
                  Summary will appear after you add a booking item to the cart.
                </div>
              ) : (
                <>
                  <dl className="mt-5 space-y-4 text-sm">
                    <div className="flex justify-between">
                      <dt>Subtotal</dt>
                      <dd>{summary.subtotal.toFixed(2)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Membership Discount</dt>
                      <dd>{summary.membershipDiscount.toFixed(2)}</dd>
                    </div>
                    <div className="flex justify-between border-t border-line pt-4 font-bold">
                      <dt>Final Total</dt>
                      <dd>{summary.finalTotal.toFixed(2)}</dd>
                    </div>
                  </dl>

                  <label className="mt-5 flex items-center gap-2 text-xs font-bold">
                    <input
                      type="checkbox"
                      checked={accepted}
                      onChange={(event) => setAccepted(event.target.checked)}
                      className="rounded border-line text-brand-600 focus:ring-brand-500"
                    />
                    I agree with{" "}
                    <Link href="#" className="text-blue-600 underline">
                      Terms and Conditions
                    </Link>
                  </label>

                  <Button
                    type="button"
                    disabled={!accepted || cartItems.length === 0}
                    className="mt-5 w-full"
                  >
                    Proceed with {summary.finalTotal.toFixed(2)}
                  </Button>
                </>
              )}
            </section>
          </aside>
        </section>
      </main>

      {showSportChangeDialog ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-ink">Change Sport?</h2>
                <p className="mt-3 text-sm leading-6 text-muted">
                  You already have a booking for{" "}
                  <span className="font-semibold text-ink">{cartSportName}</span>.
                </p>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Changing the sport will remove all existing booking items from your cart because
                  only one sport can be booked at a time.
                </p>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Are you sure you want to continue?
                </p>
              </div>
              <button
                type="button"
                className="text-slate-500 transition hover:text-ink"
                onClick={onCancelSportChange}
                aria-label="Close sport change dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                className="rounded-md px-4 py-2 text-sm font-medium text-ink transition hover:bg-slate-100"
                onClick={onCancelSportChange}
              >
                Cancel
              </button>
              <Button type="button" onClick={onConfirmSportChange}>
                Continue
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function SportPanel({
  title,
  open = false,
  children,
}: {
  title: string;
  open?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className="mt-8 rounded-lg border border-line p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{title}</h2>
        <ChevronDown className={cn("h-5 w-5 transition", open && "rotate-180")} />
      </div>
      {open ? <div className="mt-8">{children}</div> : null}
    </section>
  );
}

function Field({
  label,
  required,
  type = "text",
  value,
  min,
  onChange,
  icon,
}: {
  label: string;
  required?: boolean;
  type?: string;
  value: string;
  min?: string;
  onChange: (value: string) => void;
  icon: ReactNode;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const openPicker = () => {
    if (!inputRef.current) return;

    inputRef.current.focus();

    if (type === "date" && "showPicker" in inputRef.current) {
      inputRef.current.showPicker();
    }
  };

  return (
    <label>
      <span className="label">
        {label} {required ? <span className="required">*</span> : null}
      </span>
      <span className="relative block" onClick={openPicker}>
        <input
          ref={inputRef}
          className="field pr-11"
          type={type}
          value={value}
          min={min}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          className="absolute right-4 top-1/2 -translate-y-1/2 text-ink"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            openPicker();
          }}
          aria-label={`Open ${label}`}
        >
          {icon}
        </button>
      </span>
    </label>
  );
}

function SelectField({
  label,
  required,
  value,
  onChange,
  options,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <label>
      <span className="label">
        {label} {required ? <span className="required">*</span> : null}
      </span>
      <select className="field" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="" disabled>
          Select
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
