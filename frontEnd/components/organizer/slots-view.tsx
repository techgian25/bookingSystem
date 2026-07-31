"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Eye, X } from "lucide-react";

type SlotStatus = "Booked" | "Available" | "Blocked";

type Slot = {
  id: number;
  location: string;
  sport: string;
  court: string;
  time: string;
  status: SlotStatus;
  amount: number;
  blocked: boolean;
};

const stats = [
  {
    label: "Total Bookings",
    value: "1547",
    accent: "bg-emerald-50",
  },
  {
    label: "Total Revenue",
    value: "\u20B9 2,48,750",
    accent: "bg-blue-50",
  },
  {
    label: "Total Payouts",
    value: "\u20B9 2,18,000",
    accent: "bg-amber-50",
  },
  {
    label: "Active Venue",
    value: "20",
    accent: "bg-violet-50",
  },
];

const initialSlots: Slot[] = [
  {
    id: 1,
    location: "Mohali",
    sport: "Cricket",
    court: "Court 1",
    time: "06:00 AM- 07:00 AM",
    status: "Booked",
    amount: 800,
    blocked: false,
  },
  {
    id: 2,
    location: "Mohali",
    sport: "Cricket",
    court: "Court 1",
    time: "07:00 AM- 08:00 AM",
    status: "Booked",
    amount: 1600,
    blocked: false,
  },
  {
    id: 3,
    location: "Mohali",
    sport: "Cricket",
    court: "Court 1",
    time: "08:00 AM- 09:00 AM",
    status: "Available",
    amount: 1200,
    blocked: false,
  },
  {
    id: 4,
    location: "Mohali",
    sport: "Badminton",
    court: "Court 2",
    time: "09:00 AM- 10:00 AM",
    status: "Blocked",
    amount: 700,
    blocked: true,
  },
  {
    id: 5,
    location: "Chandigarh",
    sport: "Football",
    court: "Court 3",
    time: "06:00 PM- 07:00 PM",
    status: "Available",
    amount: 2200,
    blocked: false,
  },
];

const filterOptions = {
  date: ["1 July 2026", "2 July 2026", "3 July 2026"],
  location: ["Mohali", "Chandigarh"],
  sport: ["Cricket", "Badminton", "Football"],
  court: ["Court 1", "Court 2", "Court 3"],
};

