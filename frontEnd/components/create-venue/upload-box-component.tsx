"use client";

import { Upload } from "lucide-react";

type UploadBoxProps = {
  label: string;
  onClick?: () => void;
};

export function UploadBox({ label, onClick }: UploadBoxProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="grid h-[78px] w-full place-items-center rounded-lg border border-dashed border-slate-300 bg-white text-sm font-semibold transition hover:border-brand-500 hover:bg-brand-50"
    >
      <span className="inline-flex items-center gap-3">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-500 text-white"><Upload className="h-4 w-4" /></span>
        {label}
      </span>
    </button>
  );
}
