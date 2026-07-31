export type OrganizerPageId = "dashboard" | "bookings" | "slots" | "payout" | "venue-management" | "support" | "membership-management";

export const organizerNav = [
  { label: "Dashboard", href: "/organizer/dashboard", slug: "dashboard" as const },
  { label: "Bookings", href: "/organizer/bookings", slug: "bookings" as const },
  { label: "Slots", href: "/organizer/slots", slug: "slots" as const },
  { label: "Payouts", href: "/organizer/payouts", slug: "payouts" as const },
  { label: "Venue Management", href: "/organizer/venue-management", slug: "venue-management" as const },
    { label: "Help & Support", href: "/organizer/support", slug: "support" as const },
];

export const quickLinks = [
  { label: "Membership Management", href: "/organizer/membership-management", slug: "membership-management" as const },
  { label: "Add New Venue", href: "#", slug: "add-new-venue" as const },
  { label: "Communication", href: "/organizer/communication", slug: "communication" as const },
];

export const dashboardStats = [
  { label: "Total Bookings", value: "1547", tone: "mint" },
  { label: "Total Revenue", value: "₹ 2,48,750", tone: "blue" },
  { label: "Total Payouts", value: "₹ 2,18,000", tone: "amber" },
  { label: "Active Venue", value: "20", tone: "violet" },
] as const;

export const recentBookings = [
  { id: "TXN0015", bookingId: "BKD0015", description: "Cricket Court", dateTime: "25 July 2026, 08:00 AM", amount: "₹ 800", status: "Paid" },
  { id: "TXN0014", bookingId: "BKD0014", description: "Cricket Court", dateTime: "25 July 2026, 08:00 AM", amount: "₹ 800", status: "Paid" },
  { id: "TXN0013", bookingId: "BKD0013", description: "Cricket Court", dateTime: "25 July 2026, 08:00 AM", amount: "₹ 800", status: "Paid" },
  { id: "TXN0012", bookingId: "BKD0012", description: "Cricket Court", dateTime: "25 July 2026, 08:00 AM", amount: "₹ 800", status: "Paid" },
  { id: "TXN0011", bookingId: "BKD0011", description: "Cricket Court", dateTime: "25 July 2026, 08:00 AM", amount: "₹ 800", status: "Paid" },
];

export const bookingRows = [
  {
    city: "Mohali",
    court: "Court 1",
    players: [
      { initials: "AS", name: "Amardeep Sharma", phone: "+91-8439750128" },
      { initials: "SN", name: "Sumit Nagpal", phone: "+91-7893777788" },
    ],
  },
  {
    city: "Chandigarh",
    court: "Court 2",
    players: [
      { initials: "AS", name: "Amardeep Sharma", phone: "+91-8439750128" },
      { initials: "SN", name: "Sumit Nagpal", phone: "+91-7893777788" },
    ],
  },
];

export const bookingFilters = {
  venues: ["Cricket", "Badminton", "Football"],
  datePresets: ["Today", "Week", "Month"],
};

export const slotsStats = dashboardStats;

export const slotFilters = {
  dates: ["1 July 2026", "Today", "This Week"],
  locations: ["Mohali", "Chandigarh", "Panchkula"],
  sports: ["Cricket", "Badminton", "Football"],
  courts: ["Court 1", "Court 2", "Court 3"],
};

export const slotGroups = [
  {
    title: "Mohali | Cricket | Court 1",
    slots: [
      { time: "06:00 AM - 07:00 AM", status: "Booked", amount: "₹ 800" },
      { time: "07:00 AM - 08:00 AM", status: "Booked", amount: "₹ 1600" },
    ],
  },
];

export const payoutsRows = [
  { id: "#P-001", venue: "Mohali", date: "28 June 2026", amount: "₹1400", method: "Online", status: "Completed" },
  { id: "#P-002", venue: "Chandigarh", date: "01 July 2026", amount: "₹1400", method: "Online", status: "Pending" },
];

export const venuesRows = [
  { name: "Chandigarh", startTime: "06:00 AM", status: "Active", slots: "Block/Unblock" },
  { name: "Mohali", startTime: "07:00 AM", status: "Active", slots: "Block/Unblock" },
];
