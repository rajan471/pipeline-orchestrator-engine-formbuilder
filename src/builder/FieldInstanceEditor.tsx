import { useBuilderStore, type FieldInstance, type ValidationOverride, type ErrorMessages } from './BuilderStore.js';

interface AvailableField {
  systemKeyName: string;
  component: { label: string; componentType: string } | null;
  effectiveValidation?: Record<string, unknown>;
}

// componentType → which "type" the validation bag operates on. Used to
// decide which override controls to show (numerics get min/max, strings get
// length + pattern, etc.). Mirrors the switch in renderer/validation.ts.
function inferValidationType(componentType: string | undefined): 'string' | 'number' | 'integer' | 'boolean' | 'enum' | 'file' | 'other' {
  switch (componentType) {
    case 'text': case 'textarea': case 'email': case 'phone': case 'url':
    case 'validatedText': case 'name': case 'bankAccount': case 'time':
    case 'date': case 'dateTime':
      return 'string';
    case 'decimal': case 'currency': case 'percentage':
      return 'number';
    case 'integer':
      return 'integer';
    case 'checkbox': case 'toggle':
      return 'boolean';
    case 'dropdown': case 'radio':
      return 'enum';
    case 'fileUpload': case 'imageUpload': case 'documentUpload': case 'cameraCapture':
      return 'file';
    default:
      return 'other';
  }
}

