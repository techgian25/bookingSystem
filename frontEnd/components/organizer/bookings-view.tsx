"use client";

import { Fragment, useMemo, useState } from "react";
import { bookingFilters, bookingRows } from "../../data/organizer-data";
import { StatsCards } from "./stats-cards";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

type BookingPlayer = {
  initials: string;
  name: string;
  phone: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  duration?: string;
  amount?: string | number;
  status?: string;
  sport?: string;
  location?: string;
};

type BookingGroup = {
  city: string;
  court: string;
  sport?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  duration?: string;
  amount?: string | number;
  status?: string;
  players: BookingPlayer[];
};

type QuickView = "today" | "week" | "month" | "";

type BookingRecord = {
  id: string;
  city: string;
  court: string;
  sport: string;
  player: BookingPlayer;
  bookingDate: string;
  startTime: string;
  endTime: string;
  duration: string;
  amount: string;
  status: string;
};

const TODAY = new Date("2026-07-23T00:00:00");

function normalizeDate(input: string) {
  if (!input) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const [year, month, day] = input.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  if (/^\d{2}-[A-Z]{3}-\d{4}$/i.test(input)) {
    const [day, monthText, year] = input.split("-");
    const monthMap: Record<string, number> = {
      JAN: 0,
      FEB: 1,
      MAR: 2,
      APR: 3,
      MAY: 4,
      JUN: 5,
      JUL: 6,
      AUG: 7,
      SEP: 8,
      OCT: 9,
      NOV: 10,
      DEC: 11,
    };
    return new Date(Number(year), monthMap[monthText.toUpperCase()], Number(day));
  }

  const native = new Date(input);
  return Number.isNaN(native.getTime()) ? null : native;
}

function formatDisplayDate(dateValue: string) {
  const parsed = normalizeDate(dateValue);
  if (!parsed) return dateValue;

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).replace(/ /g, "-").toUpperCase();
}

