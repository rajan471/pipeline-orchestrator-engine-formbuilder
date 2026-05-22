import { useBuilderStore } from './BuilderStore.js';
import { Button } from '../shared/ui/Button.js';

export function StepBranchingEditor({ stepNumber }: { stepNumber: number }): JSX.Element {
  const doc = useBuilderStore(s => s.doc);
  const update = useBuilderStore(s => s.update);
  const rules = doc?.steps.find(s => s.stepNumber === stepNumber)?.nextStepRules ?? [];

  const addRule = (rule: { when?: string; default?: true; goToStep: number }): void => update(prev => ({
    ...prev,
    steps: prev.steps.map(s => s.stepNumber === stepNumber ? { ...s, nextStepRules: [...(s.nextStepRules ?? []), rule] } : s),
  }));

  const removeRule = (idx: number): void => update(prev => ({
    ...prev,
    steps: prev.steps.map(s => s.stepNumber === stepNumber ? {
      ...s,
      nextStepRules: (s.nextStepRules ?? []).filter((_, i) => i !== idx),
    } : s),
  }));

  const nextStep = (doc?.steps.length ?? 1) > stepNumber ? stepNumber + 1 : 1;

  return (
    <fieldset className="fb-border fb-rounded fb-p-2 fb-mt-2">
      <legend className="fb-text-sm fb-font-medium fb-px-1">Next step rules (optional)</legend>
      {rules.length > 0 && (
        <ul className="fb-space-y-1 fb-mb-2">
          {rules.map((r, i) => (
            <li key={i} className="fb-flex fb-gap-2 fb-text-xs fb-py-1 fb-items-center">
              {r.default ? <span className="fb-font-medium">DEFAULT</span> : <code className="fb-font-mono fb-bg-gray-100 fb-px-1 fb-rounded">{r.when}</code>}
              <span className="fb-text-gray-500">→ step {r.goToStep}</span>
              <button onClick={() => removeRule(i)} className="fb-text-red-400 hover:fb-text-red-600 fb-ml-auto">×</button>
            </li>
          ))}
        </ul>
      )}
      <div className="fb-flex fb-gap-2 fb-flex-wrap">
        <Button variant="secondary" onClick={() => addRule({ when: `{{form.someField}} == 'X'`, goToStep: nextStep })}>+ Conditional</Button>
        <Button variant="secondary" onClick={() => addRule({ default: true, goToStep: nextStep })}>+ Default</Button>
      </div>
    </fieldset>
  );
}
