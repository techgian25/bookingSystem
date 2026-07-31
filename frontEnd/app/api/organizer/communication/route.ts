import { NextResponse } from "next/server";

type CommunicationRequest = {
  venue?: string;
  sport?: string;
  court?: string;
  player?: string;
  subject?: string;
  body?: string;
};

export async function POST(request: Request) {
  const payload = (await request.json()) as CommunicationRequest;

  if (Object.values(payload).some((value) => !value?.trim())) {
    return NextResponse.json({ message: "Please complete all required fields." }, { status: 400 });
  }

  // This is the API boundary for the future message provider or backend service.
  return NextResponse.json({ id: crypto.randomUUID(), status: "queued" }, { status: 202 });
}
