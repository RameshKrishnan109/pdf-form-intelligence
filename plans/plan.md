# PDF Form Intelligence — Project Plan

## TL;DR

Build a Next.js app with a split-panel layout: left PDF viewer with bounding-box overlays, right dynamic form generated from AI-extracted field schema. Zustand manages shared focus and form state to synchronize interactions between both panels. OpenAI Vision API (via Next.js API route) extracts fields from the uploaded PDF; a pre-baked mock schema serves as an offline fallback.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                      page.tsx                           │
│   Upload Zone (react-dropzone) | "Use Sample PDF"       │
│         ↓ triggers /api/extract-fields                  │
│              ↓ populates Zustand store                  │
├──────────────────────┬──────────────────────────────────┤
│   LEFT PANEL (55%)   │   RIGHT PANEL (45%)              │
│   PDFViewer.tsx      │   DynamicForm.tsx                │
│   FieldOverlay.tsx   │   FormField.tsx                  │
│                      │   fields/{Text,Number,...}.tsx   │
├──────────────────────┴──────────────────────────────────┤
│                  Zustand Store                          │
│  fields | formValues | focusedFieldId | pdfFile | ...  │
└─────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Concern              | Choice                         | Reason                                          |
|----------------------|--------------------------------|-------------------------------------------------|
| Framework            | Next.js 14 (App Router)        | API routes needed for AI extraction             |
| Styling              | TailwindCSS + Shadcn/UI        | Rapid, consistent UI with accessible components |
| PDF Rendering        | react-pdf (pdfjs-dist)         | React-native API; widely supported              |
| State Management     | Zustand                        | Lightweight, minimal boilerplate                |
| Validation           | Zod                            | Schema-first, integrates with TypeScript        |
| Animations           | Framer Motion                  | Smooth field highlight + form transitions       |
| AI Extraction        | OpenAI GPT-4o Vision           | Best-in-class vision + structured JSON output   |
| File Upload          | react-dropzone                 | Simple drag-and-drop with MIME filtering        |

---

## Phase 1 — Project Scaffold

**Goal**: Runnable Next.js base with all dependencies installed.

### Steps
1. Bootstrap inside the workspace root:
   ```bash
   npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
   ```
2. Install runtime dependencies:
   ```bash
   npm install react-pdf pdfjs-dist zustand zod framer-motion openai react-dropzone
   ```
3. Install and init Shadcn/UI:
   ```bash
   npx shadcn-ui@latest init
   npx shadcn-ui@latest add button input checkbox select label badge skeleton tabs
   ```
4. Configure `next.config.ts` — webpack alias for the pdfjs worker (required for browser builds):
   ```ts
   webpack: (config) => {
     config.resolve.alias.canvas = false;
     return config;
   }
   ```
5. Create `.env.local` and `.env.example`:
   ```
   OPENAI_API_KEY=sk-...
   ```

---

## Phase 2 — Types & Schema

**Files**: `src/types/index.ts`, `src/lib/schema.ts`, `src/lib/mock-data.ts`

### TypeScript Interfaces (`src/types/index.ts`)

```ts
export type FieldType = "text" | "number" | "checkbox" | "select" | "date";

export interface BoundingBox {
  x: number;       // PDF points from left edge
  y: number;       // PDF points from bottom edge (PDF coordinate origin)
  width: number;
  height: number;
  page: number;    // 1-indexed
}

export interface FormFieldSchema {
  id: string;
  label: string;
  type: FieldType;
  value: string | number | boolean;
  options?: string[];   // for select fields
  required?: boolean;
  bbox: BoundingBox;
}

export interface ExtractionResult {
  fields: FormFieldSchema[];
  pdfDimensions: { width: number; height: number };
}
```

### Zod Validators (`src/lib/schema.ts`)
- `BoundingBoxSchema`, `FormFieldSchemaSchema`, `ExtractionResultSchema`
- Per-field refinements: required text non-empty, number finite, date valid ISO string

### Mock Bank Form Data (`src/lib/mock-data.ts`)
Pre-baked `ExtractionResult` for `public/sample-form.pdf` covering all 5 required field types:

| Field ID          | Label                  | Type       |
|-------------------|------------------------|------------|
| `account_number`  | Account Number         | text       |
| `account_balance` | Current Balance ($)    | number     |
| `joint_account`   | Joint Account Holder?  | checkbox   |
| `account_type`    | Account Type           | select     |
| `date_opened`     | Date Opened            | date       |
| `branch_name`     | Branch Name            | text       |

---

## Phase 3 — Zustand Store

**File**: `src/store/formStore.ts`

