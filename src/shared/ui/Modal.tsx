import { type ReactNode, useEffect } from 'react';
import { Button } from './Button.js';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function Modal({ title, onClose, children, footer }: ModalProps): JSX.Element {
  useEffect(() => {
    const handler = (e: KeyboardEvent): void => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="fb-fixed fb-inset-0 fb-z-50 fb-flex fb-items-center fb-justify-center fb-bg-black/40">
      <div className="fb-bg-white fb-rounded-lg fb-shadow-xl fb-w-full fb-max-w-lg fb-mx-4 fb-flex fb-flex-col fb-max-h-[90vh]">
        <header className="fb-flex fb-items-center fb-justify-between fb-px-5 fb-py-3 fb-border-b">
          <h2 className="fb-font-semibold fb-text-base">{title}</h2>
          <Button variant="ghost" onClick={onClose} className="fb-px-1.5">✕</Button>
        </header>
        <div className="fb-flex-1 fb-overflow-auto fb-px-5 fb-py-4">{children}</div>
        {footer && <footer className="fb-border-t fb-px-5 fb-py-3 fb-flex fb-justify-end fb-gap-2">{footer}</footer>}
      </div>
    </div>
  );
}
