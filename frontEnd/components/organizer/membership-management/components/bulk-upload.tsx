"use client";

import { useRef, useState } from "react";
import * as XLSX from "xlsx";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { excelColumns, MEMBER_TEMPLATE_ROWS } from "../constants";
import type { Member, MemberInput, UploadIssue } from "../types";
import { validateUploadRows } from "../validation";
import { UploadGuidelines } from "./upload-guidelines";

type BulkUploadProps = { members: Member[]; onUpload: (members: MemberInput[]) => Promise<void> };

export function BulkUpload({ members, onUpload }: BulkUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [issues, setIssues] = useState<UploadIssue[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);

  const downloadTemplate = () => {
    const sheet = XLSX.utils.json_to_sheet(MEMBER_TEMPLATE_ROWS, { header: [...excelColumns] });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "Members");
    XLSX.writeFile(workbook, "membership-members-template.xlsx");
  };

  const selectFile = (candidate?: File) => {
    setIssues([]); setMessage(null); setProgress(0);
    if (!candidate) return;
    if (!/\.(xlsx|xls)$/i.test(candidate.name)) return setMessage("Only .xlsx and .xls files are allowed.");
    if (candidate.size > 10 * 1024 * 1024) return setMessage("File size cannot be greater than 10 MB.");
    setFile(candidate);
  };

  const upload = async () => {
    if (!file) return setMessage("Choose an Excel file first.");
    setProgress(25); setIssues([]); setMessage(null);
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: false });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: false, defval: "" });
      const headers = (rows[0] ?? []).map((cell) => String(cell).trim());
      if (headers.join("|") !== excelColumns.join("|")) throw new Error("Invalid Excel columns. Download and use the provided template.");
      const dataRows = rows.slice(1).filter((row) => row.some((cell) => String(cell).trim()));
      if (dataRows.length > 1000) throw new Error("A maximum of 1000 members can be uploaded at once.");
      const result = validateUploadRows(dataRows, members);
      if (result.issues.length) { setIssues(result.issues); setProgress(0); return; }
      setProgress(70); await onUpload(result.members); setProgress(100);
      setMessage(`Successfully uploaded ${result.members.length} member${result.members.length === 1 ? "" : "s"}.`);
      setFile(null);
    } catch (error) { setProgress(0); setMessage(error instanceof Error ? error.message : "Upload failed. Please try again."); }
  };

  return <><div className="grid gap-4 lg:grid-cols-[.7fr_1.3fr]"><section className="rounded-lg border border-line bg-white p-4 sm:p-5"><h2 className="text-sm font-bold text-ink">Download Template</h2><p className="mt-1 text-xs text-muted">Download our Excel template and follow the required format.</p><button onClick={downloadTemplate} type="button" className="mt-4 inline-flex items-center gap-2 rounded-md border border-brand-600 px-3 py-2 text-sm font-semibold text-brand-700"><Download className="h-4 w-4" />Download Template</button><div className="mt-5 border-t border-line pt-4"><p className="font-semibold text-brand-700">Note:</p><p className="mt-1 text-sm text-muted">Please ensure your file follows the correct format.</p><button onClick={() => setGuidelinesOpen(true)} type="button" className="mt-2 text-sm font-semibold text-brand-700">View Upload Guidelines</button></div></section><section className="rounded-lg border border-line bg-white p-4 sm:p-5"><h2 className="text-sm font-bold text-ink">Bulk Upload Members</h2><p className="mt-1 text-xs text-muted">Upload an Excel file to add multiple members at once.</p><div onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); selectFile(event.dataTransfer.files[0]); }} className="mt-4 grid min-h-36 place-items-center rounded-lg border border-dashed border-slate-300 p-5 text-center"><div><FileSpreadsheet className="mx-auto h-10 w-10 text-brand-700" /><p className="mt-2 text-sm font-semibold text-ink">Drag &amp; drop Excel file here</p><p className="my-1 text-xs text-muted">or</p><button onClick={() => inputRef.current?.click()} type="button" className="rounded-md bg-brand-700 px-4 py-2 text-sm font-semibold text-white">Choose File</button><input ref={inputRef} type="file" accept=".xls,.xlsx" onChange={(event) => selectFile(event.target.files?.[0])} className="hidden" /></div></div>{file && <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm"><span className="text-muted">Selected: <strong className="text-ink">{file.name}</strong></span><button type="button" onClick={upload} className="inline-flex items-center gap-2 rounded-md bg-brand-700 px-4 py-2 font-semibold text-white"><Upload className="h-4 w-4" />Upload Members</button></div>}{progress > 0 && <div className="mt-3"><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-brand-600 transition-all" style={{ width: `${progress}%` }} /></div><p className="mt-1 text-xs text-muted">Upload progress: {progress}%</p></div>}{message && <p role="status" className={`mt-3 text-sm ${message.startsWith("Successfully") ? "text-brand-700" : "text-red-600"}`}>{message}</p>}{issues.length > 0 && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-red-600">{issues.map((issue) => <li key={`${issue.row}-${issue.message}`}>Row {issue.row}: {issue.message}</li>)}</ul>}</section></div>{guidelinesOpen && <UploadGuidelines onClose={() => setGuidelinesOpen(false)} />}</>;
}
