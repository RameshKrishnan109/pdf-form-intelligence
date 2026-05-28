"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { useFormStore } from "@/store/formStore";
import { validateFieldValue } from "@/lib/schema";
import FormField from "./FormField";

export default function DynamicForm() {
  const fields = useFormStore((s) => s.fields);
  const formValues = useFormStore((s) => s.formValues);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleValidate = () => {
    const newErrors: Record<string, string> = {};

    for (const field of fields) {
      const val = formValues[field.id];
      const err = validateFieldValue(field.type, val, field.required);
      if (err) newErrors[field.id] = err;
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      toast.success("All fields validated successfully!", {
        description: `${fields.length} fields passed validation.`,
      });
    } else {
      toast.error("Please fix the highlighted fields.");
    }
  };

  const handleExportJson = () => {
    const data = fields.map((f) => ({
      id: f.id,
      label: f.label,
      type: f.type,
      value: formValues[f.id] ?? f.value,
    }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "extracted-fields.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("JSON exported successfully.");
  };

  if (fields.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-[var(--color-fs-on-surface-variant)] text-sm">
        No fields extracted yet.
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Panel Header */}
      <div className="p-6 border-b border-[var(--color-fs-outline-variant)] shrink-0 bg-[var(--color-fs-surface-container-lowest)]">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-headline-md text-[var(--color-fs-primary-container)] flex items-center gap-2">
            <span className="material-symbols-outlined text-[var(--color-fs-secondary-container)] text-[18px]">auto_awesome</span>
            Extracted Data
          </h2>
        </div>
        <p className="font-body-sm text-[var(--color-fs-on-surface-variant)]">
          Review and validate the extracted fields before exporting.
        </p>
      </div>

      {/* Scrollable Fields Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-[var(--color-fs-surface-bright)]">
        {/* Group fields by section type */}
        <div>
          <h3 className="font-label-md text-[var(--color-fs-primary)] uppercase tracking-wider mb-4 border-b border-[var(--color-fs-surface-variant)] pb-2">
            Extracted Fields
          </h3>
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {fields.map((field) => (
                <motion.div key={field.id} layout>
                  <FormField field={field} error={errors[field.id]} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Sticky Footer Actions */}
      <div className="p-6 border-t border-[var(--color-fs-outline-variant)] bg-[var(--color-fs-surface-container-lowest)] shrink-0 flex gap-4">
        <button
          type="button"
          onClick={handleExportJson}
          className="flex-1 bg-[var(--color-fs-surface-container-lowest)] border border-[var(--color-fs-outline-variant)] text-[var(--color-fs-primary-container)] hover:bg-[var(--color-fs-surface-container-low)] transition-colors py-1.5 rounded-lg font-label-md flex justify-center items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[14px]">data_object</span>
          Export JSON
        </button>
        <button
          type="button"
          onClick={handleValidate}
          className="flex-1 bg-[var(--color-fs-primary-container)] text-[var(--color-fs-on-primary)] hover:bg-[var(--color-fs-surface-tint)] transition-colors py-1.5 rounded-lg font-label-md flex justify-center items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[14px]">fact_check</span>
          Validate Form
        </button>
      </div>
    </div>
  );
}
