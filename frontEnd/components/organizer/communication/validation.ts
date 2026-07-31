import type { CommunicationPayload } from "./types";

export function validateCommunication(payload: CommunicationPayload) {
  if (Object.values(payload).some((value) => !value.trim())) return "Please complete all required fields.";
  return null;
}
