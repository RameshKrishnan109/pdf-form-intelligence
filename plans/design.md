# FormSync AI — Design System

## Brand & Personality

**Product name:** FormSync AI  
**Category:** High-trust fintech / document intelligence  
**Personality:** Authoritative, systematic, and highly efficient — balancing institutional banking stability with AI-driven precision.  
**Visual style:** Corporate / Modern with Minimalism leanings. Purposeful whitespace reduces cognitive load during complex data-verification tasks.  
**Emotional goal:** "Effortless accuracy" — users feel confident that sensitive financial data is handled with surgical precision.

---

## Color Palette

All tokens are defined as Tailwind theme extensions and used via semantic class names (e.g. `bg-primary`, `text-on-surface-variant`).

### Core Roles

| Token | Hex | Usage |
|---|---|---|
| `primary` | `#00071b` | Deep Navy — structural elements, headers, primary text |
| `on-primary` | `#ffffff` | Text/icons on primary surfaces |
| `primary-container` | `#0f1f3d` | Elevated primary surfaces (nav bar bg, active buttons) |
| `on-primary-container` | `#7887ab` | Muted text on primary-container |
| `secondary` | `#0051d5` | Bright Blue — links, hover accents |
| `secondary-container` | `#316bf3` | Interactive blue — focus borders, active states, CTA |
| `on-secondary-container` | `#fefcff` | Text on secondary-container |
| `secondary-fixed` | `#dbe1ff` | Soft blue wash — field highlight background |
| `background` | `#fbf8fc` | App-level background |
| `surface` | `#fbf8fc` | Default surface |
| `surface-container-lowest` | `#ffffff` | Cards, input fields, highest-contrast content areas |
| `surface-container-low` | `#f5f3f6` | Toolbar, sidebar tray |
| `surface-container` | `#efedf0` | Mid-level containers |
| `surface-container-high` | `#eae7ea` | Confidence badge bg |
| `surface-container-highest` | `#e4e2e5` | Dense container surfaces |
| `surface-bright` | `#fbf8fc` | Scrollable field panel background |
| `surface-variant` | `#e4e2e5` | Section dividers |
| `on-surface` | `#1b1b1e` | Primary text on light surfaces |
| `on-surface-variant` | `#45474e` | Secondary/muted text |
| `outline` | `#75777e` | Form field labels, borders |
| `outline-variant` | `#c5c6ce` | Subtle dividers, input borders |
| `error` | `#ba1a1a` | Validation errors |
| `error-container` | `#ffdad6` | Error background tint |
| `tertiary` | `#050809` | Near-black for high-contrast use |

### Semantic Highlights (interaction states)

| Purpose | Implementation |
|---|---|
| Normal field highlight in PDF | `bg-secondary-fixed/20` overlay |
| Active/focused field in PDF | `border-secondary-container` + `bg-secondary-fixed/30` + `shadow-[0_0_0_2px_rgba(49,107,243,0.2)]` |
| Active field in right panel | `bg-secondary-fixed/10` border + `border-secondary-container` + left accent bar `bg-secondary-container` |
| Confidence tooltip bg | `bg-primary-container text-on-primary` |
| Status chip (Ready) | `bg-surface-variant text-on-surface-variant` |

---

## Typography

Dual-font strategy: **IBM Plex Sans** for structured headlines, **Inter** for all UI and body text, **JetBrains Mono** for data/code output.

| Token | Family | Size | Weight | Line Height | Letter Spacing |
|---|---|---|---|---|---|
| `display-lg` | IBM Plex Sans | 48px | 600 | 1.2 | −0.02em |
| `headline-lg` | IBM Plex Sans | 32px | 600 | 1.25 | — |
| `headline-lg-mobile` | IBM Plex Sans | 24px | 600 | 1.3 | — |
| `headline-md` | IBM Plex Sans | 24px | 500 | 1.4 | — |
| `headline-sm` | IBM Plex Sans | 20px | 500 | 1.4 | — |
| `body-lg` | Inter | 18px | 400 | 1.6 | — |
| `body-md` | Inter | 16px | 400 | 1.5 | — |
| `body-sm` | Inter | 14px | 400 | 1.5 | — |
| `label-md` | Inter | 14px | 600 | 1 | 0.05em |
| `label-sm` | Inter | 12px | 500 | 1 | — |
| `code-md` | JetBrains Mono | 14px | 400 | 1.5 | — |

