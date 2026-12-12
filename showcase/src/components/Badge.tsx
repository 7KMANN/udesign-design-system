import * as React from 'react';

// A showcase-only imitation (see Card.tsx). The showcase- prefix keeps it off the shipped `ud-badge`.
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'progress' | 'brand';
  solid?: boolean;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className = '', variant = 'neutral', solid = false, children, ...props }, ref) => (
    <span
      ref={ref}
      className={`showcase-badge tone-${variant}${solid ? ' tone-solid' : ''} ${className}`}
      {...props}
    >
      <span className="showcase-badge__marker" aria-hidden="true" />
      {children}
    </span>
  ),
);

Badge.displayName = 'Badge';
