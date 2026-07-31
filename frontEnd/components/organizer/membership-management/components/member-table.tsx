"use client";

import { Trash2 } from "lucide-react";
import type { Member } from "../types";
import { formatMemberDate } from "../utils/format-date";

type MemberTableProps = { members: Member[]; loading: boolean; page: number; totalPages: number; search: string; onSearch: (value: string) => void; onPageChange: (page: number) => void; onDelete: (id: string) => Promise<void> };

export function MemberTable({ members, loading, page, totalPages, search, onSearch, onPageChange, onDelete }: MemberTableProps) {
  const remove = async (member: Member) => { if (window.confirm(`Delete ${member.fullName}?`)) await onDelete(member.id); };
  return (
    <section className="rounded-lg border border-line bg-white p-4 sm:p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><h2 className="text-sm font-bold text-ink">Recently Added Members</h2><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search members" aria-label="Search members" className="field max-w-xs" /></div>
      <div className="overflow-x-auto">
        <table className="min-w-[820px] w-full text-left text-xs">
          <thead className="bg-brand-50 font-bold text-ink"><tr><th className="px-3 py-3">Member Name</th><th className="px-3 py-3">Phone Number</th><th className="px-3 py-3">Membership ID</th><th className="px-3 py-3">Start Date</th><th className="px-3 py-3">End Date</th><th className="px-3 py-3">Added On</th><th className="px-3 py-3"><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={7} className="px-3 py-10 text-center text-muted">Loading members...</td></tr> : members.length === 0 ? <tr><td colSpan={7} className="px-3 py-10 text-center text-muted">No members have been added yet.</td></tr> : members.map((member) => <tr key={member.id} className="border-b border-line last:border-b-0"><td className="px-3 py-4">{member.fullName}</td><td className="px-3 py-4">{member.phoneNumber}</td><td className="px-3 py-4">{member.membershipId}</td><td className="px-3 py-4">{formatMemberDate(member.startDate)}</td><td className="px-3 py-4">{formatMemberDate(member.endDate)}</td><td className="px-3 py-4">{member.addedOn}</td><td className="px-3 py-3"><button type="button" aria-label={`Delete ${member.fullName}`} onClick={() => void remove(member)} className="grid h-8 w-8 place-items-center rounded-sm bg-slate-50 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button></td></tr>)}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && <div className="mt-4 flex items-center justify-end gap-3 text-sm"><button disabled={page === 1} onClick={() => onPageChange(page - 1)} className="disabled:text-slate-300">Previous</button><span className="text-muted">Page {page} of {totalPages}</span><button disabled={page === totalPages} onClick={() => onPageChange(page + 1)} className="disabled:text-slate-300">Next</button></div>}
    </section>
  );
}
