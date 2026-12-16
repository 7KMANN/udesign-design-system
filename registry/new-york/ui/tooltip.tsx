"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

import { asChildToRender, type AsChildProp } from "@/components/ui/as-child-shim"
import { KbdGroup } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import { type OverlayContainer, type StateClassName, useEscapeGuard, useHostContainer, useMergedRefs, usePortalAnchor, useRegionAttributes, withBaseClassName } from "@/components/ui/use-overlay"

// Tooltip (roadmap spec 14, W2-23, D-82 proposed), on Base UI's Tooltip since v5.0.0 (W5-12; D-109,
// Δ-229 proposed). A short label for a control, never anything interactive. It opens after
// --motion-delay-tooltip (400ms) on hover, at once on keyboard focus, and without the delay for
// 300ms after a neighbour's closed (the provider's timeout). Never on touch: Base UI opens it on a
// mouse's hover and on a keyboard's focus only, so a tap does neither. A shortcut slot shows the keys
// as a KbdGroup, and the trigger names them in aria-keyshortcuts.
//
// The trigger composes with render, not asChild (asChild still works through the shim until wave 5
// slice 5):
//
//   <Tooltip shortcut="mod+k">
//     <TooltipTrigger render={<IconButton icon={<Search />} label="Rechercher" />} />
//     <TooltipContent>Rechercher</TooltipContent>
//   </Tooltip>
//
// v4's Radix names still work and map to Base UI's: delayDuration is delay, skipDelayDuration is
// timeout, disableHoverableContent is disableHoverablePopup. State attributes: the popup carries
// data-open or data-closed, data-side and data-instant; the trigger data-popup-open.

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
// The shortcut, the delay, the content's id and whether it shows, of the Tooltip around, for its
// trigger and its content.
const TooltipRootContext = React.createContext<{ shortcut?: string; delay?: number; contentId?: string; open?: boolean }>({})

export interface TooltipProviderProps extends React.ComponentProps<typeof TooltipPrimitive.Provider> {
  /** v4's name for delay. */
  delayDuration?: number
  /** v4's name for timeout. */
  skipDelayDuration?: number
}

/** Wrap the app (or a screen) once: the delay and the skip between neighbours are shared. */
function TooltipProvider({ delay, delayDuration, skipDelayDuration, timeout, ...props }: TooltipProviderProps) {
  return (
    <ProviderAbove.Provider value>
      <TooltipPrimitive.Provider delay={delay ?? delayDuration ?? tooltipDelay()} timeout={timeout ?? skipDelayDuration ?? 300} {...props} />
    </ProviderAbove.Provider>
  )
}

export interface TooltipProps extends React.ComponentProps<typeof TooltipPrimitive.Root> {
  /** A shortcut the trigger runs, as KbdGroup keys: "mod+k". Shown in the content, named on the trigger. */
  shortcut?: string
  /** This tooltip's own hover delay in ms, over the provider's (Base UI's trigger delay). */
  delay?: number
  /** v4's name for delay. */
  delayDuration?: number
  /** v4's name for disableHoverablePopup. */
  disableHoverableContent?: boolean
}

// Base UI's tooltip is visual only: it gives the popup no role and the trigger no description. The
// wrapper keeps v4's contract (Radix's): the content is role="tooltip" and, while it shows, describes
// its trigger, unless the trigger says otherwise (aria-describedby={undefined} where the tooltip
// repeats the trigger's own name, as IconButton and NavItem do).
function Tooltip({ defaultOpen, delay, delayDuration, disableHoverableContent, disableHoverablePopup, onOpenChange, open, shortcut, ...props }: TooltipProps) {
  const above = React.useContext(ProviderAbove)
  const own = delay ?? delayDuration
  const contentId = React.useId()
  const [openState, setOpenState] = React.useState(defaultOpen ?? false)
  const shown = open ?? openState
  const handleOpenChange = React.useCallback<NonNullable<TooltipProps["onOpenChange"]>>(
    (next, details) => {
      onOpenChange?.(next, details)
      if (!details.isCanceled) setOpenState(next)
    },
    [onOpenChange],
  )
  const context = React.useMemo(() => ({ shortcut, delay: own, contentId, open: shown }), [shortcut, own, contentId, shown])
  const root = (
    <TooltipRootContext.Provider value={context}>
      {/* No delay of its own unless asked: the provider above (or the one it brings, at tooltipDelay()) sets it. */}
      <TooltipPrimitive.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={handleOpenChange}
        disableHoverablePopup={disableHoverablePopup ?? disableHoverableContent}
        {...props}
      />
    </TooltipRootContext.Provider>
  )
  return above ? root : <TooltipProvider>{root}</TooltipProvider>
}

