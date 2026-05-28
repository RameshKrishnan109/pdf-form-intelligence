"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { useFormStore } from "@/store/formStore";
import SplitLayout from "@/components/layout/SplitLayout";
import type { ExtractionResult } from "@/types";

export default function HomePage() {
  const pdfFile = useFormStore((s) => s.pdfFile);
  const fields = useFormStore((s) => s.fields);
  const isExtracting = useFormStore((s) => s.isExtracting);
  const extractionError = useFormStore((s) => s.extractionError);

  const setPdfFile = useFormStore((s) => s.setPdfFile);
  const setFields = useFormStore((s) => s.setFields);
  const setExtracting = useFormStore((s) => s.setExtracting);
  const setExtractionError = useFormStore((s) => s.setExtractionError);

  const extractFields = useCallback(
    async (file: File) => {
      setExtracting(true);
      setExtractionError(null);

      try {
        const fd = new FormData();
        fd.append("file", file);

        const res = await fetch("/api/extract-fields", {
          method: "POST",
          body: fd,
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error ?? `HTTP ${res.status}`);
        }

        const data: ExtractionResult = await res.json();
        setFields(data.fields);
        toast.success(`Extracted ${data.fields.length} fields via AI.`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        setExtractionError(msg);
        toast.error("Field extraction failed.", { description: msg });
      } finally {
        setExtracting(false);
      }
    },
    [setExtracting, setExtractionError, setFields]
  );

  const onDrop = useCallback(
    (accepted: File[]) => {
      const file = accepted[0];
      if (!file) return;
      setPdfFile(file);
      extractFields(file);
    },
    [setPdfFile, extractFields]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    disabled: isExtracting,
  });



  if (pdfFile && fields.length > 0) {
    return (
      <main className="flex flex-col h-screen">
        <Header onUpload={() => { setPdfFile(null); setFields([]); }} />
        <SplitLayout pdfFile={pdfFile} />
      </main>
    );
  }

  if (isExtracting) {
    return (
      <main className="flex flex-col h-screen">
        <Header />
        <div className="grid md:grid-cols-[1fr_480px] h-[calc(100vh-64px)] gap-0">
          <Skeleton className="h-full rounded-none" />
          <div className="space-y-3 p-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-lg" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-col h-screen">
      <Header />
      <div className="flex flex-1 items-center justify-center p-6">
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg space-y-4"
          >
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? "border-[var(--color-fs-secondary-container)] bg-[var(--color-fs-secondary-fixed)]/20"
                  : "border-[var(--color-fs-outline-variant)] hover:border-[var(--color-fs-secondary-container)] hover:bg-[var(--color-fs-surface-container-low)]"
              }`}
            >
              <input {...getInputProps()} />
              <div className="space-y-3">
                <span className="material-symbols-outlined text-[32px] text-[var(--color-fs-secondary-container)]">upload_file</span>
                <p className="font-headline-sm text-[var(--color-fs-primary)]">
                  {isDragActive ? "Drop the PDF here" : "Upload a PDF form"}
                </p>
                <p className="text-sm text-[var(--color-fs-on-surface-variant)]">
                  Drag & drop or click to browse — AI will extract all fillable fields
                </p>
                <span className="inline-block px-2 py-1 bg-[var(--color-fs-surface-variant)] text-[var(--color-fs-on-surface-variant)] rounded text-[10px] font-medium uppercase tracking-wider">
                  PDF only
                </span>
              </div>
            </div>



            {extractionError && (
              <p className="text-xs text-[var(--color-fs-error)] text-center">{extractionError}</p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}

function Header({ onUpload }: { onUpload?: () => void } = {}) {
  return (
    <header className="bg-[var(--color-fs-surface)] border-b border-[var(--color-fs-outline-variant)] flex justify-between items-center w-full px-8 h-15 shrink-0 z-50">
      <div className="flex items-center gap-4">
        <span className="font-headline-md font-bold text-[var(--color-fs-primary)] tracking-tight">
          FormSync AI
        </span>
      </div>
      <div className="flex items-center gap-4">
        {onUpload ? (
          <button
            onClick={onUpload}
            className="bg-[var(--color-fs-primary-container)] text-[var(--color-fs-on-primary)] hover:bg-[var(--color-fs-surface-tint)] transition-colors px-3 py-1 rounded-lg font-label-md flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[14px]">upload_file</span>
            Upload PDF
          </button>
        ) : (
          <button className="bg-[var(--color-fs-primary-container)] text-[var(--color-fs-on-primary)] hover:bg-[var(--color-fs-surface-tint)] transition-colors px-3 py-1 rounded-lg font-label-md flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[14px]">upload_file</span>
            Upload PDF
          </button>
        )}
      </div>
    </header>
  );
}
