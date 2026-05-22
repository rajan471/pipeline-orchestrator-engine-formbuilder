import { useState } from 'react';
import type { RendererProps } from '../ComponentRegistry.js';

interface AddressValue {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export function AddressC({ name, label, value, onChange, error, helperText }: RendererProps): JSX.Element {
  const addr = (value as AddressValue | undefined) ?? {};
  const [local, setLocal] = useState<AddressValue>(addr);

  const patch = (key: keyof AddressValue, val: string): void => {
    const next = { ...local, [key]: val };
    setLocal(next);
    onChange(next);
  };

  const inputCls = 'fb-w-full fb-px-2 fb-py-1.5 fb-border fb-rounded focus:fb-outline-none focus:fb-ring-2 focus:fb-ring-blue-500';

  return (
    <fieldset className="fb-border fb-rounded fb-p-3 fb-mb-3">
      <legend className="fb-text-sm fb-font-medium fb-px-1">{label}</legend>
      <div className="fb-space-y-2">
        <input name={`${name}.line1`} placeholder="Address line 1" value={local.line1 ?? ''} onChange={e => patch('line1', e.target.value)} className={inputCls} />
        <input name={`${name}.line2`} placeholder="Address line 2 (optional)" value={local.line2 ?? ''} onChange={e => patch('line2', e.target.value)} className={inputCls} />
        <div className="fb-grid fb-grid-cols-2 fb-gap-2">
          <input name={`${name}.city`} placeholder="City" value={local.city ?? ''} onChange={e => patch('city', e.target.value)} className={inputCls} />
          <input name={`${name}.state`} placeholder="State / Province" value={local.state ?? ''} onChange={e => patch('state', e.target.value)} className={inputCls} />
        </div>
        <div className="fb-grid fb-grid-cols-2 fb-gap-2">
          <input name={`${name}.postalCode`} placeholder="Postal code" value={local.postalCode ?? ''} onChange={e => patch('postalCode', e.target.value)} className={inputCls} />
          <input name={`${name}.country`} placeholder="Country" value={local.country ?? ''} onChange={e => patch('country', e.target.value)} className={inputCls} />
        </div>
      </div>
      {helperText && !error && <span className="fb-text-xs fb-text-gray-500 fb-mt-1 fb-block">{helperText}</span>}
      {error && <span className="fb-text-xs fb-text-red-600 fb-mt-1 fb-block">{error}</span>}
    </fieldset>
  );
}
