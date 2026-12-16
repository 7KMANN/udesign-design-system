// Frozen v4.3.0 copy of registry/new-york/ui/tabs.tsx on Radix, taken with git show at wave 5 slice 1 (W5-05,
// Δ-221). The workbench compare block draws it beside the v5 part on Base UI. Never edit it; it goes
// after Kaleb's approval, in v5.1.0, with the Radix devDependencies.
"use client"

import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"

import { cn } from "@/lib/utils"

const Tabs = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Root>, React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>>(
  (props, ref) => <TabsPrimitive.Root ref={ref} data-slot="tabs" {...props} />,
)
Tabs.displayName = TabsPrimitive.Root.displayName

/**
 * The two looks (W3-21, D-92 proposed). track: the filled segmented list on --muted, the default in
 * v4.2.0, so no consumer's tabs change on re-add. underline: tabs that switch the sections of a page
 * or a record, as GitHub and Linear draw them: the ud-link-tabs classes of dist/tokens.css (the
 * static twin, LinkTabs), a 44 bar with a hairline at its foot, the current tab in ink at 600 over a
 * 2px --interactive-selected-border bar, its width held by a hidden bold copy of its label, so
 * nothing moves when it becomes current. Never the accent in either.
 */
export type TabsVariant = "track" | "underline"

const TabsVariantContext = React.createContext<TabsVariant>("track")

export interface TabsListProps extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> {
  variant?: TabsVariant
}

/** Scrolls a bar sideways, never the page, until the item shows. */
export function keepInView(bar: HTMLElement | null, item: HTMLElement | null) {
  if (!bar || !item || bar.scrollWidth <= bar.clientWidth) return
  const start = item.getBoundingClientRect().left - bar.getBoundingClientRect().left + bar.scrollLeft
  const end = start + item.offsetWidth
  if (start < bar.scrollLeft) bar.scrollLeft = start
  else if (end > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = end - bar.clientWidth
}

// The track: the list is a muted fill, so a tab on it reads the canvas ladder (W1-23): in the work
// panel the panel's own hover equals the muted fill and would not show. An inactive tab hovers; the
// selected one keeps its fill, and a press shows on both. A disabled tab shows not-allowed and
// neither hovers nor presses. In forced colours every tab's transparent border shows as its edge,
// and the selected tab is filled with Highlight, so it never rests on weight alone (W2-36, Δ-118);
// the fill is important so a press or a hover, whose own colours would show once the system palette
// is off, never leaves HighlightText on them. A selected tab that is disabled keeps the system's
// GrayText and is underlined instead.
// The underline: the bar keeps the current tab in view as it scrolls sideways (Left and Right move
// and activate, Radix's automatic mode).
const TabsList = React.forwardRef<React.ElementRef<typeof TabsPrimitive.List>, TabsListProps>(({ className, variant = "track", ...props }, ref) => {
  const bar = React.useRef<HTMLDivElement | null>(null)
  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      bar.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  React.useEffect(() => {
    const node = bar.current
    if (variant !== "underline" || !node) return
    const follow = () => keepInView(node, node.querySelector<HTMLElement>('[role="tab"][data-state="active"]'))
    follow()
    const observer = new MutationObserver(follow)
    observer.observe(node, { attributes: true, subtree: true, attributeFilter: ["data-state"] })
    return () => observer.disconnect()
  }, [variant])
  return (
    <TabsVariantContext.Provider value={variant}>
      <TabsPrimitive.List
        ref={setRefs}
        data-slot="tabs-list"
        data-variant={variant}
        className={cn(
          variant === "underline"
            ? "ud-link-tabs"
            : "inline-flex min-h-[var(--touch-target-min)] items-center rounded-[var(--radius)] bg-[var(--muted)] p-1 text-[var(--muted-foreground)] [--interactive-hover:var(--canvas-hover)] [--interactive-pressed:var(--canvas-pressed)]",
          className,
        )}
        {...props}
      />
    </TabsVariantContext.Provider>
  )
})
TabsList.displayName = TabsPrimitive.List.displayName

export interface TabsTriggerProps extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> {
  /** The label as text, for the underline's reserved width; taken from string children when not given. */
  text?: string
}

const trackTrigger =
  "inline-flex min-h-[var(--touch-target-min)] cursor-pointer items-center justify-center whitespace-nowrap rounded-[var(--radius-sm)] border border-transparent px-3 py-1.5 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] font-medium transition-[transform,scale,background-color,color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:bg-[var(--interactive-hover)] hover:text-[var(--foreground)] active:scale-[var(--motion-press-scale)] active:bg-[var(--interactive-pressed)] active:text-[var(--foreground)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:active:scale-100 disabled:bg-transparent disabled:text-[var(--interactive-disabled-foreground)] data-[state=active]:border-[var(--interactive-selected-border)] data-[state=active]:bg-[var(--interactive-selected)] data-[state=active]:text-[var(--interactive-selected-foreground)] [&[data-state=active]:enabled:active]:bg-[var(--interactive-pressed)] [&:disabled[data-state=active]]:bg-[var(--interactive-disabled)] [&:disabled[data-state=active]]:text-[var(--interactive-disabled-foreground)] forced-colors:data-[state=active]:enabled:[forced-color-adjust:none] forced-colors:data-[state=active]:enabled:border-[color:Highlight]! forced-colors:data-[state=active]:enabled:bg-[color:Highlight]! forced-colors:data-[state=active]:enabled:text-[color:HighlightText]! forced-colors:[&:disabled[data-state=active]]:underline forced-colors:[&:disabled[data-state=active]]:underline-offset-4"

const TabsTrigger = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Trigger>, TabsTriggerProps>(({ children, className, text, ...props }, ref) => {
  const variant = React.useContext(TabsVariantContext)
  const label = text ?? (typeof children === "string" || typeof children === "number" ? String(children) : undefined)
  return (
    <TabsPrimitive.Trigger
      ref={ref}
      data-slot="tabs-trigger"
      data-text={variant === "underline" ? label : undefined}
      className={cn(variant === "underline" ? "ud-link-tabs-item" : trackTrigger, className)}
      {...props}
    >
      {children}
    </TabsPrimitive.Trigger>
  )
})
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName

const TabsContent = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Content>, React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>>(
  ({ className, ...props }, ref) => <TabsPrimitive.Content ref={ref} data-slot="tabs-content" className={cn("mt-2 focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)]", className)} {...props} />,
)
TabsContent.displayName = TabsPrimitive.Content.displayName

export { Tabs, TabsContent, TabsList, TabsTrigger }
