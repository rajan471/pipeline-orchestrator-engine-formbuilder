import type { RendererProps } from '../ComponentRegistry.js';

/**
 * Layout-only components — they don't collect a value, just render visual
 * structure. The form runtime still passes value/onChange via RendererProps;
 * we ignore them.
 */

export function SectionHeaderC({ label }: RendererProps): JSX.Element {
  return <h3 className="fb-text-base fb-font-semibold fb-mt-3 fb-mb-2">{label}</h3>;
}

export function TextBlockC({ label, helperText }: RendererProps): JSX.Element {
  return (
    <div className="fb-text-sm fb-text-gray-700 fb-mb-3 fb-whitespace-pre-wrap">
      {helperText ?? label}
    </div>
  );
}

export function DividerC(): JSX.Element {
  return <hr className="fb-my-3 fb-border-gray-200" />;
}

export function SpacerC(): JSX.Element {
  return <div className="fb-h-3" />;
}

export function ImageC({ label, value }: RendererProps): JSX.Element {
  const src = (value as string | undefined) ?? '';
  return (
    <figure className="fb-mb-3">
      {src && <img src={src} alt={label} className="fb-max-w-full fb-rounded fb-border" />}
      <figcaption className="fb-text-xs fb-text-gray-500 fb-mt-1">{label}</figcaption>
    </figure>
  );
}
