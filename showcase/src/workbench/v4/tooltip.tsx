// Frozen v4.3.0 copy of registry/new-york/ui/tooltip.tsx on Radix, taken with git show at wave 5 slice 1 (W5-05,
// Δ-221). The workbench compare block draws it beside the v5 part on Base UI. Never edit it; it goes
// after Kaleb's approval, in v5.1.0, with the Radix devDependencies.
"use client"

import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"

import { KbdGroup } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import { usePortalAnchor, useRegionAttributes } from "@/components/ui/use-overlay"

// Tooltip (roadmap spec 14, W2-23, D-82 proposed). A short label for a control, never anything
// interactive. It opens after --motion-delay-tooltip (400ms) on hover, at once on keyboard focus,
// and without the delay for 300ms after a neighbour's closed (Radix's skip delay). Never on touch: a
// tap neither hovers nor focuses it open. A shortcut slot shows the keys as a KbdGroup, and the
// trigger names them in aria-keyshortcuts.

/** The tooltip delay in ms, read once from --motion-delay-tooltip, as gallerySpeed reads its duration. */
let readDelay: number | undefined
function tooltipDelay(): number {
  if (readDelay !== undefined) return readDelay
  if (typeof document === "undefined") return 400
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--motion-delay-tooltip").trim()
  const value = parseFloat(raw)
  // A delay, not motion: it is not collapsed under reduced motion.
  readDelay = !raw || !Number.isFinite(value) ? 400 : raw.endsWith("ms") ? value : raw.endsWith("s") ? value * 1000 : value
  return readDelay
}

/** "mod+k" as aria-keyshortcuts writes it: "Control+K Meta+K". */
function ariaKeyshortcuts(keys: string): string {
  const names: Record<string, string> = { ctrl: "Control", alt: "Alt", shift: "Shift", enter: "Enter", escape: "Escape", tab: "Tab", space: "Space", backspace: "Backspace", delete: "Delete", up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" }
  const parts = keys.split("+").map((key) => key.trim().toLowerCase())
  const write = (mod: string) => parts.map((key) => (key === "mod" ? mod : (names[key] ?? key.toUpperCase()))).join("+")
  return parts.includes("mod") ? `${write("Control")} ${write("Meta")}` : write("")
}

// Whether a TooltipProvider is above: a Tooltip without one brings its own.
const ProviderAbove = React.createContext(false)
// The shortcut of the Tooltip around, for its trigger and its content.
const ShortcutContext = React.createContext<string | undefined>(undefined)

/** Wrap the app (or a screen) once: the delay and the skip between neighbours are shared. */
function TooltipProvider({ delayDuration, ...props }: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <ProviderAbove.Provider value>
      <TooltipPrimitive.Provider delayDuration={delayDuration ?? tooltipDelay()} {...props} />
    </ProviderAbove.Provider>
  )
}

export interface TooltipProps extends React.ComponentProps<typeof TooltipPrimitive.Root> {
  /** A shortcut the trigger runs, as KbdGroup keys: "mod+k". Shown in the content, named on the trigger. */
  shortcut?: string
}

function Tooltip({ delayDuration, shortcut, ...props }: TooltipProps) {
  const above = React.useContext(ProviderAbove)
  const root = (
    <ShortcutContext.Provider value={shortcut}>
      {/* No delay of its own unless asked: Radix lets the Root's win over the provider's, so the
          provider above (or the one it brings, at tooltipDelay()) sets it. */}
      <TooltipPrimitive.Root delayDuration={delayDuration} {...props} />
    </ShortcutContext.Provider>
  )
  return above ? root : <TooltipProvider>{root}</TooltipProvider>
}

// Never on touch, as Radix does it: a touch's hover is ignored, and a tap is a press that closes
// the tooltip, so the focus it gives the trigger does not open it (tests/e2e/overlays-slice3.spec.ts).
const TooltipTrigger = React.forwardRef<React.ElementRef<typeof TooltipPrimitive.Trigger>, React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Trigger>>(
  (props, ref) => {
    const shortcut = React.useContext(ShortcutContext)
    return <TooltipPrimitive.Trigger ref={ref} data-slot="tooltip-trigger" aria-keyshortcuts={shortcut ? ariaKeyshortcuts(shortcut) : undefined} {...props} />
  },
)
TooltipTrigger.displayName = TooltipPrimitive.Trigger.displayName

export interface TooltipContentProps extends React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content> {
  /** Where the tooltip renders, in place of <body>: for example a frame or a preview. Radix Portal's container. */
  container?: HTMLElement | null
}

// On the shared overlay surface (wave 2, plan 3.1): --popover, the one overlay edge, --shadow-3 and
// --z-tooltip, above every other layer; 6px corners. It copies the region it was opened from
// (data-scenario, data-density) onto itself (use-overlay). The shortcut sits after the label.
const TooltipContent = React.forwardRef<React.ElementRef<typeof TooltipPrimitive.Content>, TooltipContentProps>(
  ({ children, className, container, sideOffset = 6, ...props }, ref) => {
    const [anchor, anchorNode] = usePortalAnchor()
    const region = useRegionAttributes(anchorNode)
    const shortcut = React.useContext(ShortcutContext)
    return (
      <>
        {anchor}
        <TooltipPrimitive.Portal container={container}>
          <TooltipPrimitive.Content
            ref={ref}
            data-slot="tooltip-content"
            sideOffset={sideOffset}
            className={cn(
              "z-[var(--z-tooltip,70)] max-w-xs rounded-[var(--radius)] border border-[var(--overlay-border,var(--border))] bg-[var(--popover)] px-3 py-2 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--popover-foreground)] [box-shadow:var(--shadow-3)]",
              shortcut && "inline-flex items-center gap-2",
              className,
            )}
            {...region}
            {...props}
          >
            {children}
            {shortcut ? <KbdGroup keys={shortcut} data-slot="tooltip-shortcut" /> : null}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </>
    )
  },
)
TooltipContent.displayName = TooltipPrimitive.Content.displayName

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, ariaKeyshortcuts, tooltipDelay }
