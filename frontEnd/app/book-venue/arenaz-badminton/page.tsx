import type { Metadata } from "next";
import { VenueDetailScreen } from "@/components/book-venue/venue-detail-screen";

export const metadata: Metadata = {
  title: "Arenaz Badminton Arena",
  description: "View sports, amenities, location, and booking details for Arenaz Badminton Arena.",
};

export default function ArenazBadmintonPage() {
  return <VenueDetailScreen />;
}
