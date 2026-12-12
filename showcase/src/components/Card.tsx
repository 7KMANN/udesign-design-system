import * as React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
  surface?: 'card' | 'raised' | 'sunken' | 'overlay';
}

// A showcase-only imitation, kept for the Login, Dashboard and Analytics pages until they are
// rebuilt from the registry. Its classes carry the showcase- prefix so they never restyle the
// shipped static `ud-card`. It keeps `data-slot="card"`, as the registry Card has, so a proposal
// overlay's card rules still reach it, as they did when it was named `ud-card`.
export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className = '', padded = true, surface = 'card', children, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card"
      className={`showcase-card showcase-card--${surface}${padded ? ' showcase-card--padded' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  ),
);

Card.displayName = 'Card';
