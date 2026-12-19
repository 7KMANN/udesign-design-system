"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// Disclosure (wave 4, W4-25, Δ-208 proposed, under D-95): a heading that shows or hides the text
// under it, for detail most people skip, such as a question and its answer. The React twin of
// ud-disclosure (D-74), with the same markup, so both read one stylesheet:
//
//   <details class="ud-disclosure"><summary>Comment choisir sa taille</summary><p>…</p></details>
//
// - A native <details> and <summary>: the browser gives it the keyboard (Enter and Space on the
//   summary), the open state and its announcement, with no script; the chevron turns on
//   --motion-duration-fast. In operations it leads the words, in presentation it ends them (v5.2.0).
//   The summary hovers, presses and shows its focus ring (rule 2).
// - Uncontrolled with defaultOpen, or controlled with open and onOpenChange, read from the element's
//   toggle event: a controlled one the page keeps shut stays shut.
// - Several in a row separate by space, never by lines (D-70). A group of navigation links is
//   NavGroup, never a Disclosure.
//
//   <Disclosure summary="Comment choisir sa taille"><p>Comparez avec un vêtement…</p></Disclosure>
//   <Disclosure summary="Détails" open={open} onOpenChange={setOpen}>…</Disclosure>

export interface DisclosureProps extends Omit<React.DetailsHTMLAttributes<HTMLElement>, "open" | "onToggle"> {
  /** The heading the person presses: the <summary>'s content. */
  summary: React.ReactNode
  /** Controlled: the page keeps the state. */
  open?: boolean
  /** Uncontrolled: open at first. */
  defaultOpen?: boolean
  /** The new state, from the element's toggle event. */
  onOpenChange?: (open: boolean) => void
  /** The toggle event itself, after onOpenChange. */
  onToggle?: React.ReactEventHandler<HTMLDetailsElement>
  /** The <summary>'s own classes. */
  summaryClassName?: string
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

const Disclosure = React.forwardRef<HTMLDetailsElement, DisclosureProps>(
  ({ children, className, defaultOpen, onOpenChange, onToggle, open, summary, summaryClassName, ...props }, ref) => {
    const node = React.useRef<HTMLDetailsElement | null>(null)
    const setRefs = React.useCallback(
      (element: HTMLDetailsElement | null) => {
        node.current = element
        if (typeof ref === "function") ref(element)
        else if (ref) ref.current = element
      },
      [ref],
    )
    // The first state only: after it, the element keeps its own (uncontrolled) or the page's.
    const [initial] = React.useState(() => open ?? defaultOpen ?? false)
    // The state the element last told: a browser fires toggle for a <details open> as it mounts,
    // which is no change.
    const known = React.useRef(initial)
    const [, rerender] = React.useReducer((count: number) => count + 1, 0)
    // Controlled: the element follows the page on every render, so a toggle the page did not take
    // goes back.
    useIsomorphicLayoutEffect(() => {
      if (open !== undefined && node.current && node.current.open !== open) node.current.open = open
    })
    return (
      <details
        ref={setRefs}
        data-slot="disclosure"
        className={cn("ud-disclosure", className)}
        open={initial}
        onToggle={(event) => {
          const now = event.currentTarget.open
          const before = open ?? known.current
          known.current = now
          if (now !== before) onOpenChange?.(now)
          onToggle?.(event)
          if (open !== undefined) rerender()
        }}
        {...props}
      >
        <summary className={summaryClassName}>{summary}</summary>
        {children}
      </details>
    )
  },
)
Disclosure.displayName = "Disclosure"

export { Disclosure }