export function FieldInstanceEditor({ availableFields }: { availableFields: AvailableField[] }): JSX.Element {
  const selectedKey = useBuilderStore(s => s.selectedFieldKey);
  const doc = useBuilderStore(s => s.doc);
  const update = useBuilderStore(s => s.update);

  if (!selectedKey || !doc) {
    return <aside className="fb-border fb-rounded fb-p-3 fb-text-sm fb-text-gray-500 fb-flex fb-items-center fb-justify-center">Select a field to edit</aside>;
  }

  let foundStep = 0;
  let foundGroupId = '';
  let foundInstance: FieldInstance | null = null;
  for (const s of doc.steps) {
    for (const g of s.groups) {
      const f = g.fields.find(x => x.systemKeyName === selectedKey);
      if (f) { foundStep = s.stepNumber; foundGroupId = g.id; foundInstance = f; break; }
    }
    if (foundInstance) break;
  }

  if (!foundInstance) {
    return <aside className="fb-border fb-rounded fb-p-3 fb-text-sm fb-text-gray-400 fb-italic">Field not yet placed on canvas</aside>;
  }

  const instance = foundInstance;
  const stepNumber = foundStep;
  const groupId = foundGroupId;

  const patch = (p: Partial<FieldInstance>): void => update(prev => ({
    ...prev,
    steps: prev.steps.map(s => s.stepNumber === stepNumber ? {
      ...s,
      groups: s.groups.map(g => g.id === groupId ? {
        ...g,
        fields: g.fields.map(f => f.systemKeyName === selectedKey ? { ...f, ...p } : f),
      } : g),
    } : s),
  }));

  const meta = availableFields.find(a => a.systemKeyName === selectedKey);
  const componentType = meta?.component?.componentType;
  const inferredType = inferValidationType(componentType);
  const effective = meta?.effectiveValidation as Record<string, unknown> | undefined;
  const v = instance.validationOverride ?? {};
  const errMsgs = instance.errorMessages ?? {};

  const patchValidation = (delta: Partial<ValidationOverride>): void => {
    const next: ValidationOverride = { ...v, ...delta };
    // Strip undefined keys so the JSON stays clean.
    for (const k of Object.keys(next) as (keyof ValidationOverride)[]) {
      if (next[k] === undefined || next[k] === '') delete next[k];
    }
    patch({ validationOverride: Object.keys(next).length === 0 ? undefined : next });
  };

  const patchErrorMessage = (key: keyof ErrorMessages, val: string): void => {
    const next: ErrorMessages = { ...errMsgs };
    if (val === '') delete next[key];
    else next[key] = val;
    patch({ errorMessages: Object.keys(next).length === 0 ? undefined : next });
  };

  // Helpers for typed number inputs. Empty string means "remove override".
  const numberOrUndef = (s: string): number | undefined => (s === '' ? undefined : Number(s));

  const inputCls = 'fb-w-full fb-border fb-border-gray-300 fb-rounded fb-px-2 fb-py-1 fb-text-sm focus:fb-outline-none focus:fb-ring-2 focus:fb-ring-blue-500';

  return (
    <aside className="fb-border fb-rounded fb-p-3 fb-overflow-auto fb-min-h-0 fb-flex fb-flex-col fb-gap-3">
      <header>
        <h3 className="fb-font-medium fb-text-sm">{selectedKey}</h3>
        {meta?.component && <span className="fb-text-xs fb-text-gray-500">{meta.component.label} ({meta.component.componentType})</span>}
      </header>

      <label className="fb-block fb-text-sm">
        <span className="fb-text-gray-700 fb-font-medium fb-block fb-mb-0.5">Label override</span>
        <input
          value={instance.labelOverride ?? ''}
          onChange={e => patch({ labelOverride: e.target.value || undefined })}
          className={inputCls}
          placeholder="Use default label"
        />
      </label>

      <label className="fb-block fb-text-sm">
        <span className="fb-text-gray-700 fb-font-medium fb-block fb-mb-0.5">Placeholder override</span>
        <input
          value={instance.placeholderOverride ?? ''}
          onChange={e => patch({ placeholderOverride: e.target.value || undefined })}
          className={inputCls}
          placeholder="Use default placeholder"
        />
      </label>

      <label className="fb-block fb-text-sm">
        <span className="fb-text-gray-700 fb-font-medium fb-block fb-mb-0.5">Helper text</span>
        <input
          value={instance.helperText ?? ''}
          onChange={e => patch({ helperText: e.target.value || undefined })}
          className={inputCls}
          placeholder="No helper text"
        />
      </label>

      <fieldset className="fb-border fb-border-gray-200 fb-rounded fb-p-2 fb-flex fb-flex-col fb-gap-2">
        <legend className="fb-text-xs fb-font-medium fb-text-gray-600 fb-px-1">Validation</legend>

        <div className="fb-text-[11px] fb-text-gray-500">
          Type: <span className="fb-font-mono">{String(effective?.type ?? inferredType)}</span>
          {inferredType !== 'other' && (
            <span className="fb-ml-1 fb-text-gray-400">(from component)</span>
          )}
        </div>

        {(inferredType === 'number' || inferredType === 'integer') && (
          <>
            <label className="fb-block fb-text-sm">
              <span className="fb-text-gray-700 fb-block fb-mb-0.5">Min</span>
              <input
                type="number"
                value={(v.min as number | undefined) ?? ''}
                placeholder={effective?.['min'] != null ? `default: ${String(effective['min'])}` : 'no minimum'}
                onChange={e => patchValidation({ min: numberOrUndef(e.target.value) })}
                className={inputCls}
              />
            </label>
            <label className="fb-block fb-text-sm">
              <span className="fb-text-gray-700 fb-block fb-mb-0.5">Max</span>
              <input
                type="number"
                value={(v.max as number | undefined) ?? ''}
                placeholder={effective?.['max'] != null ? `default: ${String(effective['max'])}` : 'no maximum'}
                onChange={e => patchValidation({ max: numberOrUndef(e.target.value) })}
                className={inputCls}
              />
            </label>
            <label className="fb-block fb-text-sm">
              <span className="fb-text-gray-700 fb-block fb-mb-0.5">Symbol (prefix)</span>
              <input
                value={instance.symbol ?? ''}
                placeholder="e.g. ₹  $  %  kg"
                onChange={e => patch({ symbol: e.target.value || undefined })}
                className={inputCls}
              />
            </label>
          </>
        )}

        {inferredType === 'string' && (
          <>
            <label className="fb-block fb-text-sm">
              <span className="fb-text-gray-700 fb-block fb-mb-0.5">Min length</span>
              <input
                type="number"
                min={0}
                value={(v.minLength as number | undefined) ?? ''}
                placeholder={effective?.['minLength'] != null ? `default: ${String(effective['minLength'])}` : '0'}
                onChange={e => patchValidation({ minLength: numberOrUndef(e.target.value) })}
                className={inputCls}
              />
            </label>
            <label className="fb-block fb-text-sm">
              <span className="fb-text-gray-700 fb-block fb-mb-0.5">Max length</span>
              <input
                type="number"
                min={0}
                value={(v.maxLength as number | undefined) ?? ''}
                placeholder={effective?.['maxLength'] != null ? `default: ${String(effective['maxLength'])}` : 'no limit'}
                onChange={e => patchValidation({ maxLength: numberOrUndef(e.target.value) })}
                className={inputCls}
              />
            </label>
            <label className="fb-block fb-text-sm">
              <span className="fb-text-gray-700 fb-block fb-mb-0.5">Regex pattern</span>
              <input
                value={(v.pattern as string | undefined) ?? ''}
                placeholder={effective?.['pattern'] != null ? `default: ${String(effective['pattern'])}` : '^…$'}
                onChange={e => patchValidation({ pattern: e.target.value || undefined })}
                className={`${inputCls} fb-font-mono`}
              />
            </label>
            <label className="fb-block fb-text-sm">
              <span className="fb-text-gray-700 fb-block fb-mb-0.5">Suffix (symbol)</span>
              <input
                value={instance.symbol ?? ''}
                placeholder="e.g. @example.com  kg  px"
                onChange={e => patch({ symbol: e.target.value || undefined })}
                className={inputCls}
              />
            </label>
          </>
        )}

        <label className="fb-block fb-text-sm">
          <span className="fb-text-gray-700 fb-block fb-mb-0.5">Validator CSS class</span>
          <input
            value={instance.validatorClassName ?? ''}
            placeholder="Extra class on input (e.g. fb-uppercase)"
            onChange={e => patch({ validatorClassName: e.target.value || undefined })}
            className={`${inputCls} fb-font-mono`}
          />
        </label>
      </fieldset>

      <fieldset className="fb-border fb-border-gray-200 fb-rounded fb-p-2 fb-flex fb-flex-col fb-gap-1.5">
        <legend className="fb-text-xs fb-font-medium fb-text-gray-600 fb-px-1">Error messages</legend>

        <label className="fb-block fb-text-sm">
          <span className="fb-text-gray-700 fb-block fb-mb-0.5">Required</span>
          <input
            value={errMsgs.required ?? ''}
            placeholder="e.g. This field is required"
            onChange={e => patchErrorMessage('required', e.target.value)}
            className={inputCls}
          />
        </label>

        {inferredType === 'string' && (
          <>
            <label className="fb-block fb-text-sm">
              <span className="fb-text-gray-700 fb-block fb-mb-0.5">Pattern / regex</span>
              <input
                value={errMsgs.pattern ?? ''}
                placeholder="e.g. Must match the expected format"
                onChange={e => patchErrorMessage('pattern', e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="fb-block fb-text-sm">
              <span className="fb-text-gray-700 fb-block fb-mb-0.5">Min length</span>
              <input
                value={errMsgs.minLength ?? ''}
                placeholder="e.g. Must be at least X characters"
                onChange={e => patchErrorMessage('minLength', e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="fb-block fb-text-sm">
              <span className="fb-text-gray-700 fb-block fb-mb-0.5">Max length</span>
              <input
                value={errMsgs.maxLength ?? ''}
                placeholder="e.g. Cannot exceed X characters"
                onChange={e => patchErrorMessage('maxLength', e.target.value)}
                className={inputCls}
              />
            </label>
          </>
        )}

        {(inferredType === 'number' || inferredType === 'integer') && (
          <>
            <label className="fb-block fb-text-sm">
              <span className="fb-text-gray-700 fb-block fb-mb-0.5">Min</span>
              <input
                value={errMsgs.min ?? ''}
                placeholder="e.g. Must be at least X"
                onChange={e => patchErrorMessage('min', e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="fb-block fb-text-sm">
              <span className="fb-text-gray-700 fb-block fb-mb-0.5">Max</span>
              <input
                value={errMsgs.max ?? ''}
                placeholder="e.g. Cannot exceed X"
                onChange={e => patchErrorMessage('max', e.target.value)}
                className={inputCls}
              />
            </label>
          </>
        )}
      </fieldset>

      <fieldset className="fb-border fb-border-gray-200 fb-rounded fb-p-2">
        <legend className="fb-text-xs fb-font-medium fb-text-gray-600 fb-px-1">Visible when (optional)</legend>
        <div className="fb-flex fb-flex-col fb-gap-1.5">
          <input
            placeholder="field key"
            value={instance.visibleWhen?.field ?? ''}
            onChange={e => patch({ visibleWhen: e.target.value ? { ...(instance.visibleWhen ?? { op: 'eq' as const }), field: e.target.value } : undefined })}
            className={inputCls}
          />
          <select
            value={instance.visibleWhen?.op ?? 'eq'}
            onChange={e => instance.visibleWhen && patch({ visibleWhen: { ...instance.visibleWhen, op: e.target.value as 'eq' | 'neq' | 'in' | 'not in' | 'exists' } })}
            disabled={!instance.visibleWhen?.field}
            className={`${inputCls} disabled:fb-opacity-40`}
          >
            <option value="eq">eq</option>
            <option value="neq">neq</option>
            <option value="in">in</option>
            <option value="not in">not in</option>
            <option value="exists">exists</option>
          </select>
          <input
            placeholder='value (JSON literal)'
            value={instance.visibleWhen?.value !== undefined ? JSON.stringify(instance.visibleWhen.value) : ''}
            onChange={e => {
              if (!instance.visibleWhen) return;
              try { patch({ visibleWhen: { ...instance.visibleWhen, value: JSON.parse(e.target.value) } }); } catch { /* ignore parse errors */ }
            }}
            disabled={!instance.visibleWhen?.field || instance.visibleWhen?.op === 'exists'}
            className={`${inputCls} disabled:fb-opacity-40`}
          />
        </div>
      </fieldset>
    </aside>
  );
}
