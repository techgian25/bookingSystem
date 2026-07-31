import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DashboardView } from "@/components/organizer/dashboard-view";
import { BookingsView } from "@/components/organizer/bookings-view";
import { PayoutView } from "@/components/organizer/payout-view";
import { VenueManagementView } from "@/components/organizer/venue-management-view";
import { SupportView } from "@/components/organizer/support-view";
import { MembershipManagement } from "@/components/organizer/membership-management";
import { Communication } from "@/components/organizer/communication";
import type { OrganizerPageId } from "@/components/organizer/organizer-data";
import { OrganizerShell } from "@/components/organizer/organizer-shell";
import { SlotsView } from "@/components/organizer/slots-view";

type OrganizerPageProps = {
  params: Promise<{
    page: string;
  }>;
};

const pages = {
  dashboard: DashboardView,
  bookings: BookingsView,
  slots: SlotsView,
  payouts: PayoutView,
  "venue-management": VenueManagementView,
  support: SupportView,
  "membership-management": MembershipManagement,
  communication: Communication,
} as const;

export async function generateStaticParams() {
  return Object.keys(pages).map((page) => ({ page }));
}

export async function generateMetadata({ params }: OrganizerPageProps): Promise<Metadata> {
  const { page } = await params;
  if (page === "bookings") {
    return { title: "Bookings" };
  }
  if (page === "dashboard") {
    return { title: "Organizer Dashboard" };
  }
  if (page === "slots") {
    return { title: "Slots" };
  }
  if (page === "payouts") {
    return { title: "Payouts" };
  }
  if (page === "venue-management") {
    return { title: "Venue Management" };
  }
  if (page === "support") {
    return { title: "Help & Support" };
  }
  if (page === "membership-management") {
    return { title: "Membership Management" };
  }
  if (page === "communication") {
    return { title: "Communication" };
  }
  return { title: "Organizer" };
}

export default async function OrganizerRoutePage({ params }: OrganizerPageProps) {
  const { page } = await params;
  const View = pages[page as keyof typeof pages];

  if (!View) {
    notFound();
  }

  return (
    <OrganizerShell active={page as OrganizerPageId}>
      <View />
    </OrganizerShell>
  );
}
