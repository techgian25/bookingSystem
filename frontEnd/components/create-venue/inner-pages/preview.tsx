"use client";

import { FormCard } from "@/components/ui/form-card";

export function Preview() {
  return (
    <FormCard title="Preview" description="Review the venue profile before publishing">
      <div className="grid gap-5 md:grid-cols-[240px_1fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/venue-badminton.svg" alt="Greenfield venue preview" className="h-40 w-full rounded-lg object-cover" />
        <div>
          <h2 className="text-2xl font-bold">Greenfield Arena</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Premium sports venue with badminton and cricket slots, membership discounts, parking, lights, and map-verified location.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {["Badminton", "Cricket", "10% member discount", "Verified location"].map((tag) => (
              <span key={tag} className="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">{tag}</span>
            ))}
          </div>
        </div>
      </div>
    </FormCard>
  );
}
