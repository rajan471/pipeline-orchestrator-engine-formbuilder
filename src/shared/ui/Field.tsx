import { type InputHTMLAttributes } from 'react';
import { clsx } from 'clsx';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function Field({ label, error, hint, className, id, ...rest }: FieldProps): JSX.Element {
  const fieldId = id ?? label.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="fb-flex fb-flex-col fb-gap-1">
      <label htmlFor={fieldId} className="fb-text-sm fb-font-medium fb-text-gray-700">
        {label}
        {rest.required && <span className="fb-text-red-500 fb-ml-0.5">*</span>}
      </label>
      <input
        id={fieldId}
        {...rest}
        className={clsx(
          'fb-px-3 fb-py-1.5 fb-border fb-rounded-md fb-text-sm fb-bg-white focus:fb-outline-none focus:fb-ring-2 focus:fb-ring-blue-500 disabled:fb-bg-gray-50 disabled:fb-text-gray-400',
          error ? 'fb-border-red-400' : 'fb-border-gray-300',
          className,
        )}
      />
      {hint && <span className="fb-text-xs fb-text-gray-500">{hint}</span>}
      {error && <span className="fb-text-xs fb-text-red-600">{error}</span>}
    </div>
  );
}
