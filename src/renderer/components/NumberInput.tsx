import type { RendererProps } from '../ComponentRegistry.js';

export function NumberInputC({ name, label, placeholder, value, onChange, error, helperText, ariaLabel, validation, symbol, validatorClassName }: RendererProps): JSX.Element {
  const min = (validation as Record<string, number> | undefined)?.min;
  const max = (validation as Record<string, number> | undefined)?.max;
  const inputClass = `fb-w-full fb-px-2 fb-py-1.5 fb-border fb-rounded focus:fb-outline-none focus:fb-ring-2 focus:fb-ring-blue-500 ${error ? 'fb-border-red-500' : ''} ${validatorClassName ?? ''}`;
  const input = (
    <input
      name={name}
      type="number"
      aria-label={ariaLabel ?? label}
      placeholder={placeholder}
      min={min}
      max={max}
      value={(value as number | undefined) ?? ''}
      onChange={e => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
      className={inputClass}
    />
  );
  return (
    <label className="fb-block fb-mb-3">
      <span className="fb-block fb-text-sm fb-font-medium fb-mb-1">{label}</span>
      {symbol ? (
        <div className="fb-flex fb-items-stretch">
          <span className="fb-inline-flex fb-items-center fb-px-2 fb-border fb-border-r-0 fb-rounded-l fb-bg-gray-50 fb-text-sm fb-text-gray-600">{symbol}</span>
          {input}
        </div>
      ) : input}
      {helperText && !error && <span className="fb-text-xs fb-text-gray-500 fb-mt-1 fb-block">{helperText}</span>}
      {error && <span className="fb-text-xs fb-text-red-600 fb-mt-1 fb-block">{error}</span>}
    </label>
  );
}
