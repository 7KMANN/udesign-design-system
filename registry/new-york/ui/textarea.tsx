import * as React from "react"

import { cn } from "@/lib/utils"

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    data-slot="textarea"
    className={cn(
      "flex min-h-24 w-full rounded-[var(--radius)] border border-[var(--input)] bg-[var(--background)] px-[var(--field-padding-x,0.75rem)] py-[var(--field-padding-y,0.5rem)] text-base text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:[outline:2px_solid_transparent] focus-visible:ring-[length:var(--focus-ring-width,2px)] focus-visible:ring-inset focus-visible:ring-[var(--interactive-focus)] disabled:cursor-not-allowed disabled:bg-[var(--interactive-disabled)] disabled:text-[var(--interactive-disabled-foreground)] aria-[invalid=true]:border-[var(--tone-danger-foreground)] md:text-[length:var(--text-sm,0.875rem)] md:leading-[var(--text-sm-leading,1.25rem)]",
      className,
    )}
    {...props}
  />
))
Textarea.displayName = "Textarea"

export { Textarea }