**Rules:**
- Use `label-md` for section titles and table headers (creates a clear scan-path).
- Use `code-md` for all extracted field values, OCR output, and financial figures.
- Use `headline-sm` for in-panel section headings.

---

## Spacing

Base unit: **8px**. All spacing is a multiple of this base.

| Token | Value | Usage |
|---|---|---|
| `stack-xs` | 4px | Tight gaps between label and badge |
| `stack-sm` | 8px | Between icon and text in buttons |
| `stack-md` | 16px | Internal card padding, between form rows |
| `gutter` | 24px | Column gutters, panel padding |
| `stack-lg` | 32px | Between section groups |
| `margin-desktop` | 40px | Page-level horizontal margin |
| `margin-mobile` | 16px | Mobile horizontal margin |
| `container-max` | 1440px | Maximum layout width |

---

## Border Radius

| Token | Value | Usage |
|---|---|---|
| `rounded-sm` | 0.25rem (4px) | Checkboxes, status chips/tags |
| `rounded` (default) | 0.5rem (8px) | Buttons, input fields, tooltips, cards |
| `rounded-md` | 0.75rem (12px) | Input fields in the data panel |
| `rounded-lg` | 1rem (16px) | Modals, large containers, action buttons |
| `rounded-xl` | 1.5rem (24px) | Large decorative surfaces |
| `rounded-full` | 9999px | Avatar, pill badges |

**Focus rings:** Follow the same border-radius as the element with a 2px offset ring.

---

## Elevation & Depth

The system avoids heavy shadows in favour of outline-first with selective ambient shadows.

| Level | Background | Border | Shadow | Used For |
|---|---|---|---|---|
| 0 — Base | `surface-container-low` (`#f5f3f6`) | — | none | App background, toolbars |
| 1 — Cards | `surface-container-lowest` (`#ffffff`) | 1px `outline-variant` | none | Content cards, input fields |
| 2 — Floating | `#ffffff` | 1px `outline-variant` | `0px 4px 12px rgba(15,31,61,0.08)` | Hovered cards, dropdowns, PDF doc shadow |
| Active State | `secondary-fixed/10` wash | `secondary-container` | `0 0 0 2px rgba(49,107,243,0.2)` | Focused field (right panel) |

Use **tonal layering** (Soft Blue wash `secondary-fixed`) for active sidebar items instead of increasing elevation.

---

## Layout & Grid

### Application Shell

```
┌────────────────────── TopNavBar (h-16, 64px) ──────────────────────┐
│                                                                      │
├──────────── Left Panel (flex-1) ──────┬── Right Panel (480px) ──────┤
│  Toolbar (h-12, 48px)                 │  Header (shrink-0)           │
│  ─────────────────────────────────── │  ─────────────────────────── │
│  PDF Canvas (flex-1, overflow-auto)   │  Fields List (flex-1, scroll)│
│                                       │  ─────────────────────────── │
│  Page Nav Footer (h-12, 48px)         │  Action Footer (shrink-0)    │
└───────────────────────────────────────┴──────────────────────────────┘
```

- **Desktop grid:** 12-column, 24px gutters, centred within 1440px max-width.
- **Mobile grid:** 4-column fluid, 16px margins.
- **Split view:** Left panel is `flex-1` (takes remaining space); right panel is **fixed 480px**.
- The split view bypasses standard margins to maximise workspace.

---

## Icons

