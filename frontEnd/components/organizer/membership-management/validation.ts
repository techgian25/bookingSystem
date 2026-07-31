import type { Member, MemberInput, UploadIssue } from "./types";

const isValidDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

export function validateMember(input: MemberInput, members: Member[]): string | null {
  if (Object.values(input).some((value) => !value.trim())) return "All fields are required.";
  if (!/^\d{1,10}$/.test(input.phoneNumber)) return "Phone number must contain up to 10 digits only.";
  if (!isValidDate(input.startDate) || !isValidDate(input.endDate)) return "Please enter valid dates.";
  if (input.startDate > input.endDate) return "End date cannot be before start date.";
  if (members.some((member) => member.membershipId.toLowerCase() === input.membershipId.trim().toLowerCase())) return "Membership ID already exists.";
  return null;
}

export function validateUploadRows(rows: unknown[][], members: Member[]): { members: MemberInput[]; issues: UploadIssue[] } {
  const issues: UploadIssue[] = [];
  const parsed: MemberInput[] = [];
  const seenIds = new Set(members.map((member) => member.membershipId.toLowerCase()));

  rows.forEach((row, index) => {
    const [fullName = "", phoneNumber = "", membershipId = "", startDate = "", endDate = ""] = row.map((cell) => String(cell).trim());
    const issue = validateMember({ fullName, phoneNumber, membershipId, startDate, endDate }, [...members, ...parsed.map((item, itemIndex) => ({ ...item, id: String(itemIndex), addedOn: "" }))]);
    if (issue || seenIds.has(membershipId.toLowerCase())) {
      issues.push({ row: index + 2, message: issue ?? "Membership ID is duplicated in this file." });
      return;
    }
    seenIds.add(membershipId.toLowerCase());
    parsed.push({ fullName, phoneNumber, membershipId, startDate, endDate });
  });

  return { members: parsed, issues };
}
