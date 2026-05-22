import type { RendererProps } from '../ComponentRegistry.js';

export function CheckboxC({ name, label, value, onChange, error, helperText, ariaLabel }: RendererProps): JSX.Element {
  return (
    <div className="fb-mb-3">
      <label className="fb-flex fb-items-center fb-gap-2 fb-cursor-pointer">
        <input
          name={name}
          type="checkbox"
          aria-label={ariaLabel ?? label}
          checked={(value as boolean | undefined) ?? false}
          onChange={e => onChange(e.target.checked)}
          className="fb-w-4 fb-h-4 fb-rounded fb-border-gray-300 fb-text-blue-600 focus:fb-ring-blue-500"
        />
        <span className="fb-text-sm fb-font-medium">{label}</span>
      </label>
      {helperText && !error && <span className="fb-text-xs fb-text-gray-500 fb-mt-1 fb-block fb-ml-6">{helperText}</span>}
      {error && <span className="fb-text-xs fb-text-red-600 fb-mt-1 fb-block fb-ml-6">{error}</span>}
    </div>
  );
}
