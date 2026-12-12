import * as React from "react"

import { cn } from "@/lib/utils"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, ...props }, ref) => (
  <input
    ref={ref}
    data-slot="input"
    type={type}
    className={cn(
      "flex h-[var(--control-height)] min-h-[var(--touch-target-min)] w-full rounded-[var(--radius)] border border-[var(--input)] bg-[var(--background)] px-[var(--field-padding-x,0.75rem)] py-[var(--field-padding-y,0.5rem)] text-base text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:bg-[var(--interactive-disabled)] disabled:text-[var(--interactive-disabled-foreground)] aria-[invalid=true]:border-[var(--tone-danger-foreground)] md:text-[length:var(--text-sm,0.875rem)] md:leading-[var(--text-sm-leading,1.25rem)]",
      className,
    )}
    {...props}
  />
))
Input.displayName = "Input"

export { Input }
