import * as React from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size = 'default' | 'large';

const variantClasses: Record<Variant, string> = {
  primary: 'bg-blue-700 text-white hover:bg-blue-900',
  secondary: 'bg-blue-50 text-blue-900 border border-border hover:bg-white',
  danger: 'bg-danger text-white hover:brightness-90',
  ghost: 'bg-transparent text-blue-900 hover:bg-blue-50',
};

const sizeClasses: Record<Size, string> = {
  // 44px minimum target (WCAG 2.2 Target Size).
  default: 'target px-4 py-2 text-base',
  // 48px for help-request and SOS class actions.
  large: 'target-lg px-6 py-3 text-lg font-semibold',
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button({ className, variant = 'primary', size = 'default', type = 'button', ...props }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-card font-medium transition-colors',
          'disabled:cursor-not-allowed disabled:opacity-60',
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      />
    );
  },
);
