import type { RendererProps } from '../ComponentRegistry.js';

export function DateInputC({ name, label, value, onChange, error, helperText, ariaLabel }: RendererProps): JSX.Element {
  return (
    <label className="fb-block fb-mb-3">
      <span className="fb-block fb-text-sm fb-font-medium fb-mb-1">{label}</span>
      <input
        name={name}
        type="date"
        aria-label={ariaLabel ?? label}
        value={(value as string | undefined) ?? ''}
        onChange={e => onChange(e.target.value)}
        className="fb-w-full fb-px-2 fb-py-1.5 fb-border fb-rounded focus:fb-outline-none focus:fb-ring-2 focus:fb-ring-blue-500"
      />
      {helperText && !error && <span className="fb-text-xs fb-text-gray-500 fb-mt-1 fb-block">{helperText}</span>}
      {error && <span className="fb-text-xs fb-text-red-600 fb-mt-1 fb-block">{error}</span>}
    </label>
  );
}
