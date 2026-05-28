import { z } from "zod";

export const BoundingBoxSchema = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  width: z.number().positive().max(1),
  height: z.number().positive().max(1),
  page: z.number().int().positive(),
});

export const FormFieldSchemaSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(["text", "number", "checkbox", "select", "date"]),
  value: z.union([z.string(), z.number(), z.boolean()]),
  options: z.array(z.string()).optional(),
  required: z.boolean().optional(),
  bbox: BoundingBoxSchema,
});

export const ExtractionResultSchema = z.object({
  fields: z.array(FormFieldSchemaSchema),
  pdfDimensions: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
  }),
});

/** Per-field value validation used on form submit */
export function validateFieldValue(
  type: string,
  value: string | number | boolean,
  required?: boolean
): string | null {
  if (required) {
    if (type === "checkbox") {
      // checkboxes are never "empty"
    } else if (value === "" || value === null || value === undefined) {
      return "This field is required";
    }
  }

  if (type === "number" && value !== "" && !isFinite(Number(value))) {
    return "Must be a valid number";
  }

  if (type === "date" && value !== "") {
    const d = new Date(value as string);
    if (isNaN(d.getTime())) return "Must be a valid date";
  }

  return null;
}
