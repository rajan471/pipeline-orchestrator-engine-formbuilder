import type { RendererProps } from '../ComponentRegistry.js';

export function FileUploadC({ name, label, value, onChange, error, helperText, ariaLabel }: RendererProps): JSX.Element {
  const fileName = value instanceof File ? value.name : typeof value === 'string' ? value : null;
  return (
    <div className="fb-mb-3">
      <span className="fb-block fb-text-sm fb-font-medium fb-mb-1">{label}</span>
      <label className="fb-flex fb-flex-col fb-items-center fb-justify-center fb-border-2 fb-border-dashed fb-border-gray-300 fb-rounded fb-p-4 fb-cursor-pointer hover:fb-border-blue-400 fb-transition-colors">
        <input
          name={name}
          type="file"
          aria-label={ariaLabel ?? label}
          className="fb-sr-only"
          onChange={e => { const f = e.target.files?.[0]; if (f) onChange(f); }}
        />
        {fileName ? (
          <span className="fb-text-sm fb-text-gray-700">{fileName}</span>
        ) : (
          <span className="fb-text-sm fb-text-gray-500">Click to upload or drag and drop</span>
        )}
      </label>
      {helperText && !error && <span className="fb-text-xs fb-text-gray-500 fb-mt-1 fb-block">{helperText}</span>}
      {error && <span className="fb-text-xs fb-text-red-600 fb-mt-1 fb-block">{error}</span>}
    </div>
  );
}
