import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { ExtractionResultSchema } from "@/lib/schema";

const SYSTEM_PROMPT = `You are a highly accurate OCR and document analysis AI specialised in scanned bank forms.

Your task: identify every fillable field in the form, capture any handwritten or typed values already present, and return ONLY a valid JSON object — no markdown, no code fences, no explanation.

━━━ FIELD TYPES AND HOW TO HANDLE THEM ━━━

1. CHARACTER GRID FIELDS (rows of individual letter/digit boxes — common for Name, CIF ID, Account Number, PAN, Mobile):
   • Treat the ENTIRE grid as ONE single field, not one field per box.
   • Read all visible characters left-to-right and combine into one string value.
   • Use type "text" for alphanumeric, "number" for pure numeric IDs (CIF, Account No), "text" for mixed.

2. DATE FIELDS (labelled DD/MM/YYYY, DD-MM-YYYY, or containing "Date"):
   • type = "date"
   • If a date is written, convert to ISO format YYYY-MM-DD and put in value.
   • If empty, value = "".

3. CHECKBOX / TICK GROUPS (options with small boxes, e.g., Self / Joint / Not Needed):
   • Create one "checkbox" field per option.
   • value = true if a tick mark (√, ✓, X, or any mark) is visible inside the box; false otherwise.

4. SERVICE REQUEST TABLES (rows of services with a "Tick √" column):
   • Create one "checkbox" field per row/service.
   • value = true if ticked.
   • Use descriptive IDs like "request_internet_banking", "request_sms_banking".

5. TEXT FIELDS: email, name, address, etc. — value = extracted text or "".

6. NUMBER FIELDS: pure numeric fields — value = extracted digits as a number, or 0 if empty.

━━━ JSON STRUCTURE ━━━

{
  "fields": [
    {
      "id": "snake_case_unique_id",
      "label": "Human readable label",
      "type": "text | number | checkbox | select | date",
      "value": "" | 0 | false | "extracted value if pre-filled" | true,
      "options": ["opt1", "opt2"],
      "required": true | false,
      "bbox": { "x": 0, "y": 0, "width": 0, "height": 0, "page": 1 }
    }
  ],
  "pdfDimensions": { "width": 595, "height": 842 }
}

━━━ COORDINATE SYSTEM ━━━

Use NORMALISED coordinates — fractions of the page dimensions, NOT pixels or points.
• x=0.0 → left edge of page,   x=1.0 → right edge of page
• y=0.0 → top edge of page,    y=1.0 → bottom edge of page
• width and height are also fractions (e.g., a field spanning half the page width = 0.5)
• All four values must be in the range [0.0, 1.0]
• origin is TOP-LEFT (y increases downward)

How to estimate: mentally divide the page into a 10×10 grid. A field in the 3rd column and 2nd row of that grid is approximately x≈0.20, y≈0.18. Use finer divisions as needed.
Bounding box should tightly enclose the entire input area (not the label), including all character boxes for grid fields.
Still report pdfDimensions in actual PDF points (A4 ≈ 595×842, US Letter ≈ 612×792).

━━━ ACCURACY RULES ━━━

• Mark required: true for any field whose label has an asterisk (*).
• Extract ALL pre-filled handwritten or typed values — do not leave value empty if content is visible.
• Do NOT create separate fields for individual character boxes.
• Ignore decorative elements, logos, instructional text, and section headings.
• For checkbox groups (Self / Joint B / Not Needed), give each option its own field with a label like "ATM Card for: Self".`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === "sk-...") {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured" },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || !(file instanceof Blob)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  if (file.type !== "application/pdf") {
    return NextResponse.json({ error: "File must be a PDF" }, { status: 400 });
  }

  // Limit file size to 10 MB
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "File exceeds 10 MB limit" }, { status: 413 });
  }

  try {
    // Send PDF directly to GPT-4o-mini (supports file input natively)
    const arrayBuffer = await file.arrayBuffer();
    const base64Pdf = Buffer.from(arrayBuffer).toString("base64");

    const openai = new OpenAI({ apiKey });
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 4000,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            {
              type: "file",
              file: {
                filename: "form.pdf",
                file_data: `data:application/pdf;base64,${base64Pdf}`,
              },
            },
            {
              type: "text",
              text: `Analyse this scanned bank form carefully.
Extract every fillable field — including those already filled with handwritten or typed values.
Remember:
- Character grid rows → ONE field per row (combine all visible characters into value)
- Checkbox tables → one checkbox field per service/option row
- Dates → ISO YYYY-MM-DD format
- Bounding boxes MUST use normalised fractions 0.0–1.0 (NOT pixels or PDF points)
  • x=0.0 is left edge, x=1.0 is right edge, y=0.0 is top edge, y=1.0 is bottom edge
  • Example: a field in the upper-left quarter has x≈0.05, y≈0.05, width≈0.4, height≈0.03
Return the JSON with "fields" and "pdfDimensions".`,
            },
          ],
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "";
    // Strip markdown code fences if model wraps JSON in them
    const json = raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();

    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch {
      return NextResponse.json(
        { error: "AI returned invalid JSON", raw },
        { status: 500 }
      );
    }

    const result = ExtractionResultSchema.safeParse(parsed);
    if (!result.success) {
      return NextResponse.json(
        { error: "AI response failed validation", details: result.error.issues },
        { status: 422 }
      );
    }

    return NextResponse.json(result.data);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Extraction failed: ${message}` }, { status: 500 });
  }
}
