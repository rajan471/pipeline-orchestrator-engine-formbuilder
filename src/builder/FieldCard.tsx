import { useBuilderStore, type FieldInstance } from './BuilderStore.js';

export function FieldCard({ field, groupId, stepNumber }: { field: FieldInstance; groupId: string; stepNumber: number }): JSX.Element {
  const selectField = useBuilderStore(s => s.selectField);
  const selected = useBuilderStore(s => s.selectedFieldKey === field.systemKeyName);
  const update = useBuilderStore(s => s.update);
  const remove = (): void => update(prev => ({
    ...prev,
    steps: prev.steps.map(s => s.stepNumber === stepNumber ? { ...s, groups: s.groups.map(g => g.id === groupId ? { ...g, fields: g.fields.filter(f => f.systemKeyName !== field.systemKeyName) } : g) } : s),
  }));
  return (
    <li className={`fb-flex fb-justify-between fb-px-2 fb-py-1 fb-rounded ${selected ? 'fb-bg-blue-50 fb-ring-1 fb-ring-blue-300' : 'hover:fb-bg-gray-50'}`}>
      <button onClick={() => selectField(field.systemKeyName)} className="fb-text-left fb-flex-1 fb-text-sm fb-font-mono">
        {field.systemKeyName}
      </button>
      <button onClick={remove} className="fb-text-red-500 fb-text-xs fb-ml-2 hover:fb-text-red-700">×</button>
    </li>
  );
}
