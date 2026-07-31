import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Activity,
  CalendarCheck,
  Check,
  Heart,
  MapPin,
  Share2,
  Star,
  BadgeCheck,
  Dumbbell,
  CircleDot,
  Trophy,
  Waves,
  Grid2X2,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";

const sports = [
  { label: "Cricket", icon: Dumbbell },
  { label: "Football", icon: CircleDot },
  { label: "Pickleball", icon: Trophy },
  { label: "Badminton", icon: Activity },
  { label: "Box Cricket", icon: Waves },
  { label: "Cricket Nets", icon: Grid2X2 },
];

const amenities = ["Washroom", "Parking", "Drinking Water", "Sitting Area", "Flood Light", "First Aid Box"];

export function VenueDetailScreen() {
  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-white">
        <section className="bg-panel">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-5 md:flex-row md:items-center md:justify-between lg:px-14">
            <VenueTitle />
            <div className="flex flex-wrap gap-4">
              <Button variant="secondary" className="min-w-32"><Heart className="h-4 w-4" /> Save</Button>
              <Button variant="secondary" className="min-w-32"><Share2 className="h-4 w-4" /> Share</Button>
              <Button asChild className="min-w-40">
                <Link href="/book-venue/arenaz-badminton/booking"><CalendarCheck className="h-4 w-4" /> Book Now</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-6 px-6 py-9 lg:grid-cols-[1fr_376px] lg:px-14">
          <div className="min-w-0">
            <div className="relative overflow-hidden rounded-lg">
              <img src="/images/arena-basketball.svg" alt="Arenaz Badminton Arena court" className="h-[250px] w-full object-cover md:h-[350px]" />
              <button className="absolute left-5 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white text-slate-600 shadow" aria-label="Previous image">
                <ArrowLeft className="h-6 w-6" />
              </button>
              <button className="absolute right-5 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white text-slate-600 shadow" aria-label="Next image">
                <ArrowRight className="h-6 w-6" />
              </button>
            </div>

            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold">Sports Available</p>
              <div className="grid max-w-[460px] grid-cols-3 gap-2 rounded-md border border-line p-3 sm:grid-cols-6">
                {sports.map((sport) => (
                  <div key={sport.label} className="grid place-items-center gap-2 text-center text-[11px] text-ink">
                    <sport.icon className="h-5 w-5" />
                    <span>{sport.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <nav className="mt-6 flex gap-10 border-b border-line text-sm font-semibold" aria-label="Venue detail tabs">
              {["Overview", "Amenities", "Reviews", "Location"].map((tab) => (
                <a key={tab} href={`#${tab.toLowerCase()}`} className={tab === "Overview" ? "border-b-2 border-brand-500 pb-4 text-brand-600" : "pb-4 text-ink"}>
                  {tab}
                </a>
              ))}
            </nav>

            <section id="overview" className="px-4 py-7">
              <h2 className="text-sm font-bold">About the Venue</h2>
              <p className="mt-5 max-w-3xl text-sm leading-7 text-ink">
                Lorem ipsum dolor sit amet consectetur. Ultrices vestibulum at arcu at faucibus. Urna quam sit magna adipiscing arcu. Bibendum scelerisque eget sit ut imperdiet euismod. Integer dolor augue fusce urna tellus vitae cras adipiscing quis. Posuere lacus sagittis pellentesque suspendisse elementum. Sed sed integer viverra tristique. Quis sed pellentesque malesuada lobortis tincidunt. Feugiat turpis amet ut tincidunt ac id eget lorem amet. In tempora consectetur vulputate lorem ipsum mauris augue.
              </p>
              <p className="mt-8 max-w-3xl text-sm leading-7 text-ink">
                Lorem ipsum dolor sit amet consectetur. Ultrices vestibulum at arcu at faucibus. Urna quam sit magna adipiscing arcu. Bibendum scelerisque eget sit ut imperdiet euismod. Integer dolor augue fusce urna tellus vitae cras adipiscing quis. Posuere lacus sagittis pellentesque suspendisse elementum. Sed sed integer viverra tristique. Quis sed pellentesque malesuada lobortis tincidunt. Feugiat turpis amet ut tincidunt ac id eget lorem amet. In tempora consectetur vulputate lorem ipsum mauris augue.
              </p>
            </section>
            
          </div>

          <aside className="space-y-4">
            <InfoCard title="Location">
              <p className="text-sm leading-5 text-muted">SCF 75, 1st Floor, Phase 11, Mohali, Punjab, India, 160062</p>
              <img src="/images/map.svg" alt="Map for Arenaz Badminton Arena" className="mt-5 h-40 w-full rounded-md object-cover" />
            </InfoCard>
            <InfoCard title="Time">
              <p className="text-sm text-muted">Mon - Sun 6AM - 11AM &amp; 4PM - 11PM</p>
            </InfoCard>
            <InfoCard title="Amenities">
              <div className="grid grid-cols-2 gap-3">
                {amenities.map((amenity) => (
                  <span key={amenity} className="inline-flex items-center gap-2 rounded bg-slate-50 px-3 py-2 text-xs font-semibold">
                    <Check className="h-3.5 w-3.5 text-brand-600" /> {amenity}
                  </span>
                ))}
              </div>
            </InfoCard>
          </aside>
        </section>
      </main>
    </>
  );
}

function VenueTitle() {
  return (
    <div>
      <h1 className="flex items-center gap-2 text-2xl font-bold text-ink">
        Arenaz Badminton Arena <BadgeCheck className="h-5 w-5 fill-sky-400 text-sky-400" />
      </h1>
      <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted">
        <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> Chandigarh (~3.2km)</span>
        <span className="h-5 w-px bg-slate-300" />
        <span className="inline-flex items-center gap-1"><Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> 4.2 (17 Reviews)</span>
      </div>
    </div>
  );
}

function InfoCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-white p-5">
      <h2 className="mb-3 flex items-center gap-1 text-lg font-bold">{title}{title === "Location" ? <MapPin className="h-4 w-4" /> : null}</h2>
      {children}
    </section>
  );
}
