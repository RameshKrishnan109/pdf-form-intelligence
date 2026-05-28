# FormSync AI — Design Implementation Plan

> Companion to `design.md`. Documents the gap between the current codebase and the design spec, and the ordered steps to close those gaps.

---

## Summary

The color palette, layout shell, and component structure are ~90% aligned with `design.md`. The primary gaps are:

1. **Typography utility classes are never defined** — components use raw Tailwind classes that miss the critical `letter-spacing: 0.05em` required by `font-label-md`.
2. **Font-weight mismatches** on chips, badges, and labels (`font-semibold` / 600 used where the design specifies 500).
3. **Minor semantic token substitutions** — a handful of components use raw size/weight classes instead of the design's semantic token names.

No layout structure, color token, or feature changes are required.

---

## Gap Analysis

### A — globals.css: Missing typography `@utility` classes

`design.md` defines nine semantic typography tokens (e.g. `font-headline-md`, `font-label-md`, `font-code-md`). None are implemented as Tailwind utilities. Components use ad-hoc raw classes instead.

**Critical consequence**: `font-label-md` must carry `letter-spacing: 0.05em`. Every element that should use it — all primary/secondary buttons, section group headers, and the toolbar filename — is currently missing this spacing.

Token definitions required:

| Token | Family | Size | Weight | Line Height | Letter Spacing |
|---|---|---|---|---|---|
| `font-headline-lg` | IBM Plex Sans | 32px | 600 | 1.25 | — |
| `font-headline-md` | IBM Plex Sans | 24px | 500 | 1.4 | — |
| `font-headline-sm` | IBM Plex Sans | 20px | 500 | 1.4 | — |
| `font-label-md` | Inter | 14px | 600 | 1 | **0.05em** |
| `font-label-sm` | Inter | 12px | 500 | 1 | — |
| `font-body-lg` | Inter | 18px | 400 | 1.6 | — |
| `font-body-md` | Inter | 16px | 400 | 1.5 | — |
| `font-body-sm` | Inter | 14px | 400 | 1.5 | — |
| `font-code-md` | JetBrains Mono | 14px | 400 | 1.5 | — |

---

### B — `src/app/page.tsx` (Header + Upload state)

| Element | Current classes | Design spec | Delta |
|---|---|---|---|
| Header title | `font-heading text-2xl` + inline `fontWeight: 700` | `font-headline-md font-bold` | Replace with token + `font-bold` override |
| Upload PDF button | `font-semibold text-sm` | `font-label-md` | Missing `letter-spacing: 0.05em` |
| Upload area title | `font-heading text-lg` + inline weight | `font-headline-sm` | Replace with token |
| "Try sample" button | `font-semibold text-sm` | `font-label-md` | Missing `letter-spacing: 0.05em` |

---

### C — `src/components/dynamic-form/DynamicForm.tsx` (Right panel)

| Element | Current classes | Design spec | Delta |
|---|---|---|---|
| Panel header title | `font-heading text-2xl` + inline `fontWeight: 500` | `font-headline-md` | Replace with token; drop inline style |
| Confidence badge | `font-semibold` (600) | `font-label-sm` (500) | Weight 600 → 500 |
| Subtitle | `text-sm` | `font-body-sm` | Replace with token |
| Section group header | `font-semibold text-sm` | `font-label-md` | Missing `letter-spacing: 0.05em` |
| Export JSON button | `font-semibold text-sm` | `font-label-md` | Missing `letter-spacing: 0.05em` |
| Validate Form button | `font-semibold text-sm` | `font-label-md` | Missing `letter-spacing: 0.05em` |

---

### D — `src/components/pdf-viewer/PDFViewer.tsx` (Left panel)

| Element | Current classes | Design spec | Delta |
|---|---|---|---|
| Toolbar filename | `font-semibold text-sm` | `font-label-md` | Missing `letter-spacing: 0.05em` |
| Status chip | `font-semibold` (600) | `font-label-sm` (500) | Weight 600 → 500 |
| Zoom percentage | `font-mono text-sm` | `font-code-md` | Semantic substitution (family identical) |
| Page nav indicator | `font-medium text-xs` | `font-label-sm` | Semantic substitution (identical output) |

---

### E — `src/components/dynamic-form/FormField.tsx`

| Element | Current classes | Design spec | Delta |
|---|---|---|---|
| Label (default) | `text-xs font-medium` | `font-label-sm` | Replace with token |
| Label (focused) | `text-xs font-medium font-semibold` | `font-label-sm font-semibold` | Replace size+weight with token |
| Confidence score | `text-[10px] font-mono` | `text-[10px] font-code-md` | Semantic substitution (`text-[10px]` overrides code-md size) |

---

### F — `src/components/dynamic-form/fields/CheckboxField.tsx`

| Element | Current | Design spec | Delta |
|---|---|---|---|
| Label text | `text-sm` (14px) | `font-label-sm` (12px) | **Visible size change**: 14px → 12px |

---

### G — `src/components/pdf-viewer/FieldOverlay.tsx`

| Element | Current | Design spec | Delta |
|---|---|---|---|
| Tooltip text | `text-xs font-medium` | `font-label-sm` | Semantic substitution (identical output) |

---

## Implementation Steps

Changes are ordered: Phase 1 defines the utilities; Phase 2 applies them. Phase 2 steps are independent of each other.

