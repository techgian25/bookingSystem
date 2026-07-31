import type { Member } from "./types";

export const MEMBERS_STORAGE_KEY = "venue-organizer-members";
export const MEMBERS_PAGE_SIZE = 6;
export const MEMBER_TEMPLATE_ROWS = [
  { "Member Name": "John Smith", "Phone Number": "9876543210", "Membership ID": "MEM001", "Start Date": "2026-07-01", "End Date": "2027-07-01" },
  { "Member Name": "Jane Doe", "Phone Number": "9988776655", "Membership ID": "MEM002", "Start Date": "2026-07-05", "End Date": "2027-07-05" },
];

export const initialMembers: Member[] = [
  { id: "member-1", fullName: "Sumit Nagpal", phoneNumber: "1234567890", membershipId: "#5465165", startDate: "2026-06-01", endDate: "2027-06-01", addedOn: "1 Jun 2026, 11:30 AM" },
  { id: "member-2", fullName: "Amardeep Sharma", phoneNumber: "0987654321", membershipId: "#9526265", startDate: "2026-07-01", endDate: "2027-07-01", addedOn: "1 Jun 2026, 09:30 AM" },
];

export const excelColumns = ["Member Name", "Phone Number", "Membership ID", "Start Date", "End Date"] as const;
