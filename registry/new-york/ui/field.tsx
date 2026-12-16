import * as React from "react"

import { cn } from "@/lib/utils"

// Field: a label, its control, a line of help and the error, --space-2 apart (DESIGN.md "Layout").
// FieldSet, FieldLegend, FieldGroup and FieldTitle (Δ-246) group fields, with shadcn's names and
// props, so a form written for shadcn's Field family keeps working:
// - FieldSet is a <fieldset>: one group of related fields, named by its FieldLegend for assistive
//   technology. Disabled, it disables every control inside and its legend takes the disabled colour.
// - FieldLegend variant "legend" (the default) is the group's heading, --space-4 above what it heads;
//   variant "label" reads as a FieldLabel, --space-2 above, as a label sits over its control. A
//   FieldDescription right after a heading legend sits --space-2 under it, as a title's description.
// - FieldGroup stacks fields --space-4 apart (the blocks of a section); a caller's grid class wins.
// - FieldTitle names a group of controls that no one <label> can name, such as a radio group that
//   points at it with aria-labelledby. It looks like a FieldLabel.
// Text sizes come from the profile's roles (--text-body, --text-sm), so operations draws them smaller.

const labelText = "text-[length:var(--text-sm,0.875rem)] font-medium leading-none"
const disabledInField = "group-has-[:disabled]/field:cursor-not-allowed group-has-[:disabled]/field:text-[var(--interactive-disabled-foreground)]"

const Field = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} data-slot="field" className={cn("group/field grid gap-2", className)} {...props} />,
)
Field.displayName = "Field"

const FieldLabel = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => <label ref={ref} data-slot="field-label" className={cn(labelText, disabledInField, className)} {...props} />,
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

// A fieldset's legend is not one of its flex items, so the legend's own margin sets the space to
// what follows it; the pull on the description makes a heading and its description --space-2 apart.
const FieldSet = React.forwardRef<HTMLFieldSetElement, React.FieldsetHTMLAttributes<HTMLFieldSetElement>>(
  ({ className, ...props }, ref) => (
    <fieldset
      ref={ref}
      data-slot="field-set"
      className={cn(
        "group/field-set m-0 flex min-w-0 flex-col gap-4 border-0 p-0",
        "[&>[data-slot=field-legend][data-variant=legend]+[data-slot=field-description]]:-mt-2",
        className,
      )}
      {...props}
    />
  ),
)
FieldSet.displayName = "FieldSet"

type FieldLegendProps = React.HTMLAttributes<HTMLLegendElement> & {
  /** legend (the default): the group's heading. label: a label over the group's controls. */
  variant?: "legend" | "label"
}

const FieldLegend = React.forwardRef<HTMLLegendElement, FieldLegendProps>(({ className, variant = "legend", ...props }, ref) => (
  <legend
    ref={ref}
    data-slot="field-legend"
    data-variant={variant}
    className={cn(
      "p-0 group-disabled/field-set:text-[var(--interactive-disabled-foreground)]",
      variant === "label"
        ? cn(labelText, "mb-2")
        : "mb-4 text-[length:var(--text-body,1rem)] font-[number:var(--fw-heading,600)] leading-[var(--text-body-leading,1.5)]",
      className,
    )}
    {...props}
  />
))
FieldLegend.displayName = "FieldLegend"

const FieldGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} data-slot="field-group" className={cn("flex w-full flex-col gap-4", className)} {...props} />,
)
FieldGroup.displayName = "FieldGroup"

const FieldTitle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} data-slot="field-title" className={cn(labelText, disabledInField, className)} {...props} />,
)
FieldTitle.displayName = "FieldTitle"

export { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet, FieldTitle }