export function SlotsView() {
  const [slots, setSlots] = useState(initialSlots);
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    date: "1 July 2026",
    location: "Mohali",
    sport: "",
    court: "",
  });

  const filteredSlots = useMemo(() => {
    return slots.filter((slot) => {
      return (
        (!filters.location || slot.location === filters.location) &&
        (!filters.sport || slot.sport === filters.sport) &&
        (!filters.court || slot.court === filters.court)
      );
    });
  }, [filters.court, filters.location, filters.sport, slots]);

  const groupedSlots = useMemo(() => {
    return filteredSlots.reduce<Record<string, Slot[]>>((groups, slot) => {
      const key = `${slot.location}|${slot.sport}|${slot.court}`;
      groups[key] = [...(groups[key] ?? []), slot];
      return groups;
    }, {});
  }, [filteredSlots]);

  const activeFilters = [
    filters.date,
    filters.location,
    filters.sport,
    filters.court,
  ].filter(Boolean);

  function updateFilter(name: keyof typeof filters, value: string) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  function clearFilters() {
    setFilters({
      date: "",
      location: "",
      sport: "",
      court: "",
    });
  }

  function removeFilter(value: string) {
    setFilters((current) => {
      const next = { ...current };

      Object.entries(next).forEach(([key, filterValue]) => {
        if (filterValue === value) {
          next[key as keyof typeof filters] = "";
        }
      });

      return next;
    });
  }

  function toggleGroup(groupKey: string) {
    setCollapsedGroups((current) =>
      current.includes(groupKey)
        ? current.filter((key) => key !== groupKey)
        : [...current, groupKey],
    );
  }

  function toggleSlot(slotId: number) {
    setSlots((current) =>
      current.map((slot) =>
        slot.id === slotId
          ? {
              ...slot,
              blocked: !slot.blocked,
              status: slot.blocked ? "Available" : "Blocked",
            }
          : slot,
      ),
    );
  }

  function blockGroup(groupKey: string) {
    setSlots((current) =>
      current.map((slot) => {
        const key = `${slot.location}|${slot.sport}|${slot.court}`;
        return key === groupKey
          ? { ...slot, blocked: true, status: "Blocked" }
          : slot;
      }),
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f8fa] px-6 py-10 text-[#222222] md:px-11 lg:px-12">
      <div className="max-w-[1120px]">
        <header>
          <h1 className="text-[26px] font-semibold leading-tight tracking-normal">
            Slots Management
          </h1>
          <p className="mt-2 text-sm text-[#666666]">
            Create, update, and manage your booking slots.
          </p>
        </header>

        <section className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <article
              className="flex min-h-[110px] items-start justify-between rounded-lg border border-[#e7e7e7] bg-white px-5 py-6"
              key={stat.label}
            >
              <div>
                <p className="text-sm text-[#6b6b6b]">{stat.label}</p>
                <p className="mt-2 text-[26px] font-semibold leading-none text-black">
                  {stat.value}
                </p>
              </div>
              <span
                aria-hidden="true"
                className={`h-11 w-11 rounded-[10px] ${stat.accent}`}
              />
            </article>
          ))}
        </section>

        <section className="mt-7 rounded-lg border border-[#d7d7d7] bg-white px-4 py-4">
          <div className="grid items-end gap-4 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr_auto]">
            <FilterSelect
              label="Date"
              onChange={(value) => updateFilter("date", value)}
              options={filterOptions.date}
              value={filters.date}
            />
            <FilterSelect
              label="Location"
              onChange={(value) => updateFilter("location", value)}
              options={filterOptions.location}
              value={filters.location}
            />
            <FilterSelect
              label="Sport"
              onChange={(value) => updateFilter("sport", value)}
              options={filterOptions.sport}
              value={filters.sport}
            />
            <FilterSelect
              label="Court"
              onChange={(value) => updateFilter("court", value)}
              options={filterOptions.court}
              value={filters.court}
            />
            <button
              className="h-10 px-2 text-left text-sm font-medium text-[#222222] underline underline-offset-2"
              onClick={clearFilters}
              type="button"
            >
              Clear
            </button>
          </div>
        </section>

        {activeFilters.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {activeFilters.map((filter) => (
              <button
                className="flex h-9 items-center gap-2 rounded-md border border-[#d5d5d5] bg-white px-3 text-sm text-[#444444]"
                key={filter}
                onClick={() => removeFilter(filter)}
                type="button"
              >
                {filter}
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            ))}
          </div>
        )}

        <section className="mt-4 overflow-hidden">
          <div className="grid min-w-[860px] grid-cols-[1.45fr_0.9fr_1fr_0.75fr_0.55fr] bg-emerald-50 px-3 py-3 text-sm font-semibold text-black">
            <span>Time Slot</span>
            <span>Status</span>
            <span>Block/Unblock</span>
            <span>Amount</span>
            <span className="text-center">Actions</span>
          </div>

          <div className="min-w-[860px]">
            {Object.entries(groupedSlots).map(([groupKey, groupSlots]) => {
              const [location, sport, court] = groupKey.split("|");
              const isCollapsed = collapsedGroups.includes(groupKey);

              return (
                <div key={groupKey}>
                  <div className="grid grid-cols-[1.45fr_0.9fr_1fr_0.75fr_0.55fr] items-center border-b border-[#d9d9d9] px-3 py-2 text-sm text-[#222222]">
                    <div className="flex flex-wrap items-center gap-3">
                      <span>{location}</span>
                      <span className="h-4 w-px bg-[#bfbfbf]" />
                      <span>{sport}</span>
                      <span className="h-4 w-px bg-[#bfbfbf]" />
                      <span>{court}</span>
                    </div>
                    <span />
                    <button
                      className="w-fit text-xs font-medium text-[#3458ff] underline underline-offset-2"
                      onClick={() => blockGroup(groupKey)}
                      type="button"
                    >
                      Block All
                    </button>
                    <span />
                    <button
                      aria-label={isCollapsed ? "Expand slots" : "Collapse slots"}
                      className="ml-auto flex h-8 w-8 items-center justify-center rounded-md text-[#1f1f1f] hover:bg-[#eeeeee]"
                      onClick={() => toggleGroup(groupKey)}
                      type="button"
                    >
                      {isCollapsed ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronUp className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {!isCollapsed &&
                    groupSlots.map((slot) => (
                      <div
                        className="grid grid-cols-[1.45fr_0.9fr_1fr_0.75fr_0.55fr] items-center border-b border-[#d9d9d9] px-3 py-[21px] text-sm text-[#171717]"
                        key={slot.id}
                      >
                        <span>{slot.time}</span>
                        <StatusPill status={slot.status} />
                        <button
                          aria-label={
                            slot.blocked ? "Unblock slot" : "Block slot"
                          }
                          aria-pressed={slot.blocked}
                          className={`relative h-[18px] w-6 rounded-full border-2 transition-colors ${
                            slot.blocked
                              ? "border-[#059669] bg-[#059669]"
                              : "border-[#2f3033] bg-white"
                          }`}
                          onClick={() => toggleSlot(slot.id)}
                          type="button"
                        >
                          <span
                            className={`absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full transition-transform ${
                              slot.blocked
                                ? "left-[10px] bg-white"
                                : "left-[3px] bg-[#2f3033]"
                            }`}
                          />
                        </button>
                        <span className="font-semibold">
                          {"\u20B9"} {slot.amount}
                        </span>
                        <div className="flex justify-center">
                          <button
                            aria-label={`View ${slot.time} booking details`}
                            className="flex h-10 w-11 items-center justify-center rounded bg-[#f4f5f8] text-[#8b8d93] hover:text-[#222222]"
                            type="button"
                          >
                            <Eye className="h-5 w-5" strokeWidth={2.2} />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              );
            })}
          </div>

          {filteredSlots.length === 0 && (
            <div className="min-w-[860px] border-b border-[#d9d9d9] px-3 py-10 text-center text-sm text-[#6b6b6b]">
              No slots found for the selected filters.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function FilterSelect({
  label,
  onChange,
  options,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  options: string[];
  value: string;
}) {
  return (
    <label className="block text-sm font-medium text-[#1f1f1f]">
      {label}
      <select
        className="mt-2 h-[42px] w-full rounded-lg border border-[#dcdcdc] bg-white px-4 text-base font-normal text-[#222222] shadow-[0_1px_2px_rgba(0,0,0,0.03)] outline-none transition focus:border-[#008a43] focus:ring-2 focus:ring-[#008a43]/10"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        <option value="">Select</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function StatusPill({ status }: { status: SlotStatus }) {
  const styles: Record<SlotStatus, string> = {
    Booked: "border-emerald-100 bg-emerald-50 text-[#008a43]",
    Available: "border-blue-100 bg-blue-50 text-[#2563eb]",
    Blocked: "border-red-100 bg-red-50 text-[#dc2626]",
  };

  return (
    <span
      className={`w-fit rounded-lg border px-3 py-1 text-base ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export default SlotsView;
