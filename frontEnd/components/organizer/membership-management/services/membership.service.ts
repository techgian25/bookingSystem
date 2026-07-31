import { membershipApi } from "../api/membership.api";
import type { Member, MemberInput } from "../types";

export const membershipService = {
  async getMembers() { return membershipApi.get(); },
  async addMember(input: MemberInput) {
    const members = membershipApi.get();
    const member = membershipApi.create(input);
    membershipApi.save([member, ...members]);
    return member;
  },
  async addMembers(inputs: MemberInput[]) {
    const members = membershipApi.get();
    const created = inputs.map(membershipApi.create);
    membershipApi.save([...created, ...members]);
    return created;
  },
  async deleteMember(id: string) { membershipApi.save(membershipApi.get().filter((member) => member.id !== id)); },
};
