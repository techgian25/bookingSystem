"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Bold, CheckCircle2, Italic, Link2, List, ListOrdered, Underline } from "lucide-react";
import { communicationService } from "./services/communication.service";
import type { CommunicationPayload } from "./types";
import { validateCommunication } from "./validation";

const blankMessage: CommunicationPayload = { venue: "", sport: "", court: "", player: "", subject: "", body: "" };
const fields = [
  { key: "venue", label: "Venue", values: ["Mohali Sports Complex", "Chandigarh Arena"] },
  { key: "sport", label: "Sport", values: ["Cricket", "Badminton", "Football"] },
  { key: "court", label: "Court", values: ["Court 1", "Court 2", "Court 3"] },
  { key: "player", label: "Player", values: ["All Players", "Active Members", "Upcoming Bookings"] },
] as const;

export function Communication() {
  const [message, setMessage] = useState<CommunicationPayload>(blankMessage);
  const [status, setStatus] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const setField = (key: keyof CommunicationPayload, value: string) => setMessage((current) => ({ ...current, [key]: value }));

  const format = (command: "bold" | "italic" | "underline" | "insertUnorderedList" | "insertOrderedList" | "createLink") => {
    editorRef.current?.focus();
    if (command === "createLink") {
      const url = window.prompt("Enter link URL");
      if (url) document.execCommand(command, false, url);
      return;
    }
    document.execCommand(command);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = validateCommunication(message);
    if (error) return setStatus(error);
    setSending(true); setStatus(null);
    try {
      await communicationService.sendMessage(message);
      setMessage(blankMessage);
      if (editorRef.current) editorRef.current.innerHTML = "";
      setStatus("Message sent successfully.");
    } catch {
      setStatus("Unable to send your message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const cancel = () => {
    setMessage(blankMessage);
    if (editorRef.current) editorRef.current.innerHTML = "";
    setStatus(null);
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-ink">Communication</h1>
        <p className="mt-1 text-sm text-muted">
          Send announcements, updates, and important messages with ease
        </p>
      </header>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(260px,.95fr)]">
        <form
          onSubmit={submit}
          className="rounded-lg border border-line bg-white p-5"
        >
          <h2 className="text-sm font-bold text-ink">Create New Message</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {fields.map((field) => (
              <label key={field.key} className="block text-sm text-ink">
                <span className="mb-2 block">
                  {field.label} <span className="text-red-500">*</span>
                </span>
                <select
                  value={message[field.key]}
                  onChange={(event) => setField(field.key, event.target.value)}
                  className="field"
                >
                  <option value="">Select</option>
                  {field.values.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <label className="mt-5 block text-sm text-ink">
            <span className="mb-2 block">
              Subject <span className="text-red-500">*</span>
            </span>
            <input
              value={message.subject}
              onChange={(event) => setField("subject", event.target.value)}
              className="field"
            />
          </label>
          <div className="mt-5">
            <p className="mb-2 text-sm text-ink">
              Body <span className="text-red-500">*</span>
            </p>
            <div className="overflow-hidden rounded-lg border border-line">
              <div className="flex items-center gap-1 border-b border-line px-2 py-2">
                <ToolbarButton label="Bold" onClick={() => format("bold")}>
                  <Bold className="h-3 w-3" />
                </ToolbarButton>
                <ToolbarButton label="Italic" onClick={() => format("italic")}>
                  <Italic className="h-3 w-3" />
                </ToolbarButton>
                <ToolbarButton
                  label="Underline"
                  onClick={() => format("underline")}
                >
                  <Underline className="h-3 w-3" />
                </ToolbarButton>
                <ToolbarButton
                  label="Bulleted list"
                  onClick={() => format("insertUnorderedList")}
                >
                  <List className="h-3.5 w-3.5" />
                </ToolbarButton>
                <ToolbarButton
                  label="Numbered list"
                  onClick={() => format("insertOrderedList")}
                >
                  <ListOrdered className="h-3.5 w-3.5" />
                </ToolbarButton>
                <ToolbarButton
                  label="Add link"
                  onClick={() => format("createLink")}
                >
                  <Link2 className="h-3.5 w-3.5" />
                </ToolbarButton>
              </div>
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={(event) =>
                  setField(
                    "body",
                    event.currentTarget.innerHTML.replace(/<[^>]*>/g, "").trim()
                  )
                }
                className="min-h-28 p-3 text-sm outline-none"
                aria-label="Message body"
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-end gap-4">
            <p
              role="status"
              className={`mr-auto text-sm ${status?.includes("success") ? "text-brand-700" : "text-red-600"
                }`}
            >
              {status}
            </p>
            <button
              type="button"
              onClick={cancel}
              className="text-sm font-semibold text-ink"
            >
              Cancel
            </button>
            <button
              disabled={sending}
              className="rounded-md bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {sending ? "Sending..." : "Send"}
            </button>
          </div>
        </form>
        <aside className="h-fit rounded-lg border border-line bg-white p-5">
          <h2 className="text-sm font-bold text-ink">Tips</h2>
          <ul className="mt-5 space-y-3 text-sm text-muted">
            {[
              "Use clear and concise subject lines",
              "Personalize your messages",
              "Send messages at the right time",
              "Keep your content short and relevant",
            ].map((tip) => (
              <li key={tip} className="flex gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                {tip}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}

function ToolbarButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className="grid h-6 w-6 place-items-center rounded text-ink hover:bg-slate-100"
    >
      {children}
    </button>
  );
}
