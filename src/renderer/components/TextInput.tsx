import type { RendererProps } from '../ComponentRegistry.js';

export function TextInputC({ name, label, placeholder, value, onChange, error, helperText, ariaLabel, symbol, validatorClassName, validation }: RendererProps): JSX.Element {
  const maxLength = (validation as Record<string, number> | undefined)?.maxLength;
  const inputClass = `fb-w-full fb-px-2 fb-py-1.5 fb-border fb-rounded focus:fb-outline-none focus:fb-ring-2 focus:fb-ring-blue-500 ${error ? 'fb-border-red-500' : ''} ${validatorClassName ?? ''}`;
  const input = (
    <input
      name={name}
      aria-label={ariaLabel ?? label}
      placeholder={placeholder}
      value={(value as string | undefined) ?? ''}
      maxLength={maxLength}
      onChange={e => onChange(e.target.value)}
      className={inputClass}
    />
  );
  return (
    <label className="fb-block fb-mb-3">
      <span className="fb-block fb-text-sm fb-font-medium fb-mb-1">{label}</span>
      {symbol ? (
        <div className="fb-flex fb-items-stretch">
          {input}
          <span className="fb-inline-flex fb-items-center fb-px-2 fb-border fb-border-l-0 fb-rounded-r fb-bg-gray-50 fb-text-sm fb-text-gray-600">{symbol}</span>
        </div>
      ) : input}
      {helperText && !error && <span className="fb-text-xs fb-text-gray-500 fb-mt-1 fb-block">{helperText}</span>}
      {error && <span className="fb-text-xs fb-text-red-600 fb-mt-1 fb-block">{error}</span>}
    </label>
  );
}
