"use client";

// Reusable, controlled textarea for pasting a job description. The parent owns
// the value; this component only renders the field, its label, and a live
// character counter. Length is capped to MAX_JOB_DESCRIPTION_LENGTH by default.

import { MAX_JOB_DESCRIPTION_LENGTH } from "@/types/interview";

interface JobDescriptionFieldProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  maxLength?: number;
}

export default function JobDescriptionField({
  value,
  onChange,
  disabled = false,
  maxLength = MAX_JOB_DESCRIPTION_LENGTH,
}: JobDescriptionFieldProps) {
  return (
    <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
      Job description{" "}
      <span className="font-normal text-zinc-500">
        (optional) · {value.length.toLocaleString()}/{maxLength.toLocaleString()}
      </span>
      <textarea
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        rows={6}
        placeholder="Paste a job posting to tailor questions to its stack, responsibilities, and seniority…"
        className="resize-y rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-zinc-500 disabled:opacity-50 dark:border-zinc-700"
      />
    </label>
  );
}
