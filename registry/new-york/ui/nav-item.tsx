"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { ChevronDown } from "lucide-react"

import { Counter } from "@/components/ui/counter"
import { cn } from "@/lib/utils"

export interface NavItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Render your router's link instead of a button: <NavItem asChild><Link href="/jobs">Jobs</Link></NavItem>. */
  asChild?: boolean
  /** The page the user is on: aria-current="page", drawn as a tab of the work panel. */
  current?: boolean
  /** A 16px lucide icon before the label, aria-hidden. */
  icon?: React.ReactNode
  /** A count at the end, as a Counter: nothing shows at 0 or when it is empty. */
  count?: number | null
}

/**
 * One navigation item of AppShell's sidebar or its phone sheet (D-69, spec 8). --nav-item-height
 * high (32 on a mouse from md, 44 on touch and below md, 40 on the floor), --radius corners, 8px
 * inline padding, a 16px icon and an 8px gap, the label in --text-body. Navigation is chrome: never
 * the accent (rule 5). The current item is a tab of the work panel (--sidebar-accent) with a 600
 * label, so it never reads as a hover. Hover and press use the ladder of the surface it sits on.
 */
const NavItem = React.forwardRef<HTMLButtonElement, NavItemProps>(
  ({ asChild = false, current = false, icon, count, className, children, type, ...props }, ref) => {
    const content = (label: React.ReactNode) => (
      <>
        {icon}
        <span data-slot="nav-item-label" className="min-w-0 flex-1 truncate">
          {label}
        </span>
        <Counter count={count} />
      </>
    )
    // The slot goes before the caller's props, so a caller can set its own (README "Install registry components").
    const shared = {
      "aria-current": current ? ("page" as const) : props["aria-current"],
      className: cn(
        "flex h-[var(--nav-item-height,var(--control-height))] min-h-[var(--touch-target-min)] w-full cursor-pointer items-center gap-2 rounded-[var(--radius)] bg-transparent px-2 text-left text-[length:var(--text-body)] leading-[var(--text-body-leading,1.25rem)] text-inherit no-underline [&_svg]:size-4 [&_svg]:shrink-0",
        // The press and its easing in one string: Tailwind 4 scales through `scale`, 3 through `transform`.
        // Hover leaves a pressed, disabled or current item alone, so the press steps the fill: a hover
        // that outranked it left only the 0.995 scale, which reads as nothing.
        "transition-[transform,scale,background-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:[&:not(:disabled):not(:active):not([aria-current=page])]:bg-[var(--interactive-hover)] active:scale-[var(--motion-press-scale-subtle)] active:bg-[var(--interactive-pressed)]",
        "aria-[current=page]:bg-[var(--sidebar-accent)] aria-[current=page]:font-semibold aria-[current=page]:text-[var(--sidebar-accent-foreground)] aria-[current=page]:not-disabled:active:bg-[var(--interactive-pressed)]",
        // Forced colours drop the fill, which would leave the current page on weight alone: it is filled
        // with Highlight there, as ud-nav-item's is (W2-36, Δ-118).
        "forced-colors:aria-[current=page]:[forced-color-adjust:none] forced-colors:aria-[current=page]:bg-[color:Highlight]! forced-colors:aria-[current=page]:text-[color:HighlightText]!",
        // Disabled: not-allowed, no press, and the label dims, the current item's too, as ud-nav-item's does.
        "focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:active:scale-100 disabled:bg-transparent disabled:text-[var(--interactive-disabled-foreground)] disabled:aria-[current=page]:text-[var(--interactive-disabled-foreground)]",
        className,
      ),
    }
    if (asChild && React.isValidElement<{ children?: React.ReactNode }>(children)) {
      return (
        <Slot ref={ref} data-slot="nav-item" {...props} {...shared}>
          {React.cloneElement(children, undefined, content(children.props.children))}
        </Slot>
      )
    }
    return (
      <button ref={ref} data-slot="nav-item" type={type ?? "button"} {...props} {...shared}>
        {content(children)}
      </button>
    )
  },
)
NavItem.displayName = "NavItem"

export interface NavGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** The group's heading, which is also the button that shows and hides its items. */
  label: React.ReactNode
  /** Open when it first renders, uncontrolled. Defaults to open. */
  defaultOpen?: boolean
  /** Controlled open state, with onOpenChange. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

/**
 * A titled group of NavItems. Its heading (12/16, 600, muted) is a disclosure button with
 * aria-expanded, so a long sidebar can fold a group away; the items sit below it.
 */
const NavGroup = React.forwardRef<HTMLDivElement, NavGroupProps>(
  ({ label, defaultOpen = true, open: openProp, onOpenChange, className, children, ...props }, ref) => {
    const [own, setOwn] = React.useState(defaultOpen)
    const open = openProp ?? own
    const id = React.useId()
    const toggle = () => {
      if (openProp === undefined) setOwn(!open)
      onOpenChange?.(!open)
    }
    return (
      <div ref={ref} data-slot="nav-group" data-state={open ? "open" : "closed"} className={cn("grid gap-px", className)} {...props}>
        <button
          type="button"
          id={`${id}-heading`}
          aria-expanded={open}
          aria-controls={`${id}-items`}
          onClick={toggle}
          data-slot="nav-group-heading"
          className="flex min-h-[var(--touch-target-min)] w-full cursor-pointer items-center gap-1 rounded-[var(--radius)] bg-transparent px-2 text-left text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] font-semibold text-[var(--muted-foreground)] transition-[background-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:bg-[var(--interactive-hover)] active:bg-[var(--interactive-pressed)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)]"
        >
          <span className="min-w-0 flex-1 truncate">{label}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-3 shrink-0 transition-transform duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)]",
              !open && "-rotate-90",
            )}
          />
        </button>
        <div id={`${id}-items`} role="group" aria-labelledby={`${id}-heading`} hidden={!open} className={cn("grid gap-px", !open && "hidden")}>
          {children}
        </div>
      </div>
    )
  },
)
NavGroup.displayName = "NavGroup"

export { NavGroup, NavItem }