```ts
interface FormStore {
  // State
  fields: FormFieldSchema[];
  formValues: Record<string, string | number | boolean>;
  focusedFieldId: string | null;
  pdfFile: File | null;
  isExtracting: boolean;
  extractionError: string | null;

  // Actions
  setFields: (fields: FormFieldSchema[]) => void;
  setFieldValue: (id: string, value: string | number | boolean) => void;
  setFocusedField: (id: string | null) => void;
  setPdfFile: (file: File | null) => void;
  setExtracting: (val: boolean) => void;
  setExtractionError: (err: string | null) => void;
  resetForm: () => void;
}
```

Both panels subscribe to this store independently — no prop drilling, no context wrappers needed.

---

## Phase 4 — AI Extraction API Route

**File**: `src/app/api/extract-fields/route.ts`

### Flow
```
POST /api/extract-fields
  multipart/form-data { file: PDF }
       ↓
  pdfjs-dist (server) renders page 1 → base64 PNG
       ↓
  openai.chat.completions.create (gpt-4o, vision)
       ↓
  Structured JSON prompt → ExtractionResult
       ↓
  Zod safeParse → 200 OK | 422 validation error | 500 OpenAI error
```

### System Prompt Excerpt
```
You are a document analysis assistant. Given an image of a bank form,
return a JSON object matching this schema:
{ "fields": [{ "id", "label", "type", "value", "bbox": { "x","y","width","height","page" } }] }
Use PDF coordinate space (origin bottom-left, units in points).
Supported types: text | number | checkbox | select | date.
```

### Error Handling
- Missing `OPENAI_API_KEY` → return 503 with clear message
- Zod parse failure → return 422 with validation details
- Client always falls back to mock data on any non-200 response

---

## Phase 5 — PDF Viewer (Left Panel)

### `src/components/pdf-viewer/PDFViewer.tsx`
- `<Document>` wraps all pages; `onLoadSuccess` captures page count and dimensions
- Each `<Page>` is wrapped in a `relative`-positioned container for overlay stacking
- Subscribes to `focusedFieldId`; on change → `scrollIntoView({ behavior: "smooth" })` to the matching overlay ref
- Exposes `pageRefs: Map<number, HTMLDivElement>` internally for scroll targets

### `src/components/pdf-viewer/FieldOverlay.tsx`
- Props: `field: FormFieldSchema`, `pageHeight: number`, `scale: number`
- **Coordinate conversion** (PDF bottom-left → CSS top-left):
  ```
  cssTop    = (pageHeight - bbox.y - bbox.height) × scale
  cssLeft   = bbox.x × scale
  cssWidth  = bbox.width × scale
  cssHeight = bbox.height × scale
  ```
- Renders an absolutely positioned `<div>` over the PDF canvas
- When `field.id === focusedFieldId`:
  - Framer Motion `animate` → pulsing highlight ring + scale bump
  - Sibling overlays dim to 30% opacity (blur-surroundings interaction)
- On click → `setFocusedField(field.id)`

---

## Phase 6 — Dynamic Form (Right Panel)

### `src/components/dynamic-form/DynamicForm.tsx`
- Reads `fields` and `formValues` from Zustand
- Maps each field to `<FormField key={field.id} field={field} />`
- On submit: Zod `safeParse` against `formValues` → show inline errors or success toast
- "Reset" button calls `resetForm()`

### `src/components/dynamic-form/FormField.tsx`
- Switch on `field.type` → renders appropriate input component
- `onFocus` → `setFocusedField(field.id)`
- `onBlur` → `setFocusedField(null)`
- `onChange` → `setFieldValue(field.id, value)`
- Active state: highlighted border + label colour when `field.id === focusedFieldId`

### Field Type Components (`src/components/dynamic-form/fields/`)

| File              | Shadcn Component        | Notes                            |
|-------------------|-------------------------|----------------------------------|
| `TextField.tsx`   | `<Input type="text">`   | Standard string input            |
| `NumberField.tsx` | `<Input type="number">` | `step`, `min`, `max` from schema |
| `CheckboxField.tsx` | `<Checkbox>`          | Boolean toggle                   |
| `SelectField.tsx` | `<Select>`              | Populated from `field.options`   |
| `DateField.tsx`   | `<Input type="date">`   | ISO date string value            |

---

## Phase 7 — Layout & Orchestration

### `src/components/layout/SplitLayout.tsx`
```
grid-cols-[55%_45%]      ← desktop
grid-cols-1 + Tabs       ← mobile (PDF / Form tab switcher)
h-screen overflow-hidden  ← both panels scroll independently
```

### `src/app/page.tsx`
1. If no `pdfFile` in store → render upload zone:
   - `react-dropzone` accepting `application/pdf`
   - "Use Sample PDF" button bypasses upload and loads mock data
2. On file drop:
   - `setPdfFile(file)`, `setExtracting(true)`
   - `POST /api/extract-fields` with the file
   - On success: `setFields(result.fields)`, `setExtracting(false)`
   - On failure: `setExtractionError(...)`, fall back to `MOCK_EXTRACTION_RESULT`
