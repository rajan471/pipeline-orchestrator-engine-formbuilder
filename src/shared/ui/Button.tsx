import { type ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
}

export function Button({ variant = 'primary', className, children, ...rest }: ButtonProps): JSX.Element {
  return (
    <button
      {...rest}
      className={clsx(
        'fb-inline-flex fb-items-center fb-gap-1 fb-px-3 fb-py-1.5 fb-rounded-md fb-text-sm fb-font-medium fb-transition-colors disabled:fb-opacity-50 disabled:fb-pointer-events-none',
        {
          'fb-bg-blue-600 fb-text-white hover:fb-bg-blue-700': variant === 'primary',
          'fb-bg-gray-100 fb-text-gray-800 hover:fb-bg-gray-200': variant === 'secondary',
          'fb-bg-transparent fb-text-gray-600 hover:fb-bg-gray-100': variant === 'ghost',
          'fb-bg-red-600 fb-text-white hover:fb-bg-red-700': variant === 'danger',
        },
        className,
      )}
    >
      {children}
    </button>
  );
}
