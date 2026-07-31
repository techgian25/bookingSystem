import { initialMembers, MEMBERS_STORAGE_KEY } from "../constants";
import type { Member, MemberInput } from "../types";

const readMembers = (): Member[] => {
  const saved = window.localStorage.getItem(MEMBERS_STORAGE_KEY);
  if (!saved) { window.localStorage.setItem(MEMBERS_STORAGE_KEY, JSON.stringify(initialMembers)); return initialMembers; }
  return JSON.parse(saved) as Member[];
};

const writeMembers = (members: Member[]) => window.localStorage.setItem(MEMBERS_STORAGE_KEY, JSON.stringify(members));
const timestamp = () => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date());

export const membershipApi = {
  get: () => readMembers(),
  create: (input: MemberInput): Member => ({ ...input, id: crypto.randomUUID(), addedOn: timestamp() }),
  save: writeMembers,
};
