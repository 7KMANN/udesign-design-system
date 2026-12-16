// Frozen v4.3.0 copy of registry/new-york/ui/sheet.tsx on Radix, taken with git show at wave 5 slice 1 (W5-05,
// Δ-221). The workbench compare block draws it beside the v5 part on Base UI. Never edit it; it goes
// after Kaleb's approval, in v5.1.0, with the Radix devDependencies.
"use client"

import * as React from "react"
import * as SheetPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"
import { OverlayHostContext, OverlayToastSlot, useMergedRefs, useOverlayHost, usePortalAnchor, useRegionAttributes } from "@/components/ui/use-overlay"

const Sheet = SheetPrimitive.Root
const SheetPortal = SheetPrimitive.Portal

const SheetTrigger = React.forwardRef<React.ElementRef<typeof SheetPrimitive.Trigger>, React.ComponentPropsWithoutRef<typeof SheetPrimitive.Trigger>>(
  (props, ref) => <SheetPrimitive.Trigger ref={ref} data-slot="sheet-trigger" {...props} />,
)
SheetTrigger.displayName = SheetPrimitive.Trigger.displayName

const SheetClose = React.forwardRef<React.ElementRef<typeof SheetPrimitive.Close>, React.ComponentPropsWithoutRef<typeof SheetPrimitive.Close>>(
  (props, ref) => <SheetPrimitive.Close ref={ref} data-slot="sheet-close" {...props} />,
)
SheetClose.displayName = SheetPrimitive.Close.displayName

// Whether the content renders its close button, so the title row keeps clear of it only then.
const SheetCloseRoom = React.createContext(true)

// The backdrop fades in and out with the sheet (W2-21; keyframes in css/registry.css).
const overlayMotion =
  "data-[state=open]:animate-[ud-overlay-in_var(--motion-duration-standard)_var(--motion-easing-enter)] data-[state=closed]:animate-[ud-overlay-out_var(--motion-duration-fast)_var(--motion-easing-exit)]"

const SheetOverlay = React.forwardRef<React.ElementRef<typeof SheetPrimitive.Overlay>, React.ComponentPropsWithoutRef<typeof SheetPrimitive.Overlay>>(
  ({ className, ...props }, ref) => <SheetPrimitive.Overlay ref={ref} data-slot="sheet-overlay" className={cn("fixed inset-0 z-[var(--z-modal,50)] bg-[var(--backdrop)] opacity-60", overlayMotion, className)} {...props} />,
)
SheetOverlay.displayName = SheetPrimitive.Overlay.displayName

export interface SheetContentProps extends React.ComponentPropsWithoutRef<typeof SheetPrimitive.Content> {
  /** Accessible name for the close button. English by default: pass the interface's language (fr-CA first). */
  closeLabel?: string
  /**
   * Disables the close button, for example while the sheet's action runs.
   * Only the button: Escape and a press outside still call onOpenChange(false),
   * and the caller decides there, ignoring the close while the action runs.
   */
  closeDisabled?: boolean
  /**
   * Renders no close button. Escape and a press outside still call
   * onOpenChange(false), and the sheet needs another visible way out,
   * such as a Cancel button in its footer.
   */
  hideClose?: boolean
  side?: "top" | "right" | "bottom" | "left"
  /**
   * Where the sheet and its overlay render, in place of <body>: for example a frame or a
   * preview that draws an open sheet inside its own box. Radix Portal's container.
   */
  container?: HTMLElement | null
}

// Each side slides from its own edge (--sheet-enter-from, read by the keyframes). A bottom sheet rounds
// its top corners and a top sheet its bottom ones at --radius-lg, as the phone form of a menu does;
// a side sheet stays square, flush with the screen's edge (W2-21, D-81 proposed).
const sides = {
  top: "inset-x-0 top-0 border-b-[length:var(--border-width,1px)] rounded-b-[var(--radius-lg)] [--sheet-enter-from:0_-100%]",
  right: "inset-y-0 right-0 w-full border-l-[length:var(--border-width,1px)] sm:max-w-md [--sheet-enter-from:100%_0]",
  bottom: "inset-x-0 bottom-0 border-t-[length:var(--border-width,1px)] rounded-t-[var(--radius-lg)] pb-[max(var(--content-gutter-mobile),var(--safe-area-bottom))] [--sheet-enter-from:0_100%]",
  left: "inset-y-0 left-0 w-full border-r-[length:var(--border-width,1px)] sm:max-w-md [--sheet-enter-from:-100%_0]",
} as const

// Slides in on standard, out on fast. The keyframes animate the translate property and keep no
// fill, so the open sheet has no transform and a fixed popup inside it is not clipped.
const sheetMotion =
  "data-[state=open]:animate-[ud-sheet-in_var(--motion-duration-standard)_var(--motion-easing-enter)] data-[state=closed]:animate-[ud-sheet-out_var(--motion-duration-fast)_var(--motion-easing-exit)]"

