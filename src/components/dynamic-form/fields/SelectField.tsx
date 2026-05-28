"use client";

import { useFormStore } from "@/store/formStore";
import type { FormFieldSchema } from "@/types";

interface Props {
  field: FormFieldSchema;
  error?: string;
}

export default function SelectField({ field, error }: Props) {
  const value = useFormStore((s) => s.formValues[field.id] ?? "");
  const setFieldValue = useFormStore((s) => s.setFieldValue);
  const setFocusedField = useFormStore((s) => s.setFocusedField);
  const focusedFieldId = useFormStore((s) => s.focusedFieldId);
  const isFocused = field.id === focusedFieldId;

  return (
    <select
      id={field.id}
      value={value as string}
      onChange={(e) => setFieldValue(field.id, e.target.value)}
      onFocus={() => setFocusedField(field.id)}
      onBlur={() => setFocusedField(null)}
      aria-invalid={!!error}
      className={`w-full rounded-md px-3 py-2 font-mono text-sm text-[var(--color-fs-on-surface)] transition-shadow outline-none ${
        isFocused
          ? "bg-[color-mix(in_srgb,var(--color-fs-secondary-fixed)_10%,white)] border border-[var(--color-fs-secondary-container)] shadow-[0_0_0_2px_rgba(49,107,243,0.2)]"
          : "bg-[var(--color-fs-surface-container-lowest)] border border-[var(--color-fs-outline-variant)] focus:border-[var(--color-fs-secondary-container)] focus:ring-2 focus:ring-[var(--color-fs-secondary-fixed)]"
      } ${error ? "border-[var(--color-fs-error)]" : ""}`}
    >
      <option value="">Select {field.label}</option>
      {(field.options ?? []).map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}