**Library:** Google Material Symbols Outlined  
**Weight variation:** `wght 400`, `FILL 0`, `GRAD 0`, `opsz 24` (default)  
**Filled variant:** Add class `filled` to set `FILL 1` for active/selected states.  
**Size in context:** Typically `text-[18px]` inside buttons, `text-[20px]` in toolbars, `text-[16px]` for inline row actions, `text-[24px]` for panel headers.

Key icons used:

| Icon | Ligature | Context |
|---|---|---|
| Upload | `upload_file` | Top nav Upload PDF button |
| Settings | `settings` | Top nav settings |
| Zoom Out | `zoom_out` | PDF toolbar |
| Zoom In | `zoom_in` | PDF toolbar |
| Rotate | `rotate_right` | PDF toolbar |
| Prev page | `chevron_left` | PDF page nav |
| Next page | `chevron_right` | PDF page nav |
| AI sparkle | `auto_awesome` | Extracted Data panel header |
| Locate | `my_location` | Locate field in document |
| Export | `data_object` | Export JSON button |
| Validate | `fact_check` | Validate Form button |
| Detected | `check_circle` | Field detected tooltip |

---

## Components

### Top Navigation Bar

```
bg-surface  |  h-16  |  border-b border-outline-variant  |  px-margin-desktop  |  z-50
```

- **Left:** Product name — `font-headline-md font-bold text-primary tracking-tight`
- **Right:** Upload PDF button (primary), Settings icon button (`rounded-full`), Avatar (`rounded-full w-10 h-10`)

**Upload PDF button:**  
`bg-primary-container text-on-primary hover:bg-surface-tint  |  px-4 py-2 rounded-lg  |  font-label-md`

**Settings / Avatar buttons:**  
`w-10 h-10 rounded-full border border-outline-variant hover:bg-surface-container-low`

---

### Document Viewer Panel (Left)

**Toolbar:**  
`h-12  |  border-b border-outline-variant  |  bg-surface-container-low  |  px-4`

- Filename: `font-label-md text-on-surface-variant`
- Status chip: `bg-surface-variant text-on-surface-variant  |  px-2 py-1 rounded text-[10px] font-label-sm uppercase tracking-wider`
- Zoom controls: `p-1.5 hover:bg-surface-container rounded transition-colors  |  font-code-md` for percentage display

**PDF Canvas:**  
`bg-surface p-8 flex justify-center items-start overflow-auto`

**PDF Document Mock:**  
`w-[800px] min-h-[1056px] bg-white border border-outline-variant p-12  |  shadow-[0px_4px_12px_rgba(15,31,61,0.08)]`

- Form title: `font-headline-lg text-primary-container  |  border-b-2 border-primary-container pb-4 mb-8`
- Section heading: `font-headline-sm text-primary  |  bg-surface-container-low p-2`
- Field label: `font-label-sm text-label-sm text-outline`
- Field value: `font-code-md text-on-surface  |  border-b border-outline border-dashed pb-1`

**Field Highlight States:**

| State | Overlay class |
|---|---|
| Detected (normal) | `bg-secondary-fixed/20 rounded -m-1 p-1` |
| Active/focused | `border-2 border-secondary-container bg-secondary-fixed/30 rounded -m-1 p-1 shadow-[0_0_0_2px_rgba(49,107,243,0.2)]` |

**Active Field Tooltip:**  
`absolute -top-8 right-0  |  bg-primary-container text-on-primary  |  px-2 py-1 rounded text-xs font-label-sm  |  shadow-md z-10`  
Arrow: `absolute -bottom-1 right-4 w-2 h-2 bg-primary-container rotate-45`

**Page Navigation Footer:**  
`h-12 border-t border-outline-variant bg-surface-container-lowest flex items-center justify-center gap-4`

---

### Extracted Data Panel (Right)

Width: **480px** fixed. `bg-surface-container-lowest flex flex-col  |  shadow-[-4px_0_12px_rgba(15,31,61,0.03)]`

**Panel Header:**  
`p-6 border-b border-outline-variant bg-surface-container-lowest`

