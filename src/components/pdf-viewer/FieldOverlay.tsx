"use client";

import { forwardRef } from "react";
import { motion } from "framer-motion";
import { useFormStore } from "@/store/formStore";
import type { FormFieldSchema } from "@/types";

interface FieldOverlayProps {
  field: FormFieldSchema;
  pageWidth: number;
  pageHeight: number;
  scale: number;
}

const FieldOverlay = forwardRef<HTMLDivElement, FieldOverlayProps>(
  ({ field, pageWidth, pageHeight, scale }, ref) => {
    const focusedFieldId = useFormStore((s) => s.focusedFieldId);
    const setFocusedField = useFormStore((s) => s.setFocusedField);

    const { bbox } = field;
    const isFocused = field.id === focusedFieldId;
    const hasAnyFocused = focusedFieldId !== null;

    // bbox values are normalised [0,1] fractions of page dimensions.
    // Multiply by rendered page size (pts × scale) to get CSS pixels.
    const cssTop = bbox.y * pageHeight * scale;
    const cssLeft = bbox.x * pageWidth * scale;
    const cssWidth = bbox.width * pageWidth * scale;
    const cssHeight = bbox.height * pageHeight * scale;

    return (
      <motion.div
        ref={ref}
        onClick={() => setFocusedField(isFocused ? null : field.id)}
        style={{
          position: "absolute",
          top: cssTop,
          left: cssLeft,
          width: cssWidth,
          height: cssHeight,
        }}
        animate={{
          opacity: hasAnyFocused && !isFocused ? 0.3 : 1,
          scale: isFocused ? 1.02 : 1,
        }}
        transition={{ duration: 0.2 }}
        className={`cursor-pointer rounded transition-colors ${
          isFocused
            ? "border-2 border-[var(--color-fs-secondary-container)] bg-[rgba(219,225,255,0.3)] shadow-[0_0_0_2px_rgba(49,107,243,0.2)]"
            : "bg-[rgba(219,225,255,0.2)] hover:bg-[rgba(219,225,255,0.35)]"
        }`}
        title={field.label}
      >
        {isFocused && (
          <div className="absolute -top-8 right-0 bg-[var(--color-fs-primary-container)] text-[var(--color-fs-on-primary)] px-2 py-1 rounded font-label-sm whitespace-nowrap shadow-md z-10 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">check_circle</span>
            Field Detected
            <div className="absolute -bottom-1 right-4 w-2 h-2 bg-[var(--color-fs-primary-container)] transform rotate-45"></div>
          </div>
        )}
      </motion.div>
    );
  }
);

FieldOverlay.displayName = "FieldOverlay";

export default FieldOverlay;
