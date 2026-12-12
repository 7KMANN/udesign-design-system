import * as React from 'react';

// A showcase-only imitation (see Card.tsx). The showcase- prefix keeps it off the shipped `ud-btn`.
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={`showcase-button showcase-button--${variant} ${className}`}
      {...props}
    />
  ),
);

Button.displayName = 'Button';
