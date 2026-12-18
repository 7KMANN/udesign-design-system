"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

// Fold (v5.1.0, Δ-276 proposed; gap fold-with-actions): a section that folds, with its own buttons
// beside the fold, such as a garment line's Dupliquer and Retirer or a project group's Détails and its
// progress. A Disclosure's <summary> is one control and cannot hold them; the design system already
// draws this header twice inside its own parts (the Board's column, the DataTable's group heading).
//
// - <section data-slot="fold" aria-labelledby>: a region named by its title.
// - The header row: the heading (h3 by default, in the display face as a Card title is) holds the toggle, a <button> with aria-expanded and
//   aria-controls, a chevron that turns on --motion-duration-fast, then the title. The toggle hovers,
//   presses and shows its ring (rule 2), at least --touch-target-min high.
// - meta: quiet facts after the title, outside the toggle and the heading ("3 tailles", a progress).
// - actions: the section's buttons beside the toggle, never inside it (ghost or secondary, never the
//   accent on a repeated block, rule 5).
// - The body: <div data-slot="fold-body" hidden> while folded. Open by default.
// - Uncontrolled with defaultOpen, or controlled with open and onOpenChange.
//
//   <Fold title="Casquettes" meta="3 tailles" actions={<><IconButton … label="Dupliquer" /><IconButton … label="Retirer" /></>}>
//     …the line's fields…
//   </Fold>
//
// A heading that only shows or hides text is a Disclosure; a group of navigation links is a NavGroup.

export interface FoldProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The section's name: the toggle's text and the region's name. */
  title: React.ReactNode
  /** The heading's level, 3 by default. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** Quiet facts after the title, outside the toggle ("3 tailles", a progress). */
  meta?: React.ReactNode
  /** The section's buttons, beside the toggle, never inside it. */
  actions?: React.ReactNode
  /** Controlled: the page keeps the state. */
  open?: boolean
  /** Uncontrolled: open at first. Defaults to true. */
  defaultOpen?: boolean
  /** The state a press on the toggle asks for. */
  onOpenChange?: (open: boolean) => void
}

const Fold = React.forwardRef<HTMLElement, FoldProps>(
  ({ actions, children, className, defaultOpen = true, headingLevel = 3, meta, onOpenChange, open: openProp, title, ...props }, ref) => {
    const [own, setOwn] = React.useState(defaultOpen)
    const open = openProp ?? own
    const id = React.useId()
    const Heading = `h${headingLevel}` as "h2" | "h3" | "h4" | "h5" | "h6"
    const toggle = () => {
      const next = !open
      if (openProp === undefined) setOwn(next)
      onOpenChange?.(next)
    }
    return (
      <section ref={ref} data-slot="fold" data-state={open ? "open" : "closed"} aria-labelledby={`${id}-title`} className={cn("grid min-w-0 gap-2", className)} {...props}>
        <div data-slot="fold-header" className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <Heading className="m-0 flex min-w-0 [font-family:var(--font-display)] text-[length:var(--text-h3)] leading-[var(--text-body-leading,1.25rem)] font-[number:var(--fw-heading,600)]">
            <button
              type="button"
              data-slot="fold-toggle"
              aria-expanded={open}
              aria-controls={`${id}-body`}
              onClick={toggle}
              className={cn(
                "-mx-2 inline-flex min-h-[var(--touch-target-min)] min-w-0 cursor-pointer items-center gap-2 rounded-[var(--radius)] bg-transparent px-2 text-left text-inherit [font:inherit]",
                "transition-[background-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:[&:not(:active)]:bg-[var(--interactive-hover)] active:bg-[var(--interactive-pressed)]",
                "focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)]",
              )}
            >
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "size-4 shrink-0 text-[var(--muted-foreground)] transition-transform duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)]",
                  !open && "-rotate-90",
                )}
              />
              <span id={`${id}-title`} data-slot="fold-title" className="min-w-0 truncate">
                {title}
              </span>
            </button>
          </Heading>
          {meta ? (
            <div data-slot="fold-meta" className="flex min-w-0 items-center gap-2 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)] [font-variant-numeric:tabular-nums]">
              {meta}
            </div>
          ) : null}
          {actions ? (
            <div data-slot="fold-actions" className="ms-auto flex shrink-0 items-center gap-1">
              {actions}
            </div>
          ) : null}
        </div>
        <div data-slot="fold-body" id={`${id}-body`} hidden={!open} className="min-w-0">
          {children}
        </div>
      </section>
    )
  },
)
Fold.displayName = "Fold"

export { Fold }
