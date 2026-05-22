import { useState } from 'react';
import { useBuilderStore, type GroupInstance } from './BuilderStore.js';
import { FieldCard } from './FieldCard.js';
import { Button } from '../shared/ui/Button.js';
import { FIELD_DRAG_TYPE } from './FieldsPalette.js';

export function GroupCard({ group, stepNumber }: { group: GroupInstance; stepNumber: number }): JSX.Element {
  const update = useBuilderStore(s => s.update);
  const [dragOver, setDragOver] = useState(false);

  const renameGroup = (label: string): void => update(prev => ({
    ...prev,
    steps: prev.steps.map(s => s.stepNumber === stepNumber ? { ...s, groups: s.groups.map(g => g.id === group.id ? { ...g, label } : g) } : s),
  }));
  const removeGroup = (): void => update(prev => ({
    ...prev,
    steps: prev.steps.map(s => s.stepNumber === stepNumber ? { ...s, groups: s.groups.filter(g => g.id !== group.id) } : s),
  }));

  // Drop a palette field into THIS group. The palette already disables
  // already-placed entries, but re-check defensively in case the doc mutated
  // mid-drag.
  const acceptedDrag = (e: React.DragEvent): boolean =>
    Array.from(e.dataTransfer.types).includes(FIELD_DRAG_TYPE);

  const dropField = (systemKeyName: string): void => update(prev => {
    const alreadyPlaced = prev.steps.some(s => s.groups.some(g => g.fields.some(f => f.systemKeyName === systemKeyName)));
    if (alreadyPlaced) return prev;
    return {
      ...prev,
      steps: prev.steps.map(s =>
        s.stepNumber === stepNumber
          ? { ...s, groups: s.groups.map(g => g.id === group.id ? { ...g, fields: [...g.fields, { systemKeyName }] } : g) }
          : s,
      ),
    };
  });

  return (
    <div
      className={`fb-border fb-rounded fb-p-3 fb-transition-colors ${dragOver ? 'fb-bg-blue-50 fb-border-blue-400 fb-border-dashed' : ''}`}
      onDragOver={e => {
        if (!acceptedDrag(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        if (!dragOver) setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={e => {
        if (!acceptedDrag(e)) return;
        e.preventDefault();
        setDragOver(false);
        const key = e.dataTransfer.getData(FIELD_DRAG_TYPE) || e.dataTransfer.getData('text/plain');
        if (key) dropField(key);
      }}
    >
      <header className="fb-flex fb-justify-between fb-items-center fb-mb-2">
        <input value={group.label} onChange={e => renameGroup(e.target.value)} className="fb-font-medium fb-border-b fb-bg-transparent fb-flex-1 focus:fb-outline-none focus:fb-border-blue-500" />
        <Button variant="ghost" onClick={removeGroup} className="fb-ml-2">×</Button>
      </header>
      <ul className="fb-space-y-1">
        {group.fields.map(f => <FieldCard key={f.systemKeyName} groupId={group.id} stepNumber={stepNumber} field={f} />)}
      </ul>
      {group.fields.length === 0 && (
        <p className="fb-text-xs fb-text-gray-400 fb-italic fb-py-1">
          {dragOver ? 'Drop to add field here' : 'Empty group — drag a field from the palette, or click one to add to the first group'}
        </p>
      )}
    </div>
  );
}
