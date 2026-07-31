import { communicationApi } from "../api/communication.api";
import type { CommunicationPayload } from "../types";

export const communicationService = {
  sendMessage: (payload: CommunicationPayload) => communicationApi.send(payload),
};
