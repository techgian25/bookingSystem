"use client";

import { FormCard } from "@/components/ui/form-card";

export function TermsConditions() {
  return (
    <FormCard title="Terms & Conditions" description="Set venue rules for booking and cancellation">
      <label className="block">
        <span className="label">Booking Terms <span className="required">*</span></span>
        <textarea className="min-h-40 w-full rounded-md border border-line p-3 text-sm focus:border-brand-500 focus:ring-brand-100" defaultValue="Bookings are confirmed after payment. Members must carry valid ID at check-in." />
      </label>
    </FormCard>
  );
}
