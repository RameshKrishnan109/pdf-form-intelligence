# PDF Form Intelligence

An AI-powered Next.js application that extracts fillable fields from uploaded PDF forms and renders a synchronized split-panel UI: PDF viewer with bounding-box overlays on the left, dynamic form on the right.

---

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
git clone <repo-url> && cd pdf-form-intelligence
npm install
```

### Environment Variables

```bash
cp .env.example .env.local
```

Add your OpenAI key:

```
OPENAI_API_KEY=sk-...
```

### Running

```bash
npm run dev
```

Open http://localhost:3000. Upload a PDF form and the AI will extract its fields.

### Build for Production

```bash
npm run build && npm start
```

---

## Approach

The app is structured around a **split-panel layout** that keeps two synchronized views:

1. **PDF Viewer (left)** — Renders the uploaded PDF using `react-pdf` (pdfjs-dist) and overlays interactive bounding boxes on detected fields.
2. **Dynamic Form (right)** — Generates form inputs from the extracted field schema. Focusing a field highlights its corresponding region on the PDF and vice versa.

### Extraction Pipeline

When a user uploads a PDF:

1. The client sends the PDF file to `POST /api/extract-fields`.
2. The server converts the PDF to base64 and sends it directly to GPT-4o-mini with file type (`data:application/pdf;base64,...`).
3. GPT-4o-mini analyzes the PDF with a structured prompt to extract field metadata (label, type, value, bounding box coordinates).
4. The response is validated with **Zod** (`ExtractionResultSchema`). On failure, an error is shown to the user.

### Coordinate Mapping

Bounding boxes use **normalized coordinates** (fractions of page dimensions) with a **top-left origin**:

- `x=0.0` → left edge of page, `x=1.0` → right edge
- `y=0.0` → top edge of page, `y=1.0` → bottom edge
- `width` and `height` are also fractions (0.0–1.0)

The overlay layer converts normalized coordinates to CSS pixels:

```
cssLeft = bbox.x * containerWidth
cssTop  = bbox.y * containerHeight
cssWidth = bbox.width * containerWidth
cssHeight = bbox.height * containerHeight
```

### Technology Choices

| Concern | Choice | Rationale |
|---|---|---|
| Framework | Next.js 16 App Router | Server components, API routes in one project |
| Styling | TailwindCSS + Shadcn/UI | Rapid UI development with consistent design tokens |
| PDF rendering | react-pdf (pdfjs-dist) | Mature, page-level rendering with canvas/SVG |
| State | Zustand | Minimal boilerplate, fine-grained subscriptions |
| Validation | Zod | Runtime schema validation for AI responses |
| Animations | Framer Motion | Declarative layout animations for overlays |
| AI | OpenAI GPT-4o-mini | Fast, cost-effective multimodal model with native PDF support |

---

## State Management Strategy

State is managed with **Zustand** in a single flat store (`src/store/formStore.ts`).

### Why Zustand

- **No providers or context wrappers** — any component can subscribe with a single hook.
- **Selective subscriptions** — components re-render only when their slice changes (e.g., the overlay only subscribes to `focusedFieldId`).
- **Minimal boilerplate** — a single `create()` call defines the entire store; no reducers, actions, or dispatchers.

### Store Shape

```ts
interface FormStore {
  fields: FormFieldSchema[];       // extracted field definitions
  formValues: Record<string, any>; // current form input values
  focusedFieldId: string | null;   // bidirectional focus sync
  pdfFile: File | null;            // uploaded file reference
  isExtracting: boolean;           // loading state
  extractionError: string | null;  // error feedback
}
```

### Data Flow

```
Upload → API call (isExtracting=true)
  → setFields(fields)  // populates fields + initial formValues
  → User edits form    // setFieldValue(id, value)
  → User clicks field  // setFocusedField(id) → overlay highlights
  → User clicks overlay // setFocusedField(id) → form scrolls to field
```

This keeps the PDF viewer and form perfectly in sync without prop drilling or event buses.

---

## Handling Real AI-Based Field Extraction from Scanned Forms

The current implementation targets **digitally-created PDFs** where text is selectable. For **scanned/image-based forms**, a production system would layer additional stages:

### 1. OCR Pre-processing

Use a dedicated OCR engine (e.g., Google Cloud Document AI, AWS Textract, or Tesseract) to extract text regions with spatial coordinates before sending to the LLM. This provides higher-fidelity bounding boxes than asking a vision model to estimate them.

### 2. Layout Analysis

Apply a document layout model (LayoutLMv3, Donut, or similar) to classify regions as headers, labels, input areas, checkboxes, and tables. This structural understanding improves field-label pairing accuracy.

### 3. Multi-page Support

Extend the pipeline to process all pages — render each page, run OCR/layout analysis, then merge results into a unified field list with `page` indices.

### 4. Confidence Scores & Human-in-the-Loop

Return confidence scores per field. Below a threshold, flag the field for human review in the UI (e.g., yellow highlight + "Verify" badge).

### 5. Fine-tuned Models

For domain-specific forms (bank applications, tax forms, medical intake), fine-tune a smaller model on labelled examples to reduce cost and latency while improving accuracy on the specific form family.

### 6. Caching & Deduplication

Hash uploaded PDFs and cache extraction results. Many organisations re-use identical blank form templates — serve cached results instantly for known templates.

---

## Deployment

```bash
vercel deploy
# Set OPENAI_API_KEY in Vercel → Settings → Environment Variables
```
