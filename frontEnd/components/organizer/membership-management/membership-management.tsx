"use client";

import { useState } from "react";
import { Upload, UserRoundPlus } from "lucide-react";
import { AddMemberForm } from "./components/add-member-form";
import { BulkUpload } from "./components/bulk-upload";
import { MemberTable } from "./components/member-table";
import { useMembership } from "./hooks/use-membership";
import type { MemberInput } from "./types";
import { validateMember } from "./validation";

export function MembershipManagement() {
  const [tab, setTab] = useState<"manual" | "upload">("manual");
  const membership = useMembership();
  const submitMember = async (member: MemberInput) => { const error = validateMember(member, membership.members); if (error) return error; await membership.addMember(member); return null; };

  return <div className="space-y-5"><header><h1 className="text-2xl font-bold text-ink">Membership Management</h1><p className="mt-1 text-sm text-muted">Add and manage your members efficiently</p></header><div className="inline-flex rounded-md border border-line bg-white p-1"><button onClick={() => setTab("manual")} className={`inline-flex items-center gap-2 rounded px-4 py-2.5 text-sm font-semibold ${tab === "manual" ? "bg-brand-50 text-brand-700 shadow-sm" : "text-muted"}`}><UserRoundPlus className="h-4 w-4" />Add Manually</button><button onClick={() => setTab("upload")} className={`inline-flex items-center gap-2 rounded px-4 py-2.5 text-sm font-semibold ${tab === "upload" ? "bg-brand-50 text-brand-700 shadow-sm" : "text-muted"}`}><Upload className="h-4 w-4" />Bulk Upload (Excel)</button></div>{tab === "manual" ? <AddMemberForm onSubmit={submitMember} /> : <BulkUpload members={membership.members} onUpload={membership.addMembers} />}<MemberTable members={membership.displayedMembers} loading={membership.loading} page={membership.page} totalPages={membership.totalPages} search={membership.search} onSearch={membership.setSearch} onPageChange={membership.setPage} onDelete={membership.deleteMember} /></div>;
}
