"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"

import { asChildToRender, type AsChildProp } from "@/components/ui/as-child-shim"
import { cn } from "@/lib/utils"

// LinkTabs (wave 3, W3-22, D-92 proposed): the sections of a page, or the saved views of a list, as
// links, the underline look of TabsList variant="underline" on a <nav>. Each link is a Tab stop and
// opens where a link opens (a middle click opens a new tab); the current one carries
// aria-current="page". It renders ud-link-tabs, the static twin's classes, so the two read one
// stylesheet:
//
//   <LinkTabs aria-label="Sections">
//     <LinkTab href="?tab=overview" current>Aperçu</LinkTab>
//     <LinkTab render={<Link href="?tab=files" />}>Fichiers</LinkTab>
//   </LinkTabs>
//
// A 44 bar with a hairline at its foot; the current link in ink at 600 over a 2px
// --interactive-selected-border bar, its width held by a hidden bold copy of its label; hover and
// pressed tones on a --control-height box; never the accent. Past the width the bar scrolls sideways
// and keeps the current link in view. Tabs that switch panels inside one page with no address of
// their own are Tabs, not links.

const LinkTabs = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(({ className, children, ...props }, ref) => {
  const bar = React.useRef<HTMLElement | null>(null)
  const setRefs = React.useCallback(
    (node: HTMLElement | null) => {
      bar.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  // The current link stays in view when the bar is narrower than its links.
  React.useLayoutEffect(() => {
    const node = bar.current
    const item = node?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!node || !item || node.scrollWidth <= node.clientWidth) return
    const start = item.getBoundingClientRect().left - node.getBoundingClientRect().left + node.scrollLeft
    const end = start + item.offsetWidth
    if (start < node.scrollLeft) node.scrollLeft = start
    else if (end > node.scrollLeft + node.clientWidth) node.scrollLeft = end - node.clientWidth
  })
  return (
    <nav ref={setRefs} data-slot="link-tabs" className={cn("ud-link-tabs", className)} {...props}>
      {children}
    </nav>
  )
})
LinkTabs.displayName = "LinkTabs"

export interface LinkTabProps extends React.AnchorHTMLAttributes<HTMLAnchorElement>, AsChildProp {
  /** The page this link opens is the one shown: aria-current="page". */
  current?: boolean
  /**
   * Renders the router's link with the tab's classes and state (D-109): an element,
   * render={<Link href="?tab=files" />}, or a function, render={(props) => <Link href="?tab=files" {...props} />}.
   */
  render?: useRender.RenderProp
  /** The label as text, for the reserved width; taken from string children when not given. */
  text?: string
  /** A section that cannot be opened now: aria-disabled, and its press does nothing. */
  disabled?: boolean
}

const LinkTab = React.forwardRef<HTMLAnchorElement, LinkTabProps>((input, ref) => {
  const { children, className, current = false, disabled = false, onClick, render, text, ...props } = asChildToRender(input)
  const label = text ?? (typeof children === "string" || typeof children === "number" ? String(children) : undefined)
  const own = {
    "data-slot": "link-tab",
    "data-text": label,
    "aria-current": current ? ("page" as const) : undefined,
    "aria-disabled": disabled || undefined,
    className: cn("ud-link-tabs-item", className),
    onClick: (event: React.MouseEvent<HTMLAnchorElement>) => {
      if (disabled) {
        event.preventDefault()
        return
      }
      onClick?.(event)
    },
    children,
  }
  return useRender({ render, ref, defaultTagName: "a", props: mergeProps<"a">(own, props) })
})
LinkTab.displayName = "LinkTab"

export { LinkTab, LinkTabs }
