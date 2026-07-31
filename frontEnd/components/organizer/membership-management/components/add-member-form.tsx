"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Plus } from "lucide-react";
import type { MemberInput } from "../types";

const emptyForm: MemberInput = { fullName: "", phoneNumber: "", membershipId: "", startDate: "", endDate: "" };

type AddMemberFormProps = { onSubmit: (member: MemberInput) => Promise<string | null> };

export function AddMemberForm({ onSubmit }: AddMemberFormProps) {
  const [form, setForm] = useState<MemberInput>(emptyForm);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const update = (field: keyof MemberInput, value: string) => setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    const error = await onSubmit(form);
    setSubmitting(false);
    if (error) return setMessage(error);
    setForm(emptyForm);
    setMessage("Member added successfully.");
  };

  return (
    <form onSubmit={submit} className="rounded-lg border border-line bg-white p-4 sm:p-5">
      <h2 className="text-sm font-bold text-ink">Add New Member</h2>
      <p className="mt-1 text-xs text-muted">Fill in the details below to add a new member</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Label label="Full Name"><input className="field" value={form.fullName} onChange={(event) => update("fullName", event.target.value)} /></Label>
        <Label label="Phone Number"><input className="field" inputMode="numeric" maxLength={10} value={form.phoneNumber} onChange={(event) => update("phoneNumber", event.target.value.replace(/\D/g, ""))} /></Label>
        <Label label="Membership ID"><input className="field" value={form.membershipId} onChange={(event) => update("membershipId", event.target.value)} /></Label>
        <Label label="Start Date"><input className="field" type="date" value={form.startDate} onChange={(event) => update("startDate", event.target.value)} /></Label>
        <Label label="End Date"><input className="field" type="date" min={form.startDate} value={form.endDate} onChange={(event) => update("endDate", event.target.value)} /></Label>
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p role="status" className={`text-sm ${message?.includes("success") ? "text-brand-700" : "text-red-600"}`}>{message}</p>
        <button disabled={submitting} className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"><Plus className="h-4 w-4" />{submitting ? "Adding..." : "Add Member"}</button>
      </div>
    </form>
  );
}

function Label({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-sm text-ink"><span className="mb-2 block">{label} <span className="text-red-500">*</span></span>{children}</label>;
}
