"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { useFormStore } from "@/store/formStore";
import FieldOverlay from "./FieldOverlay";
import { Skeleton } from "@/components/ui/skeleton";

// Use the worker copied to public/ (avoids bundler issues with import.meta.url)
pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

interface PDFViewerProps {
  file: File;
}

export default function PDFViewer({ file }: PDFViewerProps) {
  const fields = useFormStore((s) => s.fields);
  const focusedFieldId = useFormStore((s) => s.focusedFieldId);

  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageDimensions, setPageDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(600);
  const [zoom, setZoom] = useState<number>(100);

  const containerRef = useRef<HTMLDivElement>(null);
  const overlayRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // Track container width for responsive scaling
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width);
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Scroll focused field overlay into view
  useEffect(() => {
    if (!focusedFieldId) return;
    const el = overlayRefs.current.get(focusedFieldId);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focusedFieldId]);

  const onDocumentLoadSuccess = useCallback(
    ({ numPages }: { numPages: number }) => {
      setNumPages(numPages);
    },
    []
  );

  const onPageLoadSuccess = useCallback(
    (page: { originalWidth: number; originalHeight: number }) => {
      setPageDimensions({
        width: page.originalWidth,
        height: page.originalHeight,
      });
    },
    []
  );

  const scale = pageDimensions
    ? Math.min((containerWidth - 64) / pageDimensions.width, 1.8) * (zoom / 100)
    : 1;

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="h-12 border-b border-[var(--color-fs-outline-variant)] flex items-center justify-between px-4 bg-[var(--color-fs-surface-container-low)] shrink-0">
        <div className="flex items-center gap-3">
          <span className="font-label-md text-[var(--color-fs-on-surface-variant)]">
            {file.name}
          </span>
          <span className="px-2 py-1 bg-[var(--color-fs-surface-variant)] text-[var(--color-fs-on-surface-variant)] rounded text-[10px] font-label-sm uppercase tracking-wider">
            Ready
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom((z) => Math.max(50, z - 25))}
            className="p-1.5 hover:bg-[var(--color-fs-surface-container)] rounded transition-colors text-[var(--color-fs-on-surface-variant)]"
            title="Zoom Out"
          >
            <span className="material-symbols-outlined text-[14px]">zoom_out</span>
          </button>
          <span className="font-code-md text-[var(--color-fs-on-surface-variant)] w-12 text-center">
            {zoom}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(200, z + 25))}
            className="p-1.5 hover:bg-[var(--color-fs-surface-container)] rounded transition-colors text-[var(--color-fs-on-surface-variant)]"
            title="Zoom In"
          >
            <span className="material-symbols-outlined text-[14px]">zoom_in</span>
          </button>
          <div className="w-px h-6 bg-[var(--color-fs-outline-variant)] mx-2"></div>
          <button
            className="p-1.5 hover:bg-[var(--color-fs-surface-container)] rounded transition-colors text-[var(--color-fs-on-surface-variant)]"
            title="Rotate"
          >
            <span className="material-symbols-outlined text-[14px]">rotate_right</span>
          </button>
        </div>
      </div>

      {/* PDF Canvas Area */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto bg-[var(--color-fs-surface)] p-8 flex justify-center items-start"
      >
        <Document
          file={file}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={
            <div className="space-y-4">
              <Skeleton className="h-[800px] w-full rounded-md" />
            </div>
          }
          error={
            <p className="text-[var(--color-fs-error)] text-sm p-4">Failed to load PDF.</p>
          }
        >
          {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
            <div
              key={pageNum}
              className="relative mb-4 bg-white border border-[var(--color-fs-outline-variant)] shadow-[0px_4px_12px_rgba(15,31,61,0.08)]"
            >
              <Page
                pageNumber={pageNum}
                scale={scale}
                onLoadSuccess={pageNum === 1 ? onPageLoadSuccess : undefined}
                renderTextLayer
                renderAnnotationLayer
              />
              {/* Render overlays only once page dimensions are known */}
              {pageDimensions &&
                fields
                  .filter((f) => f.bbox.page === pageNum)
                  .map((field) => (
                    <FieldOverlay
                      key={field.id}
                      field={field}
                      pageWidth={pageDimensions.width}
                      pageHeight={pageDimensions.height}
                      scale={scale}
                      ref={(el) => {
                        if (el) overlayRefs.current.set(field.id, el);
                        else overlayRefs.current.delete(field.id);
                      }}
                    />
                  ))}
            </div>
          ))}
        </Document>
      </div>

      {/* Page Navigation Footer */}
      <div className="h-12 border-t border-[var(--color-fs-outline-variant)] bg-[var(--color-fs-surface-container-lowest)] flex items-center justify-center gap-4 shrink-0">
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage <= 1}
          className="p-1 text-[var(--color-fs-on-surface-variant)] hover:bg-[var(--color-fs-surface-container)] rounded disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-[20px]">chevron_left</span>
        </button>
        <span className="font-medium text-xs text-[var(--color-fs-on-surface-variant)]">
          Page {currentPage} of {numPages || "..."}
        </span>
        <button
          onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
          disabled={currentPage >= numPages}
          className="p-1 text-[var(--color-fs-on-surface-variant)] hover:bg-[var(--color-fs-surface-container)] rounded disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-[20px]">chevron_right</span>
        </button>
      </div>
    </div>
  );
}
