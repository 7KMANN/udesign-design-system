"use client"

import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"

import { cn } from "@/lib/utils"

const Tabs = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Root>, React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>>(
  (props, ref) => <TabsPrimitive.Root ref={ref} data-slot="tabs" {...props} />,
)
Tabs.displayName = TabsPrimitive.Root.displayName

// The list is a muted fill, so a tab on it reads the canvas ladder (W1-23): in the work panel the
// panel's own hover equals the muted fill and would not show. An inactive tab hovers; the selected
// one keeps its fill, and a press shows on both. A disabled tab shows not-allowed and neither hovers
// nor presses. In forced colours every tab's transparent border shows as its edge, and the selected
// tab is filled with Highlight, so it never rests on weight alone (W2-36, Δ-118); the fill is
// important so a press or a hover, whose own colours would show once the system palette is off,
// never leaves HighlightText on them. A selected tab that is disabled keeps the system's GrayText
// and is underlined instead.
const TabsList = React.forwardRef<React.ElementRef<typeof TabsPrimitive.List>, React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>>(
  ({ className, ...props }, ref) => <TabsPrimitive.List ref={ref} data-slot="tabs-list" className={cn("inline-flex min-h-[var(--touch-target-min)] items-center rounded-[var(--radius)] bg-[var(--muted)] p-1 text-[var(--muted-foreground)] [--interactive-hover:var(--canvas-hover)] [--interactive-pressed:var(--canvas-pressed)]", className)} {...props} />,
)
TabsList.displayName = TabsPrimitive.List.displayName

const TabsTrigger = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Trigger>, React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>>(
  ({ className, ...props }, ref) => <TabsPrimitive.Trigger ref={ref} data-slot="tabs-trigger" className={cn("inline-flex min-h-[var(--touch-target-min)] cursor-pointer items-center justify-center whitespace-nowrap rounded-[var(--radius-sm)] border border-transparent px-3 py-1.5 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] font-medium transition-[transform,scale,background-color,color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:bg-[var(--interactive-hover)] hover:text-[var(--foreground)] active:scale-[var(--motion-press-scale)] active:bg-[var(--interactive-pressed)] active:text-[var(--foreground)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:active:scale-100 disabled:bg-transparent disabled:text-[var(--interactive-disabled-foreground)] data-[state=active]:border-[var(--interactive-selected-border)] data-[state=active]:bg-[var(--interactive-selected)] data-[state=active]:text-[var(--interactive-selected-foreground)] [&[data-state=active]:enabled:active]:bg-[var(--interactive-pressed)] [&:disabled[data-state=active]]:bg-[var(--interactive-disabled)] [&:disabled[data-state=active]]:text-[var(--interactive-disabled-foreground)] forced-colors:data-[state=active]:enabled:[forced-color-adjust:none] forced-colors:data-[state=active]:enabled:border-[color:Highlight]! forced-colors:data-[state=active]:enabled:bg-[color:Highlight]! forced-colors:data-[state=active]:enabled:text-[color:HighlightText]! forced-colors:[&:disabled[data-state=active]]:underline forced-colors:[&:disabled[data-state=active]]:underline-offset-4", className)} {...props} />,
)
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName

const TabsContent = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Content>, React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>>(
  ({ className, ...props }, ref) => <TabsPrimitive.Content ref={ref} data-slot="tabs-content" className={cn("mt-2 focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)]", className)} {...props} />,
)
TabsContent.displayName = TabsPrimitive.Content.displayName

export { Tabs, TabsContent, TabsList, TabsTrigger }
