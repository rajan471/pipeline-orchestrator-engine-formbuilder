import { useBuilderStore } from './BuilderStore.js';
import { GroupCard } from './GroupCard.js';
import { StepBranchingEditor } from './StepBranchingEditor.js';
import { Button } from '../shared/ui/Button.js';

export function StepsCanvas(): JSX.Element {
  const doc = useBuilderStore(s => s.doc);
  const selectedStep = useBuilderStore(s => s.selectedStep);
  const selectStep = useBuilderStore(s => s.selectStep);
  const update = useBuilderStore(s => s.update);
  if (!doc) return <div className="fb-p-4 fb-text-gray-500">No doc</div>;

  const step = doc.steps.find(s => s.stepNumber === selectedStep);
  if (!step) return <div className="fb-p-4 fb-text-gray-500">Step not found</div>;

  const renameStep = (name: string): void => update(prev => ({ ...prev, steps: prev.steps.map(s => s.stepNumber === selectedStep ? { ...s, name } : s) }));
  const addGroup = (): void => update(prev => ({
    ...prev,
    steps: prev.steps.map(s => s.stepNumber === selectedStep ? { ...s, groups: [...s.groups, { id: `g${Date.now()}`, label: `Group ${s.groups.length + 1}`, fields: [] }] } : s),
  }));
  const addStep = (): void => update(prev => {
    const n = prev.steps.length + 1;
    return { ...prev, steps: [...prev.steps, { stepNumber: n, name: `Step ${n}`, groups: [{ id: `g${Date.now()}`, label: 'Group 1', fields: [] }] }] };
  });

  return (
    <section className="fb-border fb-rounded fb-p-3 fb-overflow-auto fb-flex fb-flex-col fb-gap-3 fb-min-h-0">
      <header className="fb-flex fb-gap-2 fb-items-center fb-flex-wrap">
        {doc.steps.map(s => (
          <Button key={s.stepNumber} variant={s.stepNumber === selectedStep ? 'primary' : 'ghost'} onClick={() => selectStep(s.stepNumber)}>
            {s.stepNumber}. {s.name}
          </Button>
        ))}
        <Button variant="secondary" onClick={addStep}>+ Step</Button>
      </header>
      <input
        value={step.name}
        onChange={e => renameStep(e.target.value)}
        className="fb-text-lg fb-font-semibold fb-border-b fb-bg-transparent focus:fb-outline-none focus:fb-border-blue-500"
      />
      <div className="fb-space-y-3">
        {step.groups.map(g => <GroupCard key={g.id} group={g} stepNumber={selectedStep} />)}
      </div>
      <Button variant="secondary" onClick={addGroup}>+ Group</Button>
      <StepBranchingEditor stepNumber={selectedStep} />
    </section>
  );
}
