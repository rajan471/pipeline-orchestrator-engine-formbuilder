import { useBuilderStore } from './BuilderStore.js';

interface AvailableField {
  systemKeyName: string;
  required: boolean;
  sensitivity: string;
  purpose: string;
  component: { key: string; label: string; componentType: string; defaultPlaceholder: string | null } | null;
}

// MIME type used to identify a field drag in flight. Drop targets ignore
// drags that don't advertise this type.
export const FIELD_DRAG_TYPE = 'application/x-formbuilder-field';

export function FieldsPalette({ fields }: { fields: AvailableField[] }): JSX.Element {
  const update = useBuilderStore(s => s.update);
  const selectedStep = useBuilderStore(s => s.selectedStep);
  const doc = useBuilderStore(s => s.doc);

  const placedKeys = new Set(
    doc?.steps.flatMap(s => s.groups.flatMap(g => g.fields.map(f => f.systemKeyName))) ?? [],
  );

  // Click-to-add stays as a keyboard / a11y fallback. Appends to the FIRST
  // group of the selected step.
  const addToFirstGroup = (f: AvailableField): void => {
    update(prev => {
      const steps = prev.steps.map(s => {
        if (s.stepNumber !== selectedStep) return s;
        if (s.groups.length === 0) return s;
        const groups = s.groups.map((g, i) => i === 0 ? { ...g, fields: [...g.fields, { systemKeyName: f.systemKeyName }] } : g);
        return { ...s, groups };
      });
      return { ...prev, steps };
    });
  };

  return (
    <aside className="fb-border fb-rounded fb-p-2 fb-overflow-auto fb-flex fb-flex-col fb-gap-1 fb-min-h-0">
      <h3 className="fb-font-medium fb-mb-1 fb-text-sm">Available fields</h3>
      <p className="fb-text-[11px] fb-text-gray-500 fb-mb-2">Drag onto a group, or click to append to the first group.</p>
      <ul className="fb-space-y-1">
        {fields.map(f => {
          const placed = placedKeys.has(f.systemKeyName);
          return (
            <li key={f.systemKeyName}>
              <button
                onClick={() => !placed && addToFirstGroup(f)}
                disabled={placed}
                draggable={!placed}
                onDragStart={e => {
                  if (placed) { e.preventDefault(); return; }
                  e.dataTransfer.setData(FIELD_DRAG_TYPE, f.systemKeyName);
                  e.dataTransfer.setData('text/plain', f.systemKeyName);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                className={`fb-w-full fb-text-left fb-px-2 fb-py-1.5 fb-rounded fb-text-sm fb-transition-colors ${placed ? 'fb-opacity-40 fb-cursor-not-allowed fb-bg-gray-50' : 'fb-cursor-grab active:fb-cursor-grabbing hover:fb-bg-blue-50 hover:fb-text-blue-800'}`}
              >
                <span className="fb-font-mono fb-text-xs">{f.systemKeyName}</span>
                {f.required && <span className="fb-text-red-500">*</span>}
                {placed && <span className="fb-ml-1 fb-text-xs fb-text-gray-400">(placed)</span>}
                <span className="fb-block fb-text-xs fb-text-gray-500">{f.component?.label ?? f.component?.key ?? 'unknown'}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
