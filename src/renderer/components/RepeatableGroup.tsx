import type { RendererProps } from '../ComponentRegistry.js';
import { Button } from '../../shared/ui/Button.js';

export function RepeatableGroupC({ label, value, onChange }: RendererProps): JSX.Element {
  const items = (value as Record<string, unknown>[] | undefined) ?? [];
  return (
    <fieldset className="fb-border fb-rounded fb-p-2 fb-mb-3">
      <legend className="fb-text-sm fb-font-medium fb-px-1">{label}</legend>
      {items.map((item, i) => (
        <div key={i} className="fb-flex fb-gap-2 fb-mb-1">
          <input
            className="fb-flex-1 fb-px-2 fb-py-1 fb-border fb-rounded focus:fb-outline-none focus:fb-ring-2 focus:fb-ring-blue-500"
            placeholder={`Item ${i + 1}`}
            value={(item['value'] as string | undefined) ?? ''}
            onChange={e => {
              const next = [...items];
              next[i] = { value: e.target.value };
              onChange(next);
            }}
          />
          <Button
            variant="ghost"
            type="button"
            onClick={() => {
              const next = items.filter((_, j) => j !== i);
              onChange(next);
            }}
          >
            ×
          </Button>
        </div>
      ))}
      <Button variant="secondary" type="button" onClick={() => onChange([...items, {}])}>
        + Add
      </Button>
    </fieldset>
  );
}
