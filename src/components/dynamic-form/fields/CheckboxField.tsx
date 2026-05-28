"use client";

import { useFormStore } from "@/store/formStore";
import type { FormFieldSchema } from "@/types";

interface Props {
  field: FormFieldSchema;
}

export default function CheckboxField({ field }: Props) {
  const value = useFormStore((s) => s.formValues[field.id]);
  const setFieldValue = useFormStore((s) => s.setFieldValue);
  const setFocusedField = useFormStore((s) => s.setFocusedField);

  return (
    <label htmlFor={field.id} className="flex items-center gap-3 cursor-pointer py-1">
      <input
        type="checkbox"
        id={field.id}
        checked={!!value}
        onChange={(e) => setFieldValue(field.id, e.target.checked)}
        onFocus={() => setFocusedField(field.id)}
        onBlur={() => setFocusedField(null)}
        className="w-4 h-4 rounded border-[var(--color-fs-outline-variant)] text-[var(--color-fs-secondary-container)] focus:ring-[var(--color-fs-secondary-fixed)] focus:ring-2"
      />
      <span className="font-label-sm text-[var(--color-fs-on-surface-variant)]">{field.label}</span>
    </label>
  );
}
