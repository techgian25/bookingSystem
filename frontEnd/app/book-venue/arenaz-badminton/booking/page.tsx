import type { Metadata } from "next";
import { VenueBookingScreen } from "@/components/book-venue/venue-booking-screen";

export const metadata: Metadata = {
  title: "Book Arenaz Badminton Arena",
  description: "Select sport, date, time, court, and complete your venue booking.",
};

export default function ArenazBadmintonBookingPage() {
  return <VenueBookingScreen />;
}
