"use client";

import Link from "next/link";
import { BadgeCheck, LayoutDashboard, MapPinned, MessageCircle, Plus, ReceiptText, ShieldQuestion, TicketCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { organizerNav, quickLinks } from "../../data/organizer-data";

const navIcons = {
  Dashboard: LayoutDashboard,
  Bookings: TicketCheck,
  Slots: ReceiptText,
  Payouts: BadgeCheck,
  venuemanagement: MapPinned,
  "Help & Support": ShieldQuestion,
} as const;

export function OrganizerSidebar({ active }: { active: string }) {
  return (
    <aside className="hidden w-[260px] shrink-0 border-r border-line bg-white px-4 py-8 lg:block">
      <div className="space-y-6">
        <nav className="space-y-1">
          {organizerNav.map((item) => {
            const Icon = navIcons[item.label as keyof typeof navIcons] ?? LayoutDashboard;
            const isActive = active === item.slug.toLowerCase();
            console.log("active", active, item.slug.toLowerCase(), isActive);
            const content = (
              <span className={cn("flex items-center gap-3 rounded-md px-4 py-3 text-sm transition", isActive ? "bg-brand-50 font-semibold text-brand-700" : "text-muted hover:bg-slate-50 hover:text-ink")}>
                <Icon className="h-4 w-4" />
                {item.label}
              </span>
            );

            return item.href === "#" ? (
              <button key={item.label} type="button" className="w-full text-left">
                {content}
              </button>
            ) : (
              <Link key={item.label} href={item.href}>
                {content}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-line pt-4">
          <p className="px-4 text-[11px] font-semibold uppercase tracking-wide text-muted">Quick Links</p>
          <div className="mt-2 space-y-1">
            {quickLinks.map((item) => {
              const isActive = active === item.slug.toLowerCase();
              const content = (
                <span className={cn("flex items-center gap-2 rounded-md px-4 pe-2 py-3 text-sm transition", isActive ? "bg-brand-50 font-semibold text-brand-700" : "text-muted hover:bg-slate-50 hover:text-ink") }>
                  <Plus className="h-4 w-4" />
                  {item.label}
                </span>
              );

              return item.href === "#" ? (
                <button key={item.label} type="button" className="w-full text-left">
                  {content}
                </button>
              ) : (
                <Link key={item.label} href={item.href}>
                  {content}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl bg-brand-50 p-4">
          <p className="text-xs font-semibold text-muted">Need Help?</p>
          <p className="mt-1 text-xs leading-5 text-muted">Have questions or need assistance? Our support team is here to help.</p>
          <button type="button" className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-600 px-4 py-2 text-xs font-semibold text-white">
            <MessageCircle className="h-4 w-4" />
            Contact Support
          </button>
        </div>
      </div>
    </aside>
  );
}
