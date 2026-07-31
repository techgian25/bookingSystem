export type MemberInput = {
  fullName: string;
  phoneNumber: string;
  membershipId: string;
  startDate: string;
  endDate: string;
};

export type Member = MemberInput & {
  id: string;
  addedOn: string;
};

export type UploadIssue = {
  row: number;
  message: string;
};