### Phase 1 — Define typography utilities (blocks Phase 2)

**File: `src/app/globals.css`**

Add nine `@utility` blocks after the `.material-symbols-outlined` rule. Each utility sets `font-family`, `font-size`, `font-weight`, and `line-height` (plus `letter-spacing` for `font-label-md`). Use `var(--font-heading)`, `var(--font-sans)`, `var(--font-mono)` which are already registered in `@theme inline`.

```css
@utility font-headline-lg {
  font-family: var(--font-heading);
  font-size: 2rem;
  font-weight: 600;
  line-height: 1.25;
}

@utility font-headline-md {
  font-family: var(--font-heading);
  font-size: 1.5rem;
  font-weight: 500;
  line-height: 1.4;
}

@utility font-headline-sm {
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: 500;
  line-height: 1.4;
}

@utility font-label-md {
  font-family: var(--font-sans);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.05em;
}

@utility font-label-sm {
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1;
}

@utility font-body-lg {
  font-family: var(--font-sans);
  font-size: 1.125rem;
  font-weight: 400;
  line-height: 1.6;
}

@utility font-body-md {
  font-family: var(--font-sans);
  font-size: 1rem;
  font-weight: 400;
  line-height: 1.5;
}

@utility font-body-sm {
  font-family: var(--font-sans);
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1.5;
}

@utility font-code-md {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1.5;
}
```

> **Note on weight overrides**: `font-headline-md` sets `font-weight: 500`. When the design additionally specifies `font-bold` (e.g. the header title), `font-bold` appears as a separate utility class and overrides the weight to 700. This composability is intentional.

---

### Phase 2 — Apply tokens (steps 2–7 are independent)

#### Step 2 — `src/app/page.tsx`

- Header title: replace `font-heading text-2xl` + inline style → `font-headline-md font-bold`
- Upload PDF button: replace `font-semibold text-sm` → `font-label-md`
- Upload area heading: replace `font-heading text-lg` + inline style → `font-headline-sm`
- "Try sample" button: replace `font-semibold text-sm` → `font-label-md`

#### Step 3 — `src/components/dynamic-form/DynamicForm.tsx`

- Panel header `<h2>`: replace `font-heading text-2xl` + inline `fontWeight: 500` → `font-headline-md` (drop inline style)
- Confidence badge `<span>`: replace `font-semibold` → `font-label-sm`
- Subtitle `<p>`: replace `text-sm` → `font-body-sm`
- Section group `<h3>`: replace `font-semibold text-sm` → `font-label-md`
- Export JSON `<button>`: replace `font-semibold text-sm` → `font-label-md`
- Validate Form `<button>`: replace `font-semibold text-sm` → `font-label-md`

#### Step 4 — `src/components/pdf-viewer/PDFViewer.tsx`

- Filename `<span>`: replace `font-semibold text-sm` → `font-label-md`
- Status chip `<span>`: replace `font-semibold` → `font-label-sm`
- Zoom `<span>`: replace `font-mono text-sm` → `font-code-md`
- Page indicator `<span>`: replace `font-medium text-xs` → `font-label-sm`

#### Step 5 — `src/components/dynamic-form/FormField.tsx`

- Label (default state): replace `text-xs font-medium` → `font-label-sm`
- Label (focused state): replace `text-xs font-medium font-semibold` → `font-label-sm font-semibold`
- Confidence score: replace `text-[10px] font-mono` → `text-[10px] font-code-md`

#### Step 6 — `src/components/dynamic-form/fields/CheckboxField.tsx`

- Label text: replace `text-sm` → `font-label-sm`

#### Step 7 — `src/components/pdf-viewer/FieldOverlay.tsx`

- Tooltip: replace `text-xs font-medium` → `font-label-sm`

---

## Verification Checklist

After all steps are applied:

- [ ] **Letter-spacing visible on buttons** — "Upload PDF", "Export JSON", "Validate Form" labels should have slightly wider spacing than body text.
- [ ] **Section group header spacing** — "Extracted Fields" header in the right panel should also show wider letter-spacing.
- [ ] **Chips are medium-weight** — status chip ("Ready") and confidence badge ("CONFIDENCE: HIGH") should not appear bold.
- [ ] **Checkbox label is 12px** — noticeably smaller than before (was 14px).
- [ ] **Data inputs use monospace** — all text/number/date/select inputs render in JetBrains Mono (unchanged; verify not broken).
- [ ] **No layout shifts** — changing font tokens should not affect panel widths, heights, or overlay positions.
- [ ] `npm run build` passes with no type or lint errors.

---

## Out of Scope

| Item | Reason |
|---|---|
| PDF document card `w-[800px] min-h-[1056px] p-12` from design.md | Those dimensions target the static HTML mock in `design.md`. The live viewer uses react-pdf at computed scale — fixed dimensions would break responsive zoom. |
| Color token values | All `--color-fs-*` hex values already match the design palette exactly. |
| Layout structure | `SplitLayout` panel widths, toolbar heights, and grid structure already match the spec. |
| FieldOverlay overlay `rgba()` values | Hardcoded `rgba(219,225,255,0.2)` is the exact computed equivalent of `secondary-fixed/20`. Functionally identical. |
| New features or components | No additions; only token application on existing elements. |
