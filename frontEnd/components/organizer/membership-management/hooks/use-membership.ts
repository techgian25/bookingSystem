"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MEMBERS_PAGE_SIZE } from "../constants";
import { membershipService } from "../services/membership.service";
import type { Member, MemberInput } from "../types";

export function useMembership() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setMembers(await membershipService.getMembers());
    setLoading(false);
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);
  const filteredMembers = useMemo(() => members.filter((member) => `${member.fullName} ${member.phoneNumber} ${member.membershipId}`.toLowerCase().includes(search.toLowerCase())), [members, search]);
  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / MEMBERS_PAGE_SIZE));
  const displayedMembers = useMemo(() => filteredMembers.slice((page - 1) * MEMBERS_PAGE_SIZE, page * MEMBERS_PAGE_SIZE), [filteredMembers, page]);
  const addMember = async (input: MemberInput) => { await membershipService.addMember(input); setPage(1); await refresh(); };
  const addMembers = async (inputs: MemberInput[]) => { await membershipService.addMembers(inputs); setPage(1); await refresh(); };
  const deleteMember = async (id: string) => { await membershipService.deleteMember(id); const updated = await membershipService.getMembers(); setMembers(updated); setPage((current) => Math.min(current, Math.max(1, Math.ceil(updated.length / MEMBERS_PAGE_SIZE)))); };

  return { members, displayedMembers, loading, page, totalPages, setPage, search, setSearch: (value: string) => { setSearch(value); setPage(1); }, addMember, addMembers, deleteMember };
}
