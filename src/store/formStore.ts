import { create } from "zustand";
import type { FormFieldSchema } from "@/types";

interface FormStore {
  fields: FormFieldSchema[];
  formValues: Record<string, string | number | boolean>;
  focusedFieldId: string | null;
  pdfFile: File | null;
  isExtracting: boolean;
  extractionError: string | null;

  setFields: (fields: FormFieldSchema[]) => void;
  setFieldValue: (id: string, value: string | number | boolean) => void;
  setFocusedField: (id: string | null) => void;
  setPdfFile: (file: File | null) => void;
  setExtracting: (val: boolean) => void;
  setExtractionError: (err: string | null) => void;
  resetForm: () => void;
}

export const useFormStore = create<FormStore>((set, get) => ({
  fields: [],
  formValues: {},
  focusedFieldId: null,
  pdfFile: null,
  isExtracting: false,
  extractionError: null,

  setFields: (fields) => {
    const formValues: Record<string, string | number | boolean> = {};
    for (const f of fields) {
      formValues[f.id] = f.value;
    }
    set({ fields, formValues });
  },

  setFieldValue: (id, value) =>
    set((state) => ({
      formValues: { ...state.formValues, [id]: value },
    })),

  setFocusedField: (id) => set({ focusedFieldId: id }),

  setPdfFile: (file) => set({ pdfFile: file }),

  setExtracting: (val) => set({ isExtracting: val }),

  setExtractionError: (err) => set({ extractionError: err }),

  resetForm: () => {
    const initial: Record<string, string | number | boolean> = {};
    for (const f of get().fields) {
      initial[f.id] = f.type === "checkbox" ? false : "";
    }
    set({ formValues: initial, focusedFieldId: null, extractionError: null });
  },
}));
