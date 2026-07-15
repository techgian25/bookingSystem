"use client";

import { useEffect, useState } from "react";
import { ChevronUp, Info, Plus, Tag, Trash2 } from "lucide-react";
import { sports } from "@/data/venue-data";
import { Button } from "@/components/ui/button";
import { FormCard } from "@/components/ui/form-card";
import { getDiscountAmount, formatCurrency } from "../venue-discount-component";
import { PriceMetric } from "../venue-components";
import {
  CourtSlotsSection,
  type CourtSlotsMap,
} from "./court-slots-section";

type SportOption = {
  name: string;
  courts: string[];
};

type SportCourtConfig = {
  name: string;
  selectedCourts: string[];
  customCourts: string[];
  configuredCourts: string[];
  courtSlots: CourtSlotsMap;
  isProceed: boolean;
};

const STORAGE_KEY = "venue-sports-pricing";

export function SportsPricing({
  discountEnabled,
  onDiscountChange,
  onDiscountConfigChange,
}: {
  discountEnabled: boolean;
  onDiscountChange: (value: boolean) => void;
  onDiscountConfigChange?: (value: {
    enabled: boolean;
    type: "percentage" | "fixed";
    value: number;
  }) => void;
}) {
  const [selectedSport, setSelectedSport] = useState("");
  const [sportConfigs, setSportConfigs] = useState<SportCourtConfig[]>([]);
  const [newCourtInputs, setNewCourtInputs] = useState<Record<string, string>>({});
  const [expandedSports, setExpandedSports] = useState<Record<string, boolean>>({});
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage");
  const [discountValue, setDiscountValue] = useState(10);
  const [message, setMessage] = useState("");

  const sportOptions = sports as SportOption[];

  useEffect(() => {
    if (typeof window === "undefined") return;

    const savedValue = window.localStorage.getItem(STORAGE_KEY);
    if (!savedValue) return;

    try {
      const parsed = JSON.parse(savedValue) as SportCourtConfig[];
      const normalized = parsed.map((sport) => ({
        ...sport,
        courtSlots: sport.courtSlots ?? {},
      }));

      setSportConfigs(normalized);
      setExpandedSports(
        normalized.reduce<Record<string, boolean>>((accumulator, sport) => {
          accumulator[sport.name] = true;
          return accumulator;
        }, {}),
      );
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const persistSportConfigs = (configs: SportCourtConfig[]) => {
    if (typeof window === "undefined") return;

    const nextValue = configs.filter((sport) => sport.isProceed);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextValue));
  };

  const emitDiscountConfig = (
    enabled = discountEnabled,
    type = discountType,
    value = discountValue,
  ) => {
    onDiscountConfigChange?.({ enabled, type, value });
  };

  const selectedSportNames = sportConfigs.map((sport) => sport.name);
  const firstSlotPrice =
    sportConfigs
      .flatMap((sport) => Object.values(sport.courtSlots))
      .flatMap((slots) => slots)[0]?.price ??
    sportConfigs
      .flatMap((sport) => Object.values(sport.courtSlots))
      .flatMap((slots) => slots)[0]?.weekdayPrice ??
    1400;
  const normalizedDiscountValue =
    discountType === "percentage" ? Math.min(discountValue, 100) : discountValue;
  const discountAmount = getDiscountAmount(
    firstSlotPrice,
    discountType,
    normalizedDiscountValue,
  );
  const memberPrice = Math.max(firstSlotPrice - discountAmount, 0);

  const getSportOption = (sportName: string) => {
    return sportOptions.find((sport) => sport.name === sportName);
  };

  const addSport = () => {
    if (!selectedSport) {
      setMessage("Sport selection is required.");
      return;
    }

    const hasSavedSport = sportConfigs.some(
      (sport) => sport.name === selectedSport && sport.isProceed,
    );

    if (hasSavedSport) {
      setMessage(`${selectedSport} is already selected.`);
      return;
    }

    setSportConfigs((current) => [
      ...current.filter((sport) => sport.isProceed),
      {
        name: selectedSport,
        selectedCourts: [],
        customCourts: [],
        configuredCourts: [],
        courtSlots: {},
        isProceed: false,
      },
    ]);
    setExpandedSports((current) => ({ ...current, [selectedSport]: true }));
    setSelectedSport("");
    setMessage("");
  };

  const removeSport = (sportName: string) => {
    setSportConfigs((current) => {
      const nextValue = current.filter((sport) => sport.name !== sportName);
      persistSportConfigs(nextValue);
      return nextValue;
    });

    setExpandedSports((current) => {
      const nextValue = { ...current };
      delete nextValue[sportName];
      return nextValue;
    });

    setNewCourtInputs((current) => {
      const nextValue = { ...current };
      delete nextValue[sportName];
      return nextValue;
    });
  };

  const toggleExistingCourt = (sportName: string, courtName: string) => {
    setSportConfigs((current) =>
      current.map((sport) =>
        sport.name === sportName
          ? {
              ...sport,
              selectedCourts: sport.selectedCourts.includes(courtName)
                ? sport.selectedCourts.filter((court) => court !== courtName)
                : [...sport.selectedCourts, courtName],
              isProceed: false,
            }
          : sport,
      ),
    );
  };

  const addCustomCourt = (sportName: string) => {
    const nextCourtName = newCourtInputs[sportName]?.trim();

    if (!nextCourtName) {
      setMessage("Court name is required.");
      return;
    }

    let duplicateMessage = "";

    setSportConfigs((current) =>
      current.map((sport) => {
        if (sport.name !== sportName) return sport;

        const predefinedCourts = getSportOption(sport.name)?.courts ?? [];
        const existingCourts = new Set([
          ...predefinedCourts,
          ...sport.selectedCourts,
          ...sport.customCourts,
        ]);

        if (existingCourts.has(nextCourtName)) {
          duplicateMessage = `${nextCourtName} already exists for ${sportName}.`;
          return sport;
        }

        return {
          ...sport,
          customCourts: [...sport.customCourts, nextCourtName],
          isProceed: false,
        };
      }),
    );

    if (duplicateMessage) {
      setMessage(duplicateMessage);
      return;
    }

    setNewCourtInputs((current) => ({ ...current, [sportName]: "" }));
    setMessage("");
  };

  const removeCourt = (sportName: string, courtName: string) => {
    setSportConfigs((current) => {
      const nextValue = current.map((sport) => {
        if (sport.name !== sportName) return sport;

        const nextCourtSlots = { ...sport.courtSlots };
        delete nextCourtSlots[courtName];

        return {
          ...sport,
          selectedCourts: sport.selectedCourts.filter((court) => court !== courtName),
          customCourts: sport.customCourts.filter((court) => court !== courtName),
          configuredCourts: sport.configuredCourts.filter((court) => court !== courtName),
          courtSlots: nextCourtSlots,
        };
      });

      persistSportConfigs(nextValue);
      return nextValue;
    });
  };

  const proceedWithCourts = (sportName: string) => {
    let nextConfigs: SportCourtConfig[] = [];
    let hasValidationError = false;

    setSportConfigs((current) => {
      nextConfigs = current.map((sport) => {
        if (sport.name !== sportName) return sport;

        const activeCourts = [...sport.selectedCourts, ...sport.customCourts];

        if (activeCourts.length === 0) {
          hasValidationError = true;
          return sport;
        }

        const nextCourtSlots = activeCourts.reduce<CourtSlotsMap>((accumulator, court) => {
          accumulator[court] = sport.courtSlots[court] ?? [];
          return accumulator;
        }, {});

        return {
          ...sport,
          configuredCourts: activeCourts,
          courtSlots: nextCourtSlots,
          isProceed: true,
        };
      });

      return nextConfigs;
    });

    if (hasValidationError) {
      setMessage(`Select or add at least one court for ${sportName}.`);
      return;
    }

    persistSportConfigs(nextConfigs);
    setMessage("");
  };

  const reopenCourtSelection = (sportName: string) => {
    setSportConfigs((current) =>
      current.map((sport) =>
        sport.name === sportName
          ? {
              ...sport,
              isProceed: false,
            }
          : sport,
      ),
    );
  };

  const updateCourtSlots = (
    sportName: string,
    courtName: string,
    slots: CourtSlotsMap[string],
  ) => {
    setSportConfigs((current) => {
      const nextValue = current.map((sport) => {
        if (sport.name !== sportName) return sport;

        return {
          ...sport,
          courtSlots: {
            ...sport.courtSlots,
            [courtName]: slots,
          },
        };
      });

      persistSportConfigs(nextValue);
      return nextValue;
    });
  };

  const toggleExpanded = (sportName: string) => {
    setExpandedSports((current) => ({
      ...current,
      [sportName]: current[sportName] === false,
    }));
  };

  return (
    <>
      <FormCard
        title="Sports & Pricing"
        description="Set pricing details for bookings and time slots"
      >
        <div className="rounded-lg border border-line p-4">
          <div className="grid gap-3 md:grid-cols-[90px_1fr_auto] md:items-center">
            <span className="text-sm text-ink">Add Sport</span>
            <select
              className="field"
              value={selectedSport}
              onChange={(event) => setSelectedSport(event.target.value)}
            >
              <option value="" disabled>
                Select
              </option>
              {sportOptions.map((sport) => (
                <option
                  key={sport.name}
                  value={sport.name}
                  disabled={selectedSportNames.includes(sport.name)}
                >
                  {sport.name}
                </option>
              ))}
            </select>
            <Button type="button" size="sm" onClick={addSport}>
              Add Sport
            </Button>
          </div>
          {message ? <p className="mt-3 text-sm font-medium text-red-600">{message}</p> : null}
        </div>

        {sportConfigs.length === 0 ? (
          <div className="mt-5 rounded-lg border border-dashed border-line p-8 text-center">
            <p className="font-bold">
              No sport selected. Please select a sport to configure courts.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {sportConfigs.map((sport) => {
              const sportOption = getSportOption(sport.name);
              const activeCourts = [...sport.selectedCourts, ...sport.customCourts];
              const isExpanded = expandedSports[sport.name] !== false;

              return (
                <div key={sport.name} className="rounded-xl border border-line bg-white p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-2xl font-bold text-ink">{sport.name}</h3>
                      <p className="mt-1 text-sm text-muted">
                        {sport.isProceed
                          ? "Selected courts are ready for slot setup."
                          : "Select existing courts or add custom courts for this sport."}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {sport.isProceed ? (
                        <Button
                          type="button"
                          size="sm"
                          className="h-11 px-5"
                          onClick={() => reopenCourtSelection(sport.name)}
                        >
                          <Plus className="h-4 w-4" />
                          Add Court
                        </Button>
                      ) : null}
                      <button
                        type="button"
                        className="grid h-11 w-11 place-items-center rounded-md bg-slate-100 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                        onClick={() => removeSport(sport.name)}
                        aria-label={`Remove ${sport.name}`}
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        className="grid h-11 w-11 place-items-center rounded-md bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                        onClick={() => toggleExpanded(sport.name)}
                        aria-label={isExpanded ? `Collapse ${sport.name}` : `Expand ${sport.name}`}
                      >
                        <ChevronUp
                          className={`h-5 w-5 transition ${isExpanded ? "" : "rotate-180"}`}
                        />
                      </button>
                    </div>
                  </div>

                  {isExpanded ? (
                    <div className="mt-5 rounded-2xl bg-[#f9fbf8] p-6">
                      {sport.isProceed ? (
                        <CourtSlotsSection
                          sportName={sport.name}
                          courts={sport.configuredCourts}
                          courtSlots={sport.courtSlots}
                          onSlotsChange={updateCourtSlots}
                          onRemoveCourt={removeCourt}
                        />
                      ) : (
                        <div className="grid gap-8 lg:grid-cols-[1fr_40px_1fr] lg:items-start">
                          <div>
                            <h4 className="text-xl font-semibold text-ink">
                              Select Existing Courts
                            </h4>
                            <div className="mt-5 space-y-4">
                              {(sportOption?.courts ?? []).map((court) => (
                                <label
                                  key={court}
                                  className="flex items-center gap-3 text-lg text-ink"
                                >
                                  <input
                                    type="checkbox"
                                    className="h-5 w-5 rounded border-line"
                                    checked={sport.selectedCourts.includes(court)}
                                    onChange={() => toggleExistingCourt(sport.name, court)}
                                  />
                                  <span>{court}</span>
                                </label>
                              ))}
                            </div>
                          </div>

                          <div className="hidden h-full items-center justify-center lg:flex">
                            <div className="relative flex h-full items-center justify-center">
                              <div className="h-40 w-px bg-line" />
                              <span className="absolute inline-flex h-12 w-12 items-center justify-center rounded-full border border-line bg-white text-sm font-bold text-ink shadow-sm">
                                OR
                              </span>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-xl font-semibold text-ink">Add New Court</h4>
                            <div className="mt-5 space-y-4">
                              {activeCourts.length > 0 ? (
                                activeCourts.map((court) => (
                                  <div
                                    key={court}
                                    className="flex items-center justify-between gap-3"
                                  >
                                    <div className="flex items-center gap-3 text-lg text-ink">
                                      <span className="grid h-5 w-5 place-items-center rounded bg-green-600 text-xs text-white">
                                        OK
                                      </span>
                                      <span>{court}</span>
                                    </div>
                                    <button
                                      type="button"
                                      className="text-ink transition hover:text-red-600"
                                      onClick={() => removeCourt(sport.name, court)}
                                      aria-label={`Remove ${court}`}
                                    >
                                      x
                                    </button>
                                  </div>
                                ))
                              ) : (
                                <p className="text-sm text-muted">No courts added yet.</p>
                              )}
                            </div>

                            <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
                              <input
                                className="field"
                                placeholder="Add New Court"
                                value={newCourtInputs[sport.name] ?? ""}
                                onChange={(event) =>
                                  setNewCourtInputs((current) => ({
                                    ...current,
                                    [sport.name]: event.target.value,
                                  }))
                                }
                                onKeyDown={(event) => {
                                  if (event.key === "Enter") {
                                    event.preventDefault();
                                    addCustomCourt(sport.name);
                                  }
                                }}
                              />
                              <Button
                                type="button"
                                size="sm"
                                className="h-12 w-12 p-0"
                                onClick={() => addCustomCourt(sport.name)}
                                aria-label={`Add new court for ${sport.name}`}
                              >
                                <Plus className="h-5 w-5" />
                              </Button>
                            </div>

                            <div className="mt-8 flex justify-end">
                              <Button
                                type="button"
                                size="sm"
                                className="h-12 px-8"
                                onClick={() => proceedWithCourts(sport.name)}
                              >
                                Proceed
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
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
            <span className="mb-5 inline-flex rounded-md bg-brand-50 px-3 py-1 text-sm text-brand-600 md:absolute md:ml-[290px] md:mt-[-70px]">
              Recommended
            </span>
            <div className="grid gap-5 lg:grid-cols-[1fr_1fr_300px]">
              <label>
                <span className="label">
                  Discount Type <Info className="inline h-3.5 w-3.5" />
                </span>
                <select
                  className="field"
                  value={discountType}
                  onChange={(event) =>
                    setDiscountType(event.target.value as "percentage" | "fixed")
                  }
                >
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
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">
                    {discountType === "percentage" ? "%" : "₹"}
                  </span>
                </div>
                {discountType === "percentage" && discountValue > 100 ? (
                  <span className="mt-2 block text-xs text-red-600">
                    Membership discount cannot exceed 100%.
                  </span>
                ) : null}
              </label>
              <div className="flex items-center gap-4 rounded-lg border border-brand-100 bg-brand-50 p-4">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand-600">
                  <Tag className="h-4 w-4" />
                </span>
                <p className="text-xs leading-5 text-muted">
                  <strong className="block text-brand-700">Applies to all slots</strong>
                  This discount will be applied to the price of all slots for members only.
                </p>
              </div>
            </div>
            <div className="my-6 border-t border-dashed border-line" />
            <p className="mb-4 flex items-center gap-2 text-sm">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-50 text-brand-600">
                ⊙
              </span>
              Price Example
            </p>
            <div className="grid gap-4 rounded-lg border border-line p-5 md:grid-cols-3">
              <PriceMetric
                label="Original Price"
                value={formatCurrency(firstSlotPrice)}
                strike={discountEnabled && discountAmount > 0}
              />
              <PriceMetric
                label={
                  discountType === "percentage"
                    ? `${normalizedDiscountValue}% Discount`
                    : "Fixed Discount"
                }
                value={`- ${formatCurrency(discountAmount)}`}
                green
              />
              <PriceMetric label="Member Price" value={formatCurrency(memberPrice)} green strong />
            </div>
            <p className="mt-4 rounded-md bg-sky-100 px-4 py-3 text-xs italic text-ink">
              <Info className="mr-2 inline h-4 w-4" /> Ensure member validation at check-in.
              Discounts will be applied as configured here.
            </p>
          </>
        ) : null}
      </FormCard>
    </>
  );
}
