"use client";

import { X } from "lucide-react";

export function UploadGuidelines({ onClose }: { onClose: () => void }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label="Upload guidelines"><div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl"><div className="flex items-center justify-between"><h2 className="text-lg font-bold text-ink">Upload Guidelines</h2><button onClick={onClose} aria-label="Close guidelines"><X className="h-5 w-5" /></button></div><div className="mt-4 space-y-3 text-sm text-muted"><p><strong className="text-ink">Excel Rules:</strong> Columns must be exactly Member Name, Phone Number, Membership ID, Start Date, End Date. Do not rename or remove columns.</p><p><strong className="text-ink">Phone Number:</strong> Digits only, maximum 10 digits.</p><p><strong className="text-ink">Membership ID:</strong> Must be unique.</p><p><strong className="text-ink">Dates:</strong> Use YYYY-MM-DD, for example 2026-07-01.</p><p>No required fields can be empty. Maximum upload is 1000 members. Only .xlsx and .xls files are allowed.</p></div></div></div>;
}
