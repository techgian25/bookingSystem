"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/create-venue/basic", label: "Create Venue" },
  { href: "/book-venue", label: "Book Venue" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 h-[var(--header-height)] bg-brand-500 text-white">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6 md:px-14">
        <Link href="/" className="text-lg font-bold tracking-wide" aria-label="VenueFlow home">
          LOGO
        </Link>
        <nav className="hidden items-center gap-10 text-sm md:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn("transition hover:text-brand-100", active && "font-semibold")}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/login"
            className="rounded-full bg-white px-6 py-3 font-medium text-muted transition hover:bg-brand-50 hover:text-brand-700"
          >
            Login
          </Link>
        </nav>
        <button className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-white/10 md:hidden" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