export interface TooltipTriggerProps extends React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Trigger>, AsChildProp {}

// Never on touch (tests/e2e/overlays-slice3.spec.ts): Base UI's hover is a mouse's only, and its
// focus opens on a keyboard's focus only, so the focus a tap gives the trigger does not open it.
const TooltipTrigger = React.forwardRef<HTMLButtonElement, TooltipTriggerProps>((input, ref) => {
  const { delay, ...props } = asChildToRender(input)
  const root = React.useContext(TooltipRootContext)
  return (
    <TooltipPrimitive.Trigger
      ref={ref}
      data-slot="tooltip-trigger"
      delay={delay ?? root.delay}
      aria-describedby={root.open ? root.contentId : undefined}
      aria-keyshortcuts={root.shortcut ? ariaKeyshortcuts(root.shortcut) : undefined}
      {...props}
    />
  )
})
TooltipTrigger.displayName = "TooltipTrigger"

export interface TooltipContentProps extends React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Popup> {
  /** Where the tooltip renders, in place of <body>: for example a frame or a preview. Base UI Portal's container. */
  container?: OverlayContainer
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end"
  align?: "start" | "center" | "end"
  /** Distance from the trigger, in px. 6 by default. */
  sideOffset?: number
  alignOffset?: number
  /** Room kept from the viewport's edges, in px. 8 by default. */
  collisionPadding?: number
  /** fixed by default, so a dialog's scroll does not clip it (use-overlay rule 2). */
  positionMethod?: "absolute" | "fixed"
}

// On the shared overlay surface (wave 2, plan 3.1): --popover, the one overlay edge, --shadow-3 and
// --z-tooltip, above every other layer; 6px corners. It copies the region it was opened from
// (data-scenario, data-density) onto its positioner (use-overlay). The shortcut sits after the label.
// It fades in and out on fast, and opens at once (data-instant) when a neighbour's just closed;
// reduced motion makes the fade 0ms. It holds the Escape guard, as every popup does.
const TooltipContent = React.forwardRef<HTMLDivElement, TooltipContentProps>(
  ({ align = "center", alignOffset, children, className, collisionPadding = 8, container, positionMethod = "fixed", side = "top", sideOffset = 6, ...props }, ref) => {
    const [anchor, anchorNode] = usePortalAnchor()
    const host = useHostContainer(anchorNode, container)
    const region = useRegionAttributes(anchorNode)
    // The Escape guard (use-overlay rule 3): the first Escape closes the tooltip only, not a dialog
    // under it, a consumer's own Radix one included (Radix's tooltip was a layer of its own).
    const guardRef = useEscapeGuard<HTMLDivElement>()
    const popupRef = useMergedRefs(ref, guardRef)
    const { contentId, shortcut } = React.useContext(TooltipRootContext)
    return (
      <>
        {anchor}
        <TooltipPrimitive.Portal container={host}>
          <TooltipPrimitive.Positioner
            data-slot="tooltip-positioner"
            positionMethod={positionMethod}
            side={side}
            align={align}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            collisionPadding={collisionPadding}
            className="z-[var(--z-tooltip,70)]"
            {...region}
          >
            <TooltipPrimitive.Popup
              ref={popupRef}
              id={contentId}
              role="tooltip"
              data-slot="tooltip-content"
              className={withBaseClassName(
                cn(
                  "max-w-xs rounded-[var(--radius)] border border-[var(--overlay-border,var(--border))] bg-[var(--popover)] px-3 py-2 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--popover-foreground)] [box-shadow:var(--shadow-3)]",
                  "origin-[var(--transform-origin)] transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-enter)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[ending-style]:ease-[var(--motion-easing-exit)] data-[instant]:transition-none",
                  shortcut && "inline-flex items-center gap-2",
                ),
                className as StateClassName<TooltipPrimitive.Popup.State>,
              )}
              {...props}
            >
              {children}
              {shortcut ? <KbdGroup keys={shortcut} data-slot="tooltip-shortcut" /> : null}
            </TooltipPrimitive.Popup>
          </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
      </>
    )
  },
)
TooltipContent.displayName = "TooltipContent"

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, ariaKeyshortcuts, tooltipDelay }
