import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, Search } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { venues } from "@/data/venue-data";

export const metadata = {
  title: "Book Venue",
};

export default function BookVenuePage() {
  return (
    <>
      <SiteHeader />
      <main className="page-shell bg-panel px-5 py-10">
        <section className="mx-auto max-w-6xl">
          <div className="rounded-lg border border-line bg-white p-5 md:p-7">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-brand-600">Book Venue</h1>
                <p className="mt-2 text-sm text-muted">Browse the venues created in the onboarding flow.</p>
              </div>
              <form className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <label className="relative block">
                  <span className="sr-only">Search venues</span>
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input className="field pl-9" placeholder="Search by sport or area" />
                </label>
                <Button type="submit">Search</Button>
              </form>
            </div>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {venues.map((venue) => (
              <article key={venue.name} className="overflow-hidden rounded-lg border border-line bg-white">
                <Image
                  src={venue.image}
                  alt={`${venue.name} sports venue`}
                  width={640}
                  height={360}
                  className="h-44 w-full object-cover"
                  priority={venue.name === venues[0].name}
                />
                <div className="p-5">
                  <h2 className="text-lg font-bold text-ink">{venue.name}</h2>
                  <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                    <MapPin className="h-4 w-4 text-brand-600" />
                    {venue.location}
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                    <CalendarDays className="h-4 w-4 text-brand-600" />
                    Slots from {venue.startsAt}
                  </p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-lg font-bold text-ink">₹ {venue.price}</span>
                    <Button asChild size="sm"><Link href="/book-venue/arenaz-badminton">Book Now</Link></Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
