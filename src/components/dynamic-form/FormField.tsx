"use client";

import { motion } from "framer-motion";
import { useFormStore } from "@/store/formStore";
import type { FormFieldSchema } from "@/types";
import TextField from "./fields/TextField";
import NumberField from "./fields/NumberField";
import CheckboxField from "./fields/CheckboxField";
import SelectField from "./fields/SelectField";
import DateField from "./fields/DateField";

interface Props {
  field: FormFieldSchema;
  error?: string;
}

export default function FormField({ field, error }: Props) {
  const focusedFieldId = useFormStore((s) => s.focusedFieldId);
  const isFocused = field.id === focusedFieldId;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`group relative ${isFocused ? "pl-0" : ""}`}
    >
      {/* Active indicator line */}
      {isFocused && (
        <div className="absolute -left-6 top-0 bottom-0 w-1 bg-[var(--color-fs-secondary-container)] rounded-r-full"></div>
      )}

      {field.type !== "checkbox" && (
        <div className="flex justify-between items-center mb-1">
          <label
            htmlFor={field.id}
            className={`font-label-sm ${
              isFocused
                ? "text-[var(--color-fs-secondary-container)] font-semibold"
                : "text-[var(--color-fs-on-surface-variant)]"
            }`}
          >
            {field.label}
          </label>
          <div className={`flex items-center gap-2 ${isFocused ? "" : "opacity-0 group-hover:opacity-100"} transition-opacity`}>
            {/* <button
              type="button"
              onClick={() => setFocusedField(isFocused ? null : field.id)}
              className={`p-1 ${
                isFocused
                  ? "text-[var(--color-fs-secondary-container)] bg-[var(--color-fs-secondary-fixed)] rounded"
                  : "text-[var(--color-fs-secondary-container)] hover:text-[var(--color-fs-primary-container)]"
              }`}
              title="Locate in Document"
            >
              <span className="material-symbols-outlined text-[16px]">my_location</span>
            </button> */}
          </div>
        </div>
      )}

      {field.type === "text" && <TextField field={field} error={error} />}
      {field.type === "number" && <NumberField field={field} error={error} />}
      {field.type === "checkbox" && <CheckboxField field={field} />}
      {field.type === "select" && <SelectField field={field} error={error} />}
      {field.type === "date" && <DateField field={field} error={error} />}

      {error && (
        <p className="text-[var(--color-fs-error)] text-[10px] font-medium mt-1">{error}</p>
      )}
    </motion.div>
  );
}
