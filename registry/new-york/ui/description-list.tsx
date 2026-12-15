import * as React from "react"

import { cn } from "@/lib/utils"

// Labels and their values read at a glance, such as a product's specifications (D-57): each label
// semibold beside its muted value, the labels' column as wide as the longest, within 72
// characters, as UDesign Pages sets them. A dt and dd pair may sit in a div, as HTML allows: the div
// steps aside so the pair stays on the grid. Static twin: ud-description-list.
//
// variant="dense" (wave 4, W4-13; D-98 proposed, amends D-57): the facts of a record in operations,
// such as the peek's code, client, methods and quantity. Labels 12/16 in the quiet colour, values
// 14/20 in ink, 8px between rows and 12px between the columns, no 72-character cap. The list is its
// own container: under 20rem each label sits over its value. Static twin: ud-description-list
// ud-description-list-dense. The presentation list stays the default.

type DescriptionListVariant = "default" | "dense"

const VariantContext = React.createContext<DescriptionListVariant>("default")

export interface DescriptionListProps extends React.HTMLAttributes<HTMLDListElement> {
  /** default: D-57's list. dense: a record's facts in operations (D-98). */
  variant?: DescriptionListVariant
}

const listClasses: Record<DescriptionListVariant, string> = {
  default: "m-0 grid max-w-[72ch] grid-cols-[max-content_minmax(0,1fr)] gap-x-4 gap-y-3 [&>div]:contents",
  dense: "@container m-0 grid grid-cols-[max-content_minmax(0,1fr)] items-baseline gap-x-3 gap-y-2 [&>div]:contents",
}

const DescriptionList = React.forwardRef<HTMLDListElement, DescriptionListProps>(({ className, variant = "default", ...props }, ref) => (
  <VariantContext.Provider value={variant}>
    <dl
      ref={ref}
      data-slot="description-list"
      data-variant={variant === "dense" ? "dense" : undefined}
      className={cn(listClasses[variant], className)}
      {...props}
    />
  </VariantContext.Provider>
))
DescriptionList.displayName = "DescriptionList"

// Dense: under 20rem of list, the label spans both columns over its value.
const stack = "@max-[20rem]:col-span-full"

const DescriptionTerm = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(({ className, ...props }, ref) => {
  const variant = React.useContext(VariantContext)
  return (
    <dt
      ref={ref}
      data-slot="description-term"
      className={cn(
        variant === "dense"
          ? cn("text-[length:var(--text-xs,0.75rem)] font-medium leading-[var(--text-xs-leading,1rem)] text-[var(--muted-foreground)]", stack)
          : "font-semibold",
        className,
      )}
      {...props}
    />
  )
})
DescriptionTerm.displayName = "DescriptionTerm"

// A long value wraps inside its column, never past the list's edge.
const DescriptionDetails = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(({ className, ...props }, ref) => {
  const variant = React.useContext(VariantContext)
  return (
    <dd
      ref={ref}
      data-slot="description-details"
      className={cn(
        "m-0 min-w-0 [overflow-wrap:anywhere]",
        variant === "dense"
          ? cn("text-[length:0.875rem] leading-[1.25rem] text-[var(--foreground)]", stack, "@max-[20rem]:-mt-1")
          : "text-[var(--muted-foreground)]",
        className,
      )}
      {...props}
    />
  )
})
DescriptionDetails.displayName = "DescriptionDetails"

export { DescriptionDetails, DescriptionList, DescriptionTerm }
