"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarDays, Check, ChevronDown, Clock, Info, Star, Trash2, BadgeCheck, MapPin, Search } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const cartItems = [
  { sport: "Pickleball", date: "9 June 2026", court: "Outdoor Synthetic Court 1", time: "08:00 AM to 10:00 AM", price: "INR 1400" },
  { sport: "Pickleball", date: "9 June 2026", court: "Outdoor Synthetic Court 2", time: "01:00 PM to 02:00 PM", price: "INR 1400" },
  { sport: "Cricket", date: "10 June 2026", court: "Outdoor Synthetic Court 5", time: "01:00 PM to 02:00 PM", price: "INR 1400" },
];

export function VenueBookingScreen() {
  const [member, setMember] = useState(false);
  const [accepted, setAccepted] = useState(true);

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-white">
        <section className="bg-panel">
          <div className="mx-auto max-w-7xl px-6 py-5 lg:px-14">
            <h1 className="flex items-center gap-2 text-2xl font-bold text-ink">
              Arenaz Badminton Arena <BadgeCheck className="h-5 w-5 fill-sky-400 text-sky-400" />
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted">
              <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> Chandigarh (~3.2km)</span>
              <span className="h-5 w-px bg-slate-300" />
              <span className="inline-flex items-center gap-1"><Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> 4.2 (17 Reviews)</span>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-6 px-6 py-10 lg:grid-cols-[1fr_376px] lg:px-14">
          <div className="min-w-0">
            <div className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-center">
              <label className="text-lg font-bold" htmlFor="sport-select">Select Sport</label>
              <div className="relative w-full md:w-72">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink" />
                <select id="sport-select" className="field h-14 pl-11 font-bold" defaultValue="Pickleball">
                  <option>Pickleball</option>
                  <option>Cricket</option>
                  <option>Badminton</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              {["Pickleball", "Cricket"].map((tag) => (
                <span key={tag} className="rounded bg-sky-50 px-2 py-1 text-xs text-sky-700">{tag} ×</span>
              ))}
            </div>

            <SportPanel title="Pickleball" open>
              <div className="grid gap-6 md:grid-cols-2">
                <Field label="Select Date" required placeholder="dd/mm/yyyy" icon={<CalendarDays className="h-4 w-4" />} />
                <Field label="Select Time" required defaultValue="04:00 PM" icon={<Clock className="h-5 w-5" />} />
                <SelectField label="Duration" required />
                <SelectField label="Court" required />
              </div>
              <div className="mt-3 rounded-lg bg-yellow-50 px-4 py-3 text-xs italic leading-5">
                <Info className="mr-2 inline h-4 w-4" />
                Membership will be verified at the venue. If not valid, the organizer may charge the remaining amount directly, and the platform is not responsible for validation or payment differences.
              </div>
              <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={member} onChange={(event) => setMember(event.target.checked)} className="rounded border-line text-brand-600 focus:ring-brand-500" />
                  Membership Card Holder? <Info className="h-4 w-4" />
                </label>
                <div className="flex items-center justify-end gap-5">
                  <button className="text-sm font-bold">Clear</button>
                  <Button type="button" disabled={!member} className={cn(!member && "bg-slate-400 hover:bg-slate-400")}>Add to Cart</Button>
                </div>
              </div>
            </SportPanel>

            <SportPanel title="Cricket" />

            <section className="mt-8 rounded-lg border border-line p-6">
              <h2 className="text-lg font-bold">Terms and Conditions</h2>
              <div className="mt-5 space-y-6 text-sm leading-7 text-ink">
                <p>Lorem ipsum dolor sit amet consectetur. Ultrices vestibulum at arcu at faucibus. Urna quam sit magna adipiscing arcu. Bibendum scelerisque eget sit ut imperdiet euismod. Integer dolor augue fusce urna tellus vitae cras adipiscing quis.</p>
                <p>Lorem ipsum dolor sit amet consectetur. Ultrices vestibulum at arcu at faucibus. Urna quam sit magna.</p>
                <p>Bibendum scelerisque eget sit ut imperdiet euismod. Integer dolor augue fusce urna tellus vitae cras adipiscing quis. Posuere lacus sagittis pellentesque suspendisse elementum. Sed sed integer viverra tristique.</p>
                <p>Quis sed pellentesque malesuada lobortis tincidunt. Feugiat turpis amet ut tincidunt ac id eget lorem amet. In tempora consectetur vulputate lorem ipsum mauris augue.</p>
              </div>
            </section>
          </div>

          <aside className="space-y-5">
            <section className="rounded-lg border border-line p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Cart(3)</h2>
                <Trash2 className="h-4 w-4 text-red-500" />
              </div>
              <div className="mt-3 space-y-4">
                {cartItems.map((item, index) => (
                  <div key={`${item.court}-${item.time}`}>
                    {(index === 0 || cartItems[index - 1].sport !== item.sport) && (
                      <div className="mb-3 flex items-center justify-between bg-slate-50 px-2 py-2 text-sm font-bold">
                        {item.sport}
                        <span className="inline-flex items-center gap-1 text-xs text-brand-600"><CalendarDays className="h-3.5 w-3.5" /> {item.date}</span>
                      </div>
                    )}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold">{item.court}</p>
                        <p className="mt-2 text-sm text-muted"><Clock className="mr-1 inline h-4 w-4" /> {item.time}</p>
                      </div>
                      <div className="text-right">
                        <Trash2 className="ml-auto h-4 w-4" />
                        <p className="mt-3 text-sm text-muted">{item.price}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-lg border border-line p-5">
              <h2 className="text-lg font-bold">Summary</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex justify-between"><dt>Summary Total</dt><dd>4200.00</dd></div>
                <div className="flex justify-between"><dt>Membership Discount</dt><dd>10.00%</dd></div>
                <div className="flex justify-between border-t border-line pt-4 font-bold"><dt>Summary Total:</dt><dd>3780.00</dd></div>
              </dl>
              <label className="mt-5 flex items-center gap-2 text-xs font-bold">
                <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} className="rounded border-line text-brand-600 focus:ring-brand-500" />
                I agree with <Link href="#" className="text-blue-600 underline">Terms and Conditions</Link>
              </label>
              <Button type="button" disabled={!accepted} className="mt-5 w-full">Proceed with 4200.00</Button>
            </section>
          </aside>
        </section>
      </main>
    </>
  );
}

function SportPanel({ title, open = false, children }: { title: string; open?: boolean; children?: ReactNode }) {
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

function Field({ label, required, placeholder, defaultValue, icon }: { label: string; required?: boolean; placeholder?: string; defaultValue?: string; icon: ReactNode }) {
  return (
    <label>
      <span className="label">{label} {required ? <span className="required">*</span> : null}</span>
      <span className="relative block">
        <input className="field pr-11" placeholder={placeholder} defaultValue={defaultValue} />
        <span className="absolute right-4 top-1/2 -translate-y-1/2">{icon}</span>
      </span>
    </label>
  );
}

function SelectField({ label, required }: { label: string; required?: boolean }) {
  return (
    <label>
      <span className="label">{label} {required ? <span className="required">*</span> : null}</span>
      <select className="field" defaultValue="">
        <option value="" disabled>Select</option>
        <option>1 Hour</option>
        <option>2 Hours</option>
      </select>
    </label>
  );
}
