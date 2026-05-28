export type FieldType = "text" | "number" | "checkbox" | "select" | "date";

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  page: number;
}

export interface FormFieldSchema {
  id: string;
  label: string;
  type: FieldType;
  value: string | number | boolean;
  options?: string[];
  required?: boolean;
  bbox: BoundingBox;
}
1
export interface ExtractionResult {
  fields: FormFieldSchema[];
  pdfDimensions: { width: number; height: number };
}