3. If `fields.length > 0` → render `<SplitLayout>`
4. Show `<Skeleton>` panels while `isExtracting`

---

## Phase 8 — Bonus & Polish

| Feature                    | Implementation                                      |
|----------------------------|-----------------------------------------------------|
| Framer Motion highlights   | `AnimatePresence` + `motion.div` on `FieldOverlay`  |
| Form entry animation       | `motion.div` with `layout` prop on each `FormField` |
| Zod inline validation      | Per-field error messages on submit attempt          |
| Responsive mobile layout   | Shadcn `<Tabs>` switching between PDF and Form view |
| Dark mode                  | Tailwind `dark:` classes + `next-themes`            |
| Toast feedback             | Shadcn `<Sonner>` for extraction success/error      |

---

## Phase 9 — README & Deployment

### README Contents
- Prerequisites and setup instructions (`npm install`, `.env.local` setup)
- How to run locally (`npm run dev`)
- How to use the sample PDF (no API key required)
- Approach explanation: split-panel sync, coordinate conversion strategy
- State management strategy (Zustand rationale)
- How real AI extraction from scanned forms would work (OCR pipeline note)

### Deployment (Vercel)
```bash
vercel deploy
```
- Set `OPENAI_API_KEY` in Vercel dashboard → Environment Variables
- pdfjs worker served from `/public/` via `next.config.ts` copy step

---

## File Structure

```
pdf-form-intelligence/
├── public/
│   └── sample-form.pdf               # Sample bank form for demo
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                  # Upload zone + orchestration
│   │   └── api/
│   │       └── extract-fields/
│   │           └── route.ts          # OpenAI Vision extraction
│   ├── components/
│   │   ├── layout/
│   │   │   └── SplitLayout.tsx       # CSS Grid split panel
│   │   ├── pdf-viewer/
│   │   │   ├── PDFViewer.tsx         # react-pdf Document + Page
│   │   │   └── FieldOverlay.tsx      # Bounding box overlays
│   │   └── dynamic-form/
│   │       ├── DynamicForm.tsx       # Form container + submit
│   │       ├── FormField.tsx         # Field router + focus sync
│   │       └── fields/
│   │           ├── TextField.tsx
│   │           ├── NumberField.tsx
│   │           ├── CheckboxField.tsx
│   │           ├── SelectField.tsx
│   │           └── DateField.tsx
│   ├── store/
│   │   └── formStore.ts              # Zustand store
│   ├── lib/
│   │   ├── schema.ts                 # Zod validators
│   │   └── mock-data.ts              # Fallback extraction result
│   └── types/
│       └── index.ts                  # Shared TypeScript interfaces
├── .env.example
├── next.config.ts
├── tailwind.config.ts
└── README.md
```

---

## Verification Checklist

- [ ] `npm run dev` starts without errors
- [ ] PDF upload calls `/api/extract-fields` and renders a schema-driven form
- [ ] "Use Sample PDF" works without an OpenAI API key (mock data path)
- [ ] All 5+ field types render and bind correctly to Zustand state
- [ ] Focusing a form field scrolls and highlights the matching PDF region
- [ ] Sibling PDF overlays dim when a field is focused
- [ ] Form submit shows Zod validation errors for empty required fields
- [ ] Responsive layout works at 375px mobile viewport
- [ ] Dark mode renders correctly

---

## Key Design Decisions

| Decision                        | Rationale                                                               |
|---------------------------------|-------------------------------------------------------------------------|
| Next.js over plain React        | API routes required for server-side OpenAI calls (keep key server-side) |
| Zustand over Redux              | Lower boilerplate; sufficient for this scope; no reducer ceremony        |
| Mock data as primary fallback   | Full demo without an OpenAI key; real extraction is opt-in              |
| PDF coordinate conversion       | PDF uses bottom-left origin; must invert Y axis when mapping to CSS     |
| Bounding boxes from GPT-4o      | Returns approximate PDF-point coords; stored and scaled at render time  |
| react-pdf over raw pdf.js       | Higher-level React API; page dimensions available in `onLoadSuccess`    |
| Excluded                        | Multi-page form editing, persistence backend, user authentication       |

---

## Notes on Real AI Extraction (Scanned Forms)

For production-grade extraction from scanned (non-digital) PDFs:
1. **OCR first** — run Tesseract or AWS Textract to get text + bounding boxes in pixel space
2. **Coordinate normalisation** — convert pixel coordinates to PDF points using DPI (`points = pixels × 72 / dpi`)
3. **Field classification** — pass OCR output + form image to GPT-4o to classify field types and infer values
4. **Confidence scoring** — expose low-confidence fields visually so users can correct them
5. **Human-in-the-loop** — editable form fields serve as the correction interface (already built)
