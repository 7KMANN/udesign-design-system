"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"

import { cn } from "@/lib/utils"

// On Base UI's Tabs since v5.0.0 (W5-07, D-109, Δ-223). The v4 props are kept and mapped here:
// activationMode "automatic" (the default, a tab activates as the arrows reach it) is Base UI's
// activateOnFocus, "manual" waits for Enter or Space; loop is loopFocus. TabsContent takes Base UI's
// keepMounted in place of Radix's forceMount (a Breaking change; the codemod renames it). The current tab carries data-active and aria-selected="true", where Radix wrote
// a state attribute of "active"; a disabled tab carries data-disabled and aria-disabled, not the disabled
// attribute, and stays focusable (Base UI's focusableWhenDisabled), so the looks below read
// data-disabled.
type TabsActivation = "automatic" | "manual"

const TabsActivationContext = React.createContext<TabsActivation>("automatic")

export interface TabsProps extends Omit<React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>, "className" | "onValueChange" | "render"> {
  className?: string
  /** The new tab's value; Base UI's details come second. */
  onValueChange?: (value: string, details: TabsPrimitive.Root.ChangeEventDetails) => void
  /** "automatic" (the default): the arrows activate the tab they reach. "manual": Enter or Space does. */
  activationMode?: TabsActivation
}

const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(({ activationMode = "automatic", onValueChange, ...props }, ref) => (
  <TabsActivationContext.Provider value={activationMode}>
    <TabsPrimitive.Root ref={ref} data-slot="tabs" onValueChange={onValueChange as TabsPrimitive.Root.Props["onValueChange"]} {...props} />
  </TabsActivationContext.Provider>
))
Tabs.displayName = "Tabs"

/**
 * The two looks (W3-21, D-92). underline, the default since v5.2.0 (Q-03): tabs that switch the
 * sections of a page or a record, as GitHub and Linear draw them: the ud-link-tabs classes of
 * dist/tokens.css (the static twin, LinkTabs), a 44 bar with a hairline at its foot, the current tab
 * in ink at 600 over a 2px --interactive-selected-border bar, its width held by a hidden bold copy of
 * its label, so nothing moves when it becomes current. track: the filled list on --muted, the default
 * until v5.1.0; deprecated, it stays for one release. A choice of a few views of the same data is a
 * ChoiceGroup variant="segmented", not tabs (D-92, D-93). Never the accent in either.
 */
export type TabsVariant = "track" | "underline"

const TabsVariantContext = React.createContext<TabsVariant>("underline")

export interface TabsListProps extends Omit<React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>, "className" | "render" | "activateOnFocus" | "loopFocus"> {
  className?: string
  /**
   * "underline" (the default since v5.2.0): the sections of a page or a record. "track" is deprecated
   * and goes in v6.0.0: a choice of a few views of the same data is ChoiceGroup variant="segmented".
   */
  variant?: TabsVariant
  /** The arrows wrap from the last tab to the first (the default), as Radix's loop. */
  loop?: boolean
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
// and activate, the automatic mode).
const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(({ className, loop = true, variant = "underline", ...props }, ref) => {
  const activation = React.useContext(TabsActivationContext)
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
    const follow = () => keepInView(node, node.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]'))
    follow()
    const observer = new MutationObserver(follow)
    observer.observe(node, { attributes: true, subtree: true, attributeFilter: ["aria-selected"] })
    return () => observer.disconnect()
  }, [variant])
  return (
    <TabsVariantContext.Provider value={variant}>
      <TabsPrimitive.List
        ref={setRefs}
        data-slot="tabs-list"
        activateOnFocus={activation === "automatic"}
        loopFocus={loop}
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
TabsList.displayName = "TabsList"

export interface TabsTriggerProps extends Omit<React.ComponentPropsWithoutRef<typeof TabsPrimitive.Tab>, "className" | "render"> {
  className?: string
  /**
   * Renders another element in the tab's place (D-109). One that is not a <button> needs
   * nativeButton={false}; the wrapper sets it for an element whose type is not "button".
   */
  render?: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Tab>["render"]
  /** The label as text, for the underline's reserved width; taken from string children when not given. */
  text?: string
}

const trackTrigger =
  "inline-flex min-h-[var(--touch-target-min)] cursor-pointer items-center justify-center whitespace-nowrap rounded-[var(--radius-sm)] border border-transparent px-3 py-1.5 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] font-medium transition-[transform,scale,background-color,color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:bg-[var(--interactive-hover)] hover:text-[var(--foreground)] active:scale-[var(--motion-press-scale)] active:bg-[var(--interactive-pressed)] active:text-[var(--foreground)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)] data-[disabled]:cursor-not-allowed data-[disabled]:active:scale-100 data-[disabled]:bg-transparent data-[disabled]:text-[var(--interactive-disabled-foreground)] data-[active]:border-[var(--interactive-selected-border)] data-[active]:bg-[var(--interactive-selected)] data-[active]:text-[var(--interactive-selected-foreground)] [&[data-active]:not([data-disabled]):active]:bg-[var(--interactive-pressed)] [&[data-disabled][data-active]]:bg-[var(--interactive-disabled)] [&[data-disabled][data-active]]:text-[var(--interactive-disabled-foreground)] forced-colors:[&[data-active]:not([data-disabled])]:[forced-color-adjust:none] forced-colors:[&[data-active]:not([data-disabled])]:border-[color:Highlight]! forced-colors:[&[data-active]:not([data-disabled])]:bg-[color:Highlight]! forced-colors:[&[data-active]:not([data-disabled])]:text-[color:HighlightText]! forced-colors:[&[data-disabled][data-active]]:underline forced-colors:[&[data-disabled][data-active]]:underline-offset-4"

const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>((input, ref) => {
  const { children, className, nativeButton, render, text, ...props } = input
  const variant = React.useContext(TabsVariantContext)
  const label = text ?? (typeof children === "string" || typeof children === "number" ? String(children) : undefined)
  return (
    <TabsPrimitive.Tab
      ref={ref as React.Ref<HTMLElement>}
      data-slot="tabs-trigger"
      data-text={variant === "underline" ? label : undefined}
      render={render}
      nativeButton={nativeButton ?? (render === undefined || (React.isValidElement(render) && render.type === "button"))}
      className={cn(variant === "underline" ? "ud-link-tabs-item" : trackTrigger, className)}
      {...props}
    >
      {children}
    </TabsPrimitive.Tab>
  )
})
TabsTrigger.displayName = "TabsTrigger"

export interface TabsContentProps extends Omit<React.ComponentPropsWithoutRef<typeof TabsPrimitive.Panel>, "className" | "render"> {
  className?: string
}

// keepMounted (Base UI's, v4's forceMount): the panel stays in the page, hidden, while another tab is
// open.
const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(({ className, ...props }, ref) => (
  <TabsPrimitive.Panel
    ref={ref}
    data-slot="tabs-content"
    className={cn("mt-2 focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)]", className)}
    {...props}
  />
))
TabsContent.displayName = "TabsContent"

export { Tabs, TabsContent, TabsList, TabsTrigger }
