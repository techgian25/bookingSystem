"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { FileCheck, Landmark, Lock, Upload } from "lucide-react";
import { FormCard } from "@/components/ui/form-card";

type DocumentKey = "ownerIdentityProof" | "businessDocument" | "courtOwnershipProof";

type StoredDocument = {
  name: string;
  size: number;
  type: string;
  lastModified: number;
};

type BankDetails = {
  accountHolderName: string;
  ifscCode: string;
  accountNumber: string;
  confirmAccountNumber: string;
};

type VerificationDraft = {
  documents: Record<DocumentKey, StoredDocument | null>;
  bankDetails: BankDetails;
  savedAt: string;
};

const STORAGE_KEY = "venueVerificationDraft";

const emptyDocuments: Record<DocumentKey, StoredDocument | null> = {
  ownerIdentityProof: null,
  businessDocument: null,
  courtOwnershipProof: null,
};

const emptyBankDetails: BankDetails = {
  accountHolderName: "",
  ifscCode: "",
  accountNumber: "",
  confirmAccountNumber: "",
};

const documentFields: Array<{
  key: DocumentKey;
  label: string;
  helper: string;
  required?: boolean;
}> = [
    {
      key: "ownerIdentityProof",
      label: "Owner Identity Proof",
      helper: "Aadhaar, PAN, Driving License etc.",
      required: true,
    },
    {
      key: "businessDocument",
      label: "Business Document (if any)",
      helper: "Business Registration, GST etc.",
    },
    {
      key: "courtOwnershipProof",
      label: "Court Ownership Proof",
      helper: "Rent Agreement / Ownership Proof",
      required: true,
    },
  ];

function toStoredDocument(file: File): StoredDocument {
  return {
    name: file.name,
    size: file.size,
    type: file.type,
    lastModified: file.lastModified,
  };
}

function readStoredDraft(): VerificationDraft | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);
    return storedValue ? (JSON.parse(storedValue) as VerificationDraft) : null;
  } catch {
    return null;
  }
}

function DocumentUpload({
  field,
  value,
  onChange,
}: {
  field: (typeof documentFields)[number];
  value: StoredDocument | null;
  onChange: (file: File) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-ink">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>

      <label className="flex min-h-20 cursor-pointer items-center justify-center rounded-lg border border-dashed border-zinc-300 px-4 py-5 text-center transition hover:border-brand-500 hover:bg-brand-50/40">
        <input
          className="sr-only"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
          onChange={(event) => {
            const selectedFile = event.target.files?.[0];

            if (selectedFile) {
              onChange(selectedFile);
            }
          }}
        />

        <span className="flex flex-col items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-white">
            <Upload className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold text-ink">{value?.name ?? "Upload"}</span>
          <span className="text-xs text-muted">{value ? "Click to replace document" : field.helper}</span>
        </span>
      </label>
    </div>
  );
}

export function Verification() {
  const [documents, setDocuments] = useState<Record<DocumentKey, StoredDocument | null>>(emptyDocuments);
  const [bankDetails, setBankDetails] = useState<BankDetails>(emptyBankDetails);
  const [uploadedFiles, setUploadedFiles] = useState<Partial<Record<DocumentKey, File>>>({});
  const [saveStatus, setSaveStatus] = useState("");

  const draft = useMemo<VerificationDraft>(
    () => ({
      documents,
      bankDetails,
      savedAt: new Date().toISOString(),
    }),
    [bankDetails, documents],
  );

  useEffect(() => {
    const storedDraft = readStoredDraft();

    if (storedDraft) {
      setDocuments({ ...emptyDocuments, ...storedDraft.documents });
      setBankDetails({ ...emptyBankDetails, ...storedDraft.bankDetails });
    }
  }, []);

  const saveVerificationDraft = useCallback(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    setSaveStatus("Verification details saved.");

    window.dispatchEvent(
      new CustomEvent("venue-verification:saved", {
        detail: {
          ...draft,
          files: uploadedFiles,
        },
      }),
    );
  }, [draft, uploadedFiles]);

  const clearVerificationDraft = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setDocuments(emptyDocuments);
    setBankDetails(emptyBankDetails);
    setUploadedFiles({});
    setSaveStatus("");
  }, []);

  useEffect(() => {
    const handleWizardButtonClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const button = event.target.closest("button");
      const buttonText = button?.textContent?.replace(/\s+/g, " ").trim().toLowerCase();

      if (buttonText === "save and continue" || buttonText === "publish venue") {
        saveVerificationDraft();
      }

      if (buttonText === "clear") {
        clearVerificationDraft();
      }
    };

    document.addEventListener("click", handleWizardButtonClick, true);

    return () => {
      document.removeEventListener("click", handleWizardButtonClick, true);
    };
  }, [clearVerificationDraft, saveVerificationDraft]);

  const updateBankDetail = (key: keyof BankDetails, value: string) => {
    setBankDetails((current) => ({
      ...current,
      [key]: key === "ifscCode" ? value.toUpperCase() : value,
    }));
  };

  const updateDocument = (key: DocumentKey, file: File) => {
    setUploadedFiles((current) => ({
      ...current,
      [key]: file,
    }));

    setDocuments((current) => ({
      ...current,
      [key]: toStoredDocument(file),
    }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 rounded-lg bg-[#fffde8] px-4 py-3 text-sm text-ink">
        <Lock className="h-4 w-4 shrink-0" />
        <span>Your documents are safe and secure with us.</span>
      </div>

      <FormCard title="Documents Verification" description="Secure your venue with verified documents">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#dff7ec] text-brand-500">
          <FileCheck className="h-6 w-6" />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {documentFields.map((field) => (
            <DocumentUpload
              key={field.key}
              field={field}
              value={documents[field.key]}
              onChange={(file) => updateDocument(field.key, file)}
            />
          ))}
        </div>
      </FormCard>

      <FormCard title="Bank Account Details" description="Ensure accurate details for hassle-free transactions">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-[#dff7ec] text-brand-500">
          <Landmark className="h-6 w-6" />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-ink">Name</span>
            <input
              className="field w-full"
              value={bankDetails.accountHolderName}
              onChange={(event) => updateBankDetail("accountHolderName", event.target.value)}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-ink">
              IFSC Code <span className="text-red-500">*</span>
            </span>
            <input
              className="field w-full"
              value={bankDetails.ifscCode}
              onChange={(event) => updateBankDetail("ifscCode", event.target.value)}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-ink">
              Account Number <span className="text-red-500">*</span>
            </span>
            <input
              className="field w-full"
              inputMode="numeric"
              value={bankDetails.accountNumber}
              onChange={(event) => updateBankDetail("accountNumber", event.target.value)}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-ink">
              Re-enter Account Number <span className="text-red-500">*</span>
            </span>
            <input
              className="field w-full"
              inputMode="numeric"
              value={bankDetails.confirmAccountNumber}
              onChange={(event) => updateBankDetail("confirmAccountNumber", event.target.value)}
            />
          </label>
        </div>
      </FormCard>

      <span className="sr-only" aria-live="polite">
        {saveStatus}
      </span>
    </div>
  );
}
