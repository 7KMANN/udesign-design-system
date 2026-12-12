import * as React from "react"

import { cn } from "@/lib/utils"

const Field = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} data-slot="field" className={cn("group/field grid gap-2", className)} {...props} />,
)
Field.displayName = "Field"

const FieldLabel = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => <label ref={ref} data-slot="field-label" className={cn("text-[length:var(--text-sm,0.875rem)] font-medium leading-none group-has-[:disabled]/field:cursor-not-allowed group-has-[:disabled]/field:text-[var(--interactive-disabled-foreground)]", className)} {...props} />,
)
FieldLabel.displayName = "FieldLabel"

const FieldDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => <p ref={ref} data-slot="field-description" className={cn("text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]", className)} {...props} />,
)
FieldDescription.displayName = "FieldDescription"

const FieldError = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, role = "alert", ...props }, ref) => <p ref={ref} data-slot="field-error" role={role} className={cn("text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--tone-danger-foreground)]", className)} {...props} />,
)
FieldError.displayName = "FieldError"

export { Field, FieldDescription, FieldError, FieldLabel }
