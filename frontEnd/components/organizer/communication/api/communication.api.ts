import type { CommunicationPayload } from "../types";

export const communicationApi = {
  async send(payload: CommunicationPayload) {
    const response = await fetch("/api/organizer/communication", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new Error(body?.message ?? "Unable to send message.");
    }

    return response.json() as Promise<{ id: string; status: "queued" }>;
  },
};
