"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import DynamicForm from "@/components/dynamic-form/DynamicForm";

// Disable SSR for PDFViewer — pdfjs-dist requires browser APIs (DOMMatrix, etc.)
const PDFViewer = dynamic(() => import("@/components/pdf-viewer/PDFViewer"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-none" />,
});

interface SplitLayoutProps {
  pdfFile: File;
}

export default function SplitLayout({ pdfFile }: SplitLayoutProps) {
  const leftRef = useRef<HTMLDivElement>(null);

  // Keep left panel height in sync on window resize
  useEffect(() => {
    const handleResize = () => {
      if (leftRef.current) {
        leftRef.current.style.height = `${window.innerHeight - 64}px`;
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      {/* Desktop: side-by-side */}
      <div className="hidden md:flex h-[calc(100vh-64px)]">
        {/* Left Panel: Document Viewer */}
        <section ref={leftRef} className="flex-1 flex flex-col bg-[var(--color-fs-surface-container-lowest)] border-r border-[var(--color-fs-outline-variant)] relative overflow-hidden">
          <PDFViewer file={pdfFile} />
        </section>
        {/* Right Panel: Extracted Data */}
        <aside className="w-[480px] bg-[var(--color-fs-surface-container-lowest)] flex flex-col shadow-[-4px_0_12px_rgba(15,31,61,0.03)] z-10">
          <DynamicForm />
        </aside>
      </div>

      {/* Mobile: tabbed */}
      <div className="md:hidden h-[calc(100vh-64px)]">
        <Tabs defaultValue="form" className="h-full flex flex-col">
          <TabsList className="mx-4 mt-3 shrink-0">
            <TabsTrigger value="pdf" className="flex-1">PDF View</TabsTrigger>
            <TabsTrigger value="form" className="flex-1">Form</TabsTrigger>
          </TabsList>
          <TabsContent value="pdf" className="flex-1 overflow-hidden mt-0">
            <PDFViewer file={pdfFile} />
          </TabsContent>
          <TabsContent value="form" className="flex-1 overflow-hidden mt-0 flex flex-col">
            <DynamicForm />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