// Its content is a white surface, as the work panel is, so it scopes the panel's hover and pressed
// steps (--panel-hover, --panel-pressed), and a Card inside it takes --panel-card (D-71).
//
// It is an overlay host: a Base UI popup opened inside it portals into it (use-overlay), and it
// copies the region it was opened from (data-scenario, data-density) onto itself. It has no
// transform once open, so a fixed popup inside it is not clipped.
const SheetContent = React.forwardRef<React.ElementRef<typeof SheetPrimitive.Content>, SheetContentProps>(
  ({ children, className, closeDisabled = false, closeLabel = "Close", container, hideClose = false, side = "right", ...props }, ref) => {
    const [anchor, anchorNode] = usePortalAnchor()
    const region = useRegionAttributes(anchorNode)
    const { host, elementRef, toastSlotRef } = useOverlayHost()
    const contentRef = useMergedRefs(ref, elementRef)
    return (
      <>
        {anchor}
        <SheetPortal container={container}>
          <SheetOverlay />
          <SheetPrimitive.Content
            ref={contentRef}
            data-slot="sheet-content"
            className={cn("fixed z-[var(--z-modal,50)] flex max-h-[var(--dialog-block-size-max)] flex-col gap-4 overflow-y-auto border-[var(--overlay-border,var(--border))] bg-[var(--surface-raised)] [--surface-padding-default:var(--content-gutter-mobile)] sm:[--surface-padding-default:1.5rem] p-[var(--surface-padding,var(--surface-padding-default))] text-[var(--surface-raised-foreground)] [box-shadow:var(--shadow-3)] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)]", sides[side], sheetMotion, className)}
            data-side={side}
            {...region}
            {...props}
          >
            <OverlayHostContext.Provider value={host}>
              <SheetCloseRoom.Provider value={!hideClose}>{children}</SheetCloseRoom.Provider>
            </OverlayHostContext.Provider>
            <OverlayToastSlot ref={toastSlotRef} />
            {hideClose ? null : (
              <SheetPrimitive.Close
                data-slot="sheet-close"
                disabled={closeDisabled}
                className="absolute right-2 top-2 inline-flex size-[var(--control-height)] cursor-pointer min-h-[var(--touch-target-min)] min-w-[var(--touch-target-min)] items-center justify-center rounded-[var(--radius)] text-[var(--muted-foreground)] transition-[transform,scale,background-color,color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] active:scale-[var(--motion-press-scale)] active:bg-[var(--interactive-pressed)] hover:bg-[var(--interactive-hover)] hover:text-[var(--foreground)] focus-visible:[outline:2px_solid_transparent] focus-visible:ring-[length:var(--focus-ring-width,2px)] focus-visible:ring-[var(--interactive-focus)] disabled:cursor-not-allowed disabled:active:scale-100 disabled:bg-[var(--interactive-disabled)] disabled:text-[var(--interactive-disabled-foreground)]"
              >
                <X className="size-4" aria-hidden="true" />
                <span className="sr-only">{closeLabel}</span>
              </SheetPrimitive.Close>
            )}
          </SheetPrimitive.Content>
        </SheetPortal>
      </>
    )
  },
)
SheetContent.displayName = SheetPrimitive.Content.displayName

// The header holds no room for the close button: only the title row does (SheetTitle), so the
// description and anything placed in it run the full width, out to the footer's edge.
const SheetHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => <div data-slot="sheet-header" className={cn("flex flex-col gap-2 text-left", className)} {...props} />
SheetHeader.displayName = "SheetHeader"

const SheetFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => <div data-slot="sheet-footer" className={cn("mt-auto flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)} {...props} />
SheetFooter.displayName = "SheetFooter"

// The title row is the close button's room (D-41, recomputed for 32px controls, D-69). The
// button sits 8px from the corner, a --control-height square around a 16px icon (32px on a mouse
// from md in operations, 44px elsewhere), so the icon ends half the button plus 16px below the
// top edge. The inline room (the button, 8px from the edge, 4px clear, less the padding) keeps a
// long title off it at every --surface-padding. The min-height (the icon's end, plus a 4px gap,
// less the header's 8px gap and the padding) starts the next row under the icon where a one-line
// title is shorter than that.
const closeRoom =
  "min-h-[calc(var(--control-height)_/_2_+_0.75rem_-_var(--surface-padding,var(--surface-padding-default)))] pr-[calc(var(--control-height)_+_0.75rem_-_var(--surface-padding,var(--surface-padding-default)))]"

const SheetTitle = React.forwardRef<React.ElementRef<typeof SheetPrimitive.Title>, React.ComponentPropsWithoutRef<typeof SheetPrimitive.Title>>(
  ({ className, ...props }, ref) => {
    const room = React.useContext(SheetCloseRoom)
    return <SheetPrimitive.Title ref={ref} data-slot="sheet-title" className={cn("[font-family:var(--font-display)] text-[length:var(--text-h3)] font-semibold", room && closeRoom, className)} {...props} />
  },
)
SheetTitle.displayName = SheetPrimitive.Title.displayName

const SheetDescription = React.forwardRef<React.ElementRef<typeof SheetPrimitive.Description>, React.ComponentPropsWithoutRef<typeof SheetPrimitive.Description>>(
  ({ className, ...props }, ref) => <SheetPrimitive.Description ref={ref} data-slot="sheet-description" className={cn("text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]", className)} {...props} />,
)
SheetDescription.displayName = SheetPrimitive.Description.displayName

export { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetOverlay, SheetPortal, SheetTitle, SheetTrigger }
