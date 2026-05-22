import { useMemo, useState } from 'react';
import { z } from 'zod';
import { registry } from './ComponentRegistry.js';
import { isVisible } from './visibility.js';
import { buildSchema } from './validation.js';
import { Button } from '../shared/ui/Button.js';
import { RepeatableGroupC } from './components/RepeatableGroup.js';

interface AvailableField {
  systemKeyName: string;
  required: boolean;
  effectiveValidation: Record<string, unknown>;
  component: { key: string; componentType: string; label: string; defaultPlaceholder: string | null } | null;
}

type ErrorMessages = Partial<Record<
  'required' | 'pattern' | 'min' | 'max' | 'minLength' | 'maxLength' | 'type',
  string
>>;

interface FormField {
  systemKeyName: string;
  labelOverride?: string;
  placeholderOverride?: string;
  helperText?: string;
  validationOverride?: Record<string, unknown>;
  errorMessages?: ErrorMessages;
  symbol?: string;
  validatorClassName?: string;
  visibleWhen?: { field: string; op: 'eq' | 'neq' | 'in' | 'not in' | 'exists'; value?: unknown };
}

interface FormGroup {
  id: string;
  label: string;
  description?: string;
  fields: FormField[];
}

interface FormStep {
  stepNumber: number;
  name: string;
  groups: FormGroup[];
  nextStepRules?: { when?: string; default?: true; goToStep: number }[];
}

interface FormDoc {
  steps: FormStep[];
}

interface FormRendererProps {
  form: FormDoc;
  availableFields: AvailableField[];
  onSubmit: (values: Record<string, unknown>) => void | Promise<void>;
}

export function FormRenderer({ form, availableFields, onSubmit }: FormRendererProps): JSX.Element {
  const [stepNumber, setStepNumber] = useState(1);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fieldByKey = useMemo(() => new Map(availableFields.map(f => [f.systemKeyName, f])), [availableFields]);
  const step = form.steps.find(s => s.stepNumber === stepNumber) ?? form.steps[0]!;

  const validateStep = (): boolean => {
    const errs: Record<string, string> = {};
    for (const g of step.groups) {
      for (const fi of g.fields) {
        const av = fieldByKey.get(fi.systemKeyName);
        if (!av) continue;
        if (!isVisible(fi.visibleWhen, values)) continue;
        const v = values[fi.systemKeyName];
        // Layered validation: JobConfig effective bag, then per-instance
        // override from the FormDefinition wins.
        const effectiveValidation = { ...av.effectiveValidation, ...(fi.validationOverride ?? {}) };
        const schema = buildSchema(effectiveValidation, fi.errorMessages);
        const isEmpty = v === undefined || v === null || v === '';
        if (av.required && isEmpty) {
          errs[fi.systemKeyName] = fi.errorMessages?.required ?? 'Required';
          continue;
        }
        const eff: z.ZodTypeAny = av.required ? schema : schema.optional();
        const r = eff.safeParse(v);
        if (!r.success) {
          errs[fi.systemKeyName] = r.error.errors[0]?.message ?? 'invalid';
        }
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const goNext = (): void => {
    if (!validateStep()) return;
    // Step branching: use default rule or fallback to linear progression
    const rules = step.nextStepRules ?? [];
    const defaultRule = rules.find(r => r.default);
    const next = defaultRule?.goToStep ?? stepNumber + 1;
    if (next > form.steps.length) {
      void submit();
    } else {
      setStepNumber(next);
    }
  };

  const submit = async (): Promise<void> => {
    if (!validateStep()) return;
    await onSubmit(values);
  };

  const setValue = (key: string, v: unknown): void => {
    setValues(prev => ({ ...prev, [key]: v }));
  };

  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        goNext();
      }}
      className="fb-max-w-2xl fb-mx-auto fb-p-6"
    >
      <header className="fb-mb-4">
        <h2 className="fb-text-xl fb-font-semibold">{step.name}</h2>
        <p className="fb-text-xs fb-text-gray-500">
          Step {stepNumber} of {form.steps.length}
        </p>
      </header>

      {step.groups.map(g => (
        <fieldset key={g.id} className="fb-border fb-rounded fb-p-4 fb-mb-4">
          <legend className="fb-text-sm fb-font-medium fb-px-1">{g.label}</legend>
          {g.description && (
            <p className="fb-text-xs fb-text-gray-500 fb-mb-2">{g.description}</p>
          )}
          {g.fields.map(fi => {
            if (!isVisible(fi.visibleWhen, values)) return null;
            const av = fieldByKey.get(fi.systemKeyName);
            if (!av || !av.component) return null;

            if (av.component.componentType === 'repeatableGroup') {
              return (
                <RepeatableGroupC
                  key={fi.systemKeyName}
                  name={fi.systemKeyName}
                  label={fi.labelOverride ?? av.component.label}
                  value={values[fi.systemKeyName]}
                  onChange={v => setValue(fi.systemKeyName, v)}
                  error={errors[fi.systemKeyName]}
                />
              );
            }

            const Cmp = registry[av.component.componentType];
            if (!Cmp) {
              return (
                <div key={fi.systemKeyName} className="fb-text-xs fb-text-red-600 fb-mb-2">
                  No renderer for component type: {av.component.componentType}
                </div>
              );
            }

            const effectiveValidation = { ...av.effectiveValidation, ...(fi.validationOverride ?? {}) };

            return (
              <Cmp
                key={fi.systemKeyName}
                name={fi.systemKeyName}
                label={fi.labelOverride ?? av.component.label}
                placeholder={fi.placeholderOverride ?? av.component.defaultPlaceholder ?? undefined}
                validation={effectiveValidation}
                helperText={fi.helperText}
                symbol={fi.symbol}
                validatorClassName={fi.validatorClassName}
                value={values[fi.systemKeyName]}
                onChange={v => setValue(fi.systemKeyName, v)}
                error={errors[fi.systemKeyName]}
              />
            );
          })}
        </fieldset>
      ))}

      <div className="fb-flex fb-justify-between fb-mt-4">
        <Button
          variant="ghost"
          type="button"
          onClick={() => setStepNumber(Math.max(1, stepNumber - 1))}
          disabled={stepNumber === 1}
        >
          Back
        </Button>
        <Button type="submit">
          {stepNumber === form.steps.length ? 'Submit' : 'Next'}
        </Button>
      </div>
    </form>
  );
}
