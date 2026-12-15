import * as React from "react"

import { cn } from "@/lib/utils"

// A card is one tone step off what it sits on (D-71). Its edge is --card-border: transparent in
// operations, where no card has a border, and the neutral line in presentation. It floats on
// --shadow-2, none in operations (ban 21). Tone never fills a card: it lives in the content, a
// badge, an icon or a figure (MetricCard). No card inside a card in operations: a rule or a list
// separates the sections of one card.
//
// Inside the work panel (AppShellPanes), a Dialog or a Sheet, which are white, a card takes
// --panel-card, the canvas tone, and inside it the fields turn back to white
// (--panel-card-field) and the canvas ladder comes back, so hover still shows on it. In
// presentation those roles alias what a card draws today, so nothing moves there. The fill is read
// through --card-fill, so a caller's own bg-* still replaces it (a selected card).
const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="card"
      className={cn(
        "rounded-[var(--radius-lg)] border-[length:var(--border-width,1px)] border-[var(--card-border,var(--border))] bg-[var(--card-fill,var(--card))] text-[var(--card-foreground)] [box-shadow:var(--shadow-2)]",
        "[:where([data-slot=app-shell-panes],[data-slot=dialog-content],[data-slot=sheet-content])_&]:[--card-fill:var(--panel-card)] [:where([data-slot=app-shell-panes],[data-slot=dialog-content],[data-slot=sheet-content])_&]:[--background:var(--panel-card-field)] [:where([data-slot=app-shell-panes],[data-slot=dialog-content],[data-slot=sheet-content])_&]:[--interactive-hover:var(--canvas-hover)] [:where([data-slot=app-shell-panes],[data-slot=dialog-content],[data-slot=sheet-content])_&]:[--interactive-pressed:var(--canvas-pressed)]",
        className,
      )}
      {...props}
    />
  ),
)
Card.displayName = "Card"

// The title at the start and, when the header holds a CardAction, that action at the end of the
// title's line: the header becomes two columns only then, so a header without one lays out as before.
const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} data-slot="card-header" className={cn("flex flex-col gap-2 p-[var(--surface-padding,1.5rem)] has-[[data-slot=card-action]]:grid has-[[data-slot=card-action]]:grid-cols-[minmax(0,1fr)_auto] has-[[data-slot=card-action]]:items-center", className)} {...props} />,
)
CardHeader.displayName = "CardHeader"

// The size comes from --text-h3 whatever the level, so `as` fixes the page outline without restyling.
type CardTitleProps = React.HTMLAttributes<HTMLHeadingElement> & { as?: "h2" | "h3" | "h4" }

const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, as: Heading = "h3", ...props }, ref) => <Heading ref={ref} data-slot="card-title" className={cn("[font-family:var(--font-display)] text-[length:var(--text-h3)] font-[number:var(--fw-heading,600)] leading-none", className)} {...props} />,
)
CardTitle.displayName = "CardTitle"

// A block, as GlobalVision's copy has it (D-105, GlobalVision Q8): a description may hold a list, a
// badge or a second paragraph, which a <p> cannot. Static twin: ud-card-description, on any element.
const CardDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} data-slot="card-description" className={cn("text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]", className)} {...props} />,
)
CardDescription.displayName = "CardDescription"

// One action on the title's line, at its end: a secondary or ghost Button, never the accent (rule 5:
// a card is a repeated block). Put it inside CardHeader, after the title.
const CardAction = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} data-slot="card-action" className={cn("col-start-2 row-start-1 flex items-center justify-self-end", className)} {...props} />,
)
CardAction.displayName = "CardAction"

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} data-slot="card-content" className={cn("p-[var(--surface-padding,1.5rem)] pt-0", className)} {...props} />,
)
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} data-slot="card-footer" className={cn("flex items-center p-[var(--surface-padding,1.5rem)] pt-0", className)} {...props} />,
)
CardFooter.displayName = "CardFooter"

export { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle }
