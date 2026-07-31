"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { wizardSteps } from "@/data/venue-data";
import { Button } from "@/components/ui/button";
import { Stepper } from "./asidebar";
import { BasicInformation } from "./inner-pages/basic-information";
import { SportsPricing } from "./inner-pages/sports-pricing";
import { AmenitiesSharing } from "./inner-pages/amenities-sharing";
import { Verification } from "./inner-pages/verification";
import { TermsConditions } from "./inner-pages/terms-conditions";
import { Preview } from "./inner-pages/preview";

export function VenueWizard({ initialStepId = "basic" }: { initialStepId?: string }) {
  const router = useRouter();
  const [discountSettings, setDiscountSettings] = useState<{ enabled: boolean; type: "percentage" | "fixed"; value: number }>({
    enabled: true,
    type: "percentage",
    value: 10,
  });

  const activeStep = Math.max(wizardSteps.findIndex((step) => step.id === initialStepId), 0);
  const activeId = wizardSteps[activeStep]?.id ?? "basic";
  const progressLabel = useMemo(() => wizardSteps[activeStep]?.label ?? "Basic Information", [activeStep]);
  const goToStep = (step: number) => {
    const nextStep = wizardSteps[step];
    if (nextStep) {
      router.push(`/create-venue/${nextStep.id}`);
    }
  };

  return (
    <main className="page-shell flex bg-white">
      <aside className="hidden w-[280px] shrink-0 bg-panel px-8 py-20 lg:block">
        <Stepper activeStep={activeStep} />
      </aside>

      <section className="min-w-0 flex-1 px-5 py-10 md:px-12 lg:px-16">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-7 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-brand-500 md:text-4xl">Add New Venue</h1>
              <p className="mt-2 text-sm text-muted">Fill in the details below to list your venue</p>
            </div>
            <label className="lg:hidden">
              <span className="sr-only">Current setup step</span>
              <select className="field min-w-56" value={activeStep} onChange={(event) => goToStep(Number(event.target.value))}>
                {wizardSteps.map((step, index) => (
                  <option key={step.id} value={index}>{step.label}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="space-y-5">
            {activeId === "basic" && <BasicInformation />}
            {activeId === "sports" && (
              <SportsPricing
                discountEnabled={discountSettings.enabled}
                onDiscountChange={(enabled) => setDiscountSettings((current) => ({ ...current, enabled }))}
                onDiscountConfigChange={setDiscountSettings}
              />
            )}
            {activeId === "amenities" && <AmenitiesSharing />}
            {activeId === "verification" && <Verification />}
            {activeId === "terms" && <TermsConditions />}
            {activeId === "preview" && <Preview />}
          </div>

          <div className="mt-6 flex items-center justify-end gap-5">
            <button type="button" className="text-sm font-semibold text-ink" onClick={() => goToStep(0)}>
              Clear
            </button>
            <Button
              type="button"
              onClick={() => goToStep(Math.min(activeStep + 1, wizardSteps.length - 1))}
            >
              {activeStep === wizardSteps.length - 1 ? "Publish Venue" : "Save and Continue"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      <span className="sr-only" aria-live="polite">Current step: {progressLabel}</span>
    </main>
  );
}