- Title: `font-headline-md text-primary-container  |  flex items-center gap-2`
- AI icon: `text-secondary-container text-[24px]`
- Confidence badge: `bg-surface-container-high text-on-surface-variant  |  px-2 py-1 rounded text-[10px] font-label-sm uppercase tracking-wider`
- Subtitle: `font-body-sm text-on-surface-variant`

**Scrollable Fields Area:**  
`flex-1 overflow-y-auto p-6 space-y-8 bg-surface-bright`

**Section Group Header:**  
`font-label-md text-primary uppercase tracking-wider mb-4 border-b border-surface-variant pb-2`

**Field Row (default):**

```
<div class="group">
  label row: flex justify-between items-center mb-1
    label: font-label-sm text-on-surface-variant
    actions (opacity-0 group-hover:opacity-100 transition-opacity):
      match %: text-[10px] text-outline font-code-md
      locate button: text-secondary-container hover:text-primary-container p-1
  input: w-full bg-surface-container-lowest border border-outline-variant rounded-md
         px-3 py-2 font-code-md text-on-surface
         focus:border-secondary-container focus:ring-2 focus:ring-secondary-fixed
```

**Field Row (active/focused):**

```
position: relative with -left-6 left accent bar: w-1 bg-secondary-container rounded-r-full
label: text-secondary-container font-semibold
match %: text-secondary-container font-semibold (always visible, not hover-gated)
locate button: bg-secondary-fixed rounded (filled bg)
input: bg-secondary-fixed/10 border-secondary-container rounded-md
       shadow-[0_0_0_2px_rgba(49,107,243,0.2)]
```

**Error helper text:**  
`text-error font-label-sm text-[10px] mt-1` (conditionally shown)

---

### Action Footer (Right Panel)

`p-6 border-t border-outline-variant bg-surface-container-lowest  |  flex gap-4`

| Button | Style |
|---|---|
| Export JSON (secondary) | `flex-1 bg-surface-container-lowest border border-outline-variant text-primary-container hover:bg-surface-container-low  |  py-2.5 rounded-lg font-label-md` |
| Validate Form (primary) | `flex-1 bg-primary-container text-on-primary hover:bg-surface-tint  |  py-2.5 rounded-lg font-label-md` |

---

## Interaction & Motion

| Interaction | Implementation |
|---|---|
| Button hover | `transition-colors` (150ms default Tailwind) |
| Row action reveal | `opacity-0 group-hover:opacity-100 transition-opacity` |
| Input focus | `focus:border-secondary-container focus:ring-2 focus:ring-secondary-fixed focus:outline-none transition-shadow` |
| Toolbar icon hover | `hover:bg-surface-container rounded transition-colors` |
| Zoom control hover | `hover:bg-surface-container rounded transition-colors` |

All transitions should feel instant-to-snappy (100–200ms). No decorative animations.

---

## Responsive Behaviour

| Breakpoint | Layout |
|---|---|
| Desktop (≥1024px) | Full split view — left panel `flex-1`, right panel fixed 480px |
| Mobile (<1024px) | Single column; headline font switches to `headline-lg-mobile` (24px) |

---

## Fonts — Google Fonts Import

```html
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet"/>
```

---

## Implementation Notes

1. **Tailwind config** — All tokens above must be registered as `theme.extend` overrides. The `colors`, `borderRadius`, `spacing`, `fontFamily`, and `fontSize` keys are all custom.
2. **Material Symbols** — Load via Google Fonts CDN with `wght,FILL` variable axes. Use `font-variation-settings` to switch fill.
3. **Code font for data** — Always use `font-code-md` class (JetBrains Mono 14px) for extracted field values, not body text, to ensure character alignment for financial data.
4. **No decorative shadows on base surfaces** — Only apply the Level 2 ambient shadow to floating/hovered elements and the PDF document card.
5. **Active field linking** — When a field in the right panel is active, the corresponding region in the PDF viewer should show the "active" highlight overlay and tooltip simultaneously. This bidirectional linking is the core UX mechanic.
