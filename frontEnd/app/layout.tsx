import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "VenueFlow | Venue Onboarding",
    template: "%s | VenueFlow",
  },
  description:
    "Create, price, verify, and preview sports venues with a streamlined owner onboarding flow.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