function toDateInputValue(dateValue: string) {
  const parsed = normalizeDate(dateValue);
  if (!parsed) return "";
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isSameDay(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

function getWeekRange(reference: Date) {
  const start = new Date(reference);
  const day = start.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + diff);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

function isWithinRange(date: Date, start?: Date | null, end?: Date | null) {
  if (start && date < start) return false;
  if (end && date > end) return false;
  return true;
}

function normalizeAmount(amount: string | number | undefined) {
  if (typeof amount === "number") return `₹ ${amount}`;
  if (typeof amount === "string" && amount.trim()) return amount;
  return "₹ 800";
}

function normalizeStatus(status?: string) {
  return status?.trim() || "Paid";
}

function normalizeSport(group: BookingGroup, player: BookingPlayer) {
  return player.sport || group.sport || "Cricket";
}

function normalizeLocation(group: BookingGroup, player: BookingPlayer) {
  return player.location || group.city;
}

function getStatusClasses(status: string) {
  const value = status.toLowerCase();

  if (value === "paid") {
    return "bg-brand-50 text-brand-700";
  }

  if (value === "pending") {
    return "bg-amber-50 text-amber-700";
  }

  return "bg-slate-100 text-slate-700";
}

function buildBookingRecords(rows: BookingGroup[]) {
  return rows.flatMap((group, groupIndex) =>
    group.players.map((player, playerIndex) => ({
      id: `${group.city}-${group.court}-${player.name}-${groupIndex}-${playerIndex}`,
      city: normalizeLocation(group, player),
      court: group.court,
      sport: normalizeSport(group, player),
      player,
      bookingDate: player.date || group.date || "2026-07-25",
      startTime: player.startTime || group.startTime || "06:00 AM",
      endTime: player.endTime || group.endTime || "06:30 AM",
      duration: player.duration || group.duration || "30 mins",
      amount: normalizeAmount(player.amount || group.amount),
      status: normalizeStatus(player.status || group.status),
    })),
  );
}

export function BookingsView() {
  const allBookings = useMemo(
    () => buildBookingRecords(bookingRows as BookingGroup[]),
    [],
  );

  const sportOptions = useMemo(() => {
    const dataSports = Array.from(new Set(allBookings.map((booking) => booking.sport)));
    const fallbackSports = Array.isArray(bookingFilters.venues) ? bookingFilters.venues : [];
    return Array.from(new Set([...fallbackSports, ...dataSports])).filter(Boolean);
  }, [allBookings]);

  const locationOptions = useMemo(
    () => Array.from(new Set(allBookings.map((booking) => booking.city))).filter(Boolean),
    [allBookings],
  );

  const [selectedSport, setSelectedSport] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [viewBy, setViewBy] = useState<QuickView>("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const hasCustomDateRange = Boolean(startDate || endDate);

  const filteredBookings = useMemo(() => {
    const customStart = startDate ? normalizeDate(startDate) : null;
    const customEndBase = endDate ? normalizeDate(endDate) : null;
    const customEnd = customEndBase
      ? new Date(
          customEndBase.getFullYear(),
          customEndBase.getMonth(),
          customEndBase.getDate(),
          23,
          59,
          59,
          999,
        )
      : null;

    return allBookings.filter((booking) => {
      const bookingDate = normalizeDate(booking.bookingDate);
      if (!bookingDate) return false;

      if (selectedSport && booking.sport !== selectedSport) {
        return false;
      }

      if (selectedLocation && booking.city !== selectedLocation) {
        return false;
      }

      if (hasCustomDateRange) {
        return isWithinRange(bookingDate, customStart, customEnd);
      }

      if (viewBy === "today") {
        return isSameDay(bookingDate, TODAY);
      }

      if (viewBy === "week") {
        const { start, end } = getWeekRange(TODAY);
        return isWithinRange(bookingDate, start, end);
      }

      if (viewBy === "month") {
        return (
          bookingDate.getFullYear() === TODAY.getFullYear() &&
          bookingDate.getMonth() === TODAY.getMonth()
        );
      }

      return true;
    });
  }, [allBookings, selectedSport, selectedLocation, viewBy, startDate, endDate, hasCustomDateRange]);

  const groupedBookings = useMemo(() => {
    const groups = new Map<string, BookingRecord[]>();

    filteredBookings.forEach((booking) => {
      const key = `${booking.city}__${booking.court}__${booking.sport}`;
      const current = groups.get(key) || [];
      current.push(booking);
      groups.set(key, current);
    });

    return Array.from(groups.entries()).map(([key, records]) => {
      const [city, court] = key.split("__");
      return {
        key,
        city,
        court,
        records,
      };
    });
  }, [filteredBookings]);

  const clearFilters = () => {
    setSelectedSport("");
    setSelectedLocation("");
    setViewBy("");
    setStartDate("");
    setEndDate("");
  };

  const removeChip = (type: "sport" | "location" | "viewBy" | "startDate" | "endDate") => {
    if (type === "sport") setSelectedSport("");
    if (type === "location") setSelectedLocation("");
    if (type === "viewBy")     setViewBy("");
    if (type === "startDate") setStartDate("");
    if (type === "endDate") setEndDate("");
  };

  return (
    <div className="space-y-5">
      <header className="rounded-lg border border-line bg-white p-5">
        <h1 className="text-2xl font-bold text-ink">Bookings</h1>
        <p className="mt-1 text-sm text-muted">View, manage, and track all your bookings.</p>
      </header>

      <StatsCards />

      <section className="rounded-lg border border-line bg-white p-4">
        <div className="grid gap-4 xl:grid-cols-[1fr_auto] xl:items-end">
          <div className="grid gap-3 md:grid-cols-6">
            <label className="block">
              <span className="mb-1 block text-xs text-muted">Sport</span>
              <select
                className="field"
                value={selectedSport}
                onChange={(event) => setSelectedSport(event.target.value)}
              >
                <option value="">All Sports</option>
                {sportOptions.map((sport) => (
                  <option key={sport} value={sport}>
                    {sport}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <span className="mb-1 block text-xs text-muted">View By</span>
              <div className="inline-flex rounded-md border border-line bg-white p-1 text-xs">
                {(["today", "week", "month"] as QuickView[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={cn(
                      "rounded px-3 py-1 capitalize",
                      !hasCustomDateRange && viewBy === item
                        ? "bg-brand-50 font-semibold text-brand-700"
                        : "text-muted",
                    )}
                    onClick={() => setViewBy(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="mb-1 block text-xs text-muted">Start Date</span>
              <input
                type="date"
                className="field"
                value={startDate}
                onChange={(event) => {
                  setStartDate(event.target.value);
                  if (event.target.value) setViewBy("");
                }}
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs text-muted">End Date</span>
              <input
                type="date"
                className="field"
                value={endDate}
                onChange={(event) => {
                  setEndDate(event.target.value);
                  if (event.target.value) setViewBy("");
                }}
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs text-muted">Location / City</span>
              <select
                className="field"
                value={selectedLocation}
                onChange={(event) => setSelectedLocation(event.target.value)}
              >
                <option value="">All Locations</option>
                {locationOptions.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-end">
              <button
                type="button"
                className="pb-2 text-sm font-semibold text-muted underline"
                onClick={clearFilters}
              >
                Clear
              </button>
            </div>
          </div>
          <div />
        </div>
      </section>

      {(selectedSport || selectedLocation || viewBy || startDate || endDate) && (
        <div className="flex flex-wrap gap-2">
          {selectedSport ? (
            <button
              type="button"
              className="rounded-full bg-slate-100 px-3 py-1 text-sm text-muted"
              onClick={() => removeChip("sport")}
            >
              {selectedSport} ×
            </button>
          ) : null}
          {selectedLocation ? (
            <button
              type="button"
              className="rounded-full bg-slate-100 px-3 py-1 text-sm text-muted"
              onClick={() => removeChip("location")}
            >
              {selectedLocation} ×
            </button>
          ) : null}
          {startDate ? (
            <button
              type="button"
              className="rounded-full bg-slate-100 px-3 py-1 text-sm text-muted"
              onClick={() => removeChip("startDate")}
            >
              {startDate} ×
            </button>
          ) : null}
          {endDate ? (
            <button
              type="button"
              className="rounded-full bg-slate-100 px-3 py-1 text-sm text-muted"
              onClick={() => removeChip("endDate")}
            >
              {endDate} ×
            </button>
          ) : null}
          {viewBy ? (
            <button
              type="button"
              className="rounded-full bg-slate-100 px-3 py-1 text-sm text-muted"
              onClick={() => removeChip("viewBy")}
            >
              {viewBy} ×
            </button>
          ) : null}
        </div>
      )}

      <section className="overflow-hidden rounded-lg border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-50 text-xs font-bold text-ink">
            <tr>
              <th className="px-4 py-3">Player Name</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Start Time</th>
              <th className="px-4 py-3">End Time</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {groupedBookings.length === 0 ? (
              <tr>
                <td className="px-4 py-10 text-center text-sm text-muted" colSpan={7}>
                  No bookings found for the selected filters.
                </td>
              </tr>
            ) : (
              groupedBookings.map((group) => (
                <Fragment key={group.key}>
                  <tr className="border-t border-line bg-slate-50">
                    <td className="px-4 py-3 font-semibold" colSpan={7}>
                      {group.city}{" "}
                      <span className="text-xs text-muted">
                        {group.records[0]?.sport} ({group.court})
                      </span>
                    </td>
                  </tr>
                  {group.records.map((booking) => (
                    <tr key={booking.id} className="border-t border-line">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
                            {booking.player.initials}
                          </span>
                          <div>
                            <p className="font-medium text-ink">{booking.player.name}</p>
                            <p className="text-xs text-muted">{booking.player.phone}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{formatDisplayDate(booking.bookingDate)}</td>
                      <td className="px-4 py-3">{booking.startTime}</td>
                      <td className="px-4 py-3">{booking.endTime}</td>
                      <td className="px-4 py-3">{booking.duration}</td>
                      <td className="px-4 py-3 font-semibold">{booking.amount}</td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold",
                            getStatusClasses(booking.status),
                          )}
                        >
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </Fragment>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}