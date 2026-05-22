import { create } from 'zustand';

// Keys map to JSON-Schema-style validation properties merged on top of the
// JobConfig-level effectiveValidation. Numeric / string / pattern keys all
// share this bag; whichever ones apply for the field's type get used.
export type ValidationOverride = Partial<{
  type: 'string' | 'number' | 'integer' | 'boolean' | 'enum' | 'file' | 'object' | 'array' | 'null';
  min: number;
  max: number;
  minLength: number;
  maxLength: number;
  pattern: string;
  format: string;
  transform: 'uppercase' | 'lowercase';
}> & Record<string, unknown>;

// Per-rule custom error messages. Falls back to Zod's defaults when missing.
export type ErrorMessages = Partial<Record<
  'required' | 'pattern' | 'min' | 'max' | 'minLength' | 'maxLength' | 'type',
  string
>>;

export interface FieldInstance {
  systemKeyName: string;
  labelOverride?: string;
  placeholderOverride?: string;
  helperText?: string;
  ariaLabel?: string;
  validationOverride?: ValidationOverride;
  errorMessages?: ErrorMessages;
  // Rendering hints applied on top of the component's renderHintsJSON.
  symbol?: string;           // e.g. "₹", "%", "kg" — shown as prefix/suffix on inputs.
  validatorClassName?: string; // extra CSS class to apply to the input element.
  visibleWhen?: { field: string; op: 'eq' | 'neq' | 'in' | 'not in' | 'exists'; value?: unknown };
}

export interface GroupInstance { id: string; label: string; description?: string; fields: FieldInstance[]; }
export interface StepInstance { stepNumber: number; name: string; groups: GroupInstance[]; nextStepRules?: { when?: string; default?: true; goToStep: number }[]; }
export interface FormDoc { integrationExternalRefId: string; jobConfigKey: string; jobConfigVersion: number; steps: StepInstance[]; }

export type FormStatus = 'DRAFT' | 'ACTIVE' | 'SUPERSEDED' | 'INACTIVE';

interface State {
  doc: FormDoc | null;
  /** Id of the persisted FormDefinition row this draft mirrors, if any. */
  formDefinitionId: string | null;
  formStatus: FormStatus | null;
  formVersion: number | null;
  selectedStep: number;
  selectedFieldKey: string | null;
  setDoc: (d: FormDoc, meta?: { id: string; status: FormStatus; version: number } | null) => void;
  setMeta: (meta: { id: string; status: FormStatus; version: number }) => void;
  selectStep: (n: number) => void;
  selectField: (k: string | null) => void;
  update: (patcher: (prev: FormDoc) => FormDoc) => void;
}

export const useBuilderStore = create<State>(set => ({
  doc: null,
  formDefinitionId: null,
  formStatus: null,
  formVersion: null,
  selectedStep: 1,
  selectedFieldKey: null,
  setDoc: (doc, meta) => set({
    doc,
    selectedStep: 1,
    selectedFieldKey: null,
    formDefinitionId: meta?.id ?? null,
    formStatus: meta?.status ?? null,
    formVersion: meta?.version ?? null,
  }),
  setMeta: meta => set({ formDefinitionId: meta.id, formStatus: meta.status, formVersion: meta.version }),
  selectStep: n => set({ selectedStep: n, selectedFieldKey: null }),
  selectField: k => set({ selectedFieldKey: k }),
  update: patcher => set(s => s.doc ? { doc: patcher(s.doc) } : s),
}));

export function emptyDoc(externalRefId: string, jobConfigKey: string, jobConfigVersion: number): FormDoc {
  return {
    integrationExternalRefId: externalRefId,
    jobConfigKey,
    jobConfigVersion,
    steps: [{ stepNumber: 1, name: 'Step 1', groups: [{ id: 'g1', label: 'Group 1', fields: [] }] }],
  };
}
