import Link from "next/link";
import { ArrowRight, CalendarCheck, MapPin, Trophy } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";

const highlights = [
  {
    icon: Trophy,
    title: "List your courts",
    text: "Capture venue basics, sports, pricing, amenities, and policy details in one guided flow.",
  },
  {
    icon: CalendarCheck,
    title: "Manage slots",
    text: "Add slot timings and member discounts with clean, reusable pricing controls.",
  },
  {
    icon: MapPin,
    title: "Publish confidently",
    text: "Verify location and preview the final profile before it goes live for bookings.",
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="page-shell bg-white">
        <section className="mx-auto grid min-h-[calc(100vh-var(--header-height))] max-w-6xl items-center gap-10 px-6 py-14 md:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-brand-600">
              Venue partner portal
            </p>
            <h1 className="max-w-2xl text-4xl font-bold leading-tight text-ink md:text-6xl">
              Create bookable sports venues without the admin mess.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted">
              A production-ready onboarding experience for venue owners, matching the shared UI with responsive forms, tables, cards, and modals.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/create-venue">
                  Create Venue <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/book-venue">Book Venue</Link>
              </Button>
            </div>
          </div>
          <div className="rounded-lg border border-line bg-panel p-4">
            <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
              <div className="h-3 w-24 rounded-full bg-brand-500" />
              <div className="mt-6 grid gap-4">
                {highlights.map((item) => (
                  <article key={item.title} className="flex gap-4 rounded-md border border-line p-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-brand-50 text-brand-600">
                      <item.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-base font-bold text-ink">{item.title}</h2>
                      <p className="mt-1 text-sm leading-6 text-muted">{item.text}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
