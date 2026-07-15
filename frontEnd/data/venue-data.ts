import type { LucideIcon } from "lucide-react";
import { BadgeCheck, ClipboardList, Eye, FileText, ShieldCheck, Trophy } from "lucide-react";

export type WizardStep = {
  id: string;
  label: string;
  icon: LucideIcon;
};

export const wizardSteps: WizardStep[] = [
  { id: "basic", label: "Basic Information", icon: ClipboardList },
  { id: "sports", label: "Add Sports & Pricing", icon: Trophy },
  { id: "amenities", label: "Amenities & Sharing", icon: BadgeCheck },
  { id: "verification", label: "Verification", icon: ShieldCheck },
  { id: "terms", label: "Terms & Conditions", icon: FileText },
  { id: "preview", label: "Preview", icon: Eye },
];

export const sports = [
  {
    name: "Badminton",
    courts: ["Court 1", "Court 2", "Court 3"],
  },
  {
    name: "Cricket",
    courts: ["Pitch 1", "Pitch 2", "Practice Net"],
  },
  {
    name: "Football",
    courts: ["Ground 1", "Ground 2", "5v5 Turf"],
  },
  {
    name: "Tennis",
    courts: ["Court A", "Court B", "Court C"],
  },
  {
    name: "Pickleball",
    courts: ["Court 1", "Court 2", "Court 3"],
  },
];

export const badmintonSlots = [
  { id: 1, startTime: "06:00 AM", duration: "1 Hour", price: 1400 },
  { id: 2, startTime: "07:00 AM", duration: "1 Hour", price: 1400 },
];

export const amenities = [
  "Parking",
  "WiFi",
  "Shower",
  "First Aid",
  "Changing Room",
  "Drinking Water",
  "Locker",
  "Cafeteria",
];

export const venues = [
  {
    name: "Greenfield Arena",
    location: "Panchkula, Haryana",
    startsAt: "06:00 AM",
    price: "1400/hr",
    image: "/images/venue-badminton.svg",
  },
  {
    name: "Boundary Box Cricket",
    location: "Zirakpur, Punjab",
    startsAt: "07:00 AM",
    price: "1800/hr",
    image: "/images/venue-cricket.svg",
  },
  {
    name: "Urban Sports Hub",
    location: "Chandigarh",
    startsAt: "05:30 AM",
    price: "1200/hr",
    image: "/images/venue-football.svg",
  },
];

