import * as React from "react"

import { cn } from "@/lib/utils"

export interface CounterProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The count. Nothing renders at 0, below it, or when it is empty: an empty count takes no room. */
  count?: number | null
  /** Above it the counter shows max followed by a plus sign, as 99+. The full count stays the accessible text. */
  max?: number
}

/**
 * A count beside a label, such as the jobs waiting in a nav item or a tab (D-72). The tag shape
 * (--badge-radius), the neutral tone and tabular figures, --counter-height high (18 in operations,
 * 20 in presentation) and at least as wide. Never a pill: pills stay for Switch, Avatar and the
 * slider thumb (ban 12). It says how many, not what: the label beside it names what is counted.
 */
const Counter = React.forwardRef<HTMLSpanElement, CounterProps>(({ count, max, className, ...props }, ref) => {
  if (typeof count !== "number" || !Number.isFinite(count) || count <= 0) return null
  const over = max !== undefined && count > max
  return (
    <span
      ref={ref}
      data-slot="counter"
      className={cn(
        "inline-flex h-[var(--counter-height,1.25rem)] min-w-[var(--counter-height,1.25rem)] shrink-0 items-center justify-center rounded-[var(--badge-radius,4px)] bg-[var(--tone-neutral-surface)] px-1 text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] font-medium text-[var(--tone-neutral-foreground)] [font-family:var(--font-numeric)] [font-variant-numeric:tabular-nums]",
        className,
      )}
      {...props}
    >
      {over ? (
        <>
          <span aria-hidden="true">{`${max}+`}</span>
          <span className="sr-only">{count}</span>
        </>
      ) : (
        count
      )}
    </span>
  )
})
Counter.displayName = "Counter"

export { Counter }
