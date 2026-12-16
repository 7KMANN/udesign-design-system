"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { X } from "lucide-react"

import { asChildToRender, type AsChildProp } from "@/components/ui/as-child-shim"
import { cn } from "@/lib/utils"
import {
  type OverlayContainer,
  OverlayHostContext,
  OverlayToastSlot,
  type StateClassName,
  escapeHandledInside,
  rendersNativeButton,
  useMergedRefs,
  useOverlayHost,
  usePortalAnchor,
  useRegionAttributes,
  withBaseClassName,
} from "@/components/ui/use-overlay"

// Sheet on Base UI's Dialog since v5.0.0 (W5-08; D-109, Δ-225 proposed), not on its Drawer: a sheet
// is a desk's side panel and takes no swipe (the Drawer is the phone's bottom sheet, D-80). Its API
// is Dialog's (dialog.tsx): onOpenChange(open, details) with details.reason and details.cancel(),
// initialFocus and finalFocus on SheetContent, keepMounted, and render on the trigger and the close
// (asChild through the shim until wave 5 slice 5). It is an overlay host, as Dialog is.

/** Whether the root is modal, for aria-modal on the content. Base UI's default, true. */
const SheetModal = React.createContext<boolean | "trap-focus">(true)

export type SheetProps = SheetPrimitive.Root.Props

function Sheet({ modal = true, onOpenChange, ...props }: SheetProps) {
  const handleOpenChange = React.useCallback<NonNullable<SheetProps["onOpenChange"]>>(
    (open, details) => {
      if (escapeHandledInside(open, details)) return
      onOpenChange?.(open, details)
    },
    [onOpenChange],
  )
  return (
    <SheetModal.Provider value={modal}>
      <SheetPrimitive.Root modal={modal} onOpenChange={handleOpenChange} {...props} />
    </SheetModal.Provider>
  )
}

const SheetPortal = SheetPrimitive.Portal

export interface SheetTriggerProps extends React.ComponentPropsWithoutRef<typeof SheetPrimitive.Trigger>, AsChildProp {}

const SheetTrigger = React.forwardRef<HTMLButtonElement, SheetTriggerProps>((input, ref) => {
  const { nativeButton, render, ...props } = asChildToRender(input)
  return <SheetPrimitive.Trigger ref={ref} data-slot="sheet-trigger" render={render} nativeButton={nativeButton ?? rendersNativeButton(render)} {...props} />
})
SheetTrigger.displayName = "SheetTrigger"

export interface SheetCloseProps extends React.ComponentPropsWithoutRef<typeof SheetPrimitive.Close>, AsChildProp {}

const SheetClose = React.forwardRef<HTMLButtonElement, SheetCloseProps>((input, ref) => {
  const { nativeButton, render, ...props } = asChildToRender(input)
  return <SheetPrimitive.Close ref={ref} data-slot="sheet-close" render={render} nativeButton={nativeButton ?? rendersNativeButton(render)} {...props} />
})
SheetClose.displayName = "SheetClose"

// Whether the content renders its close button, so the title row keeps clear of it only then.
const SheetCloseRoom = React.createContext(true)

// The backdrop fades in on standard and out on fast with the sheet (W2-21), through Base UI's
// starting and ending styles.
const overlayMotion =
  "transition-opacity duration-[var(--motion-duration-standard)] ease-[var(--motion-easing-enter)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[ending-style]:duration-[var(--motion-duration-fast)] data-[ending-style]:ease-[var(--motion-easing-exit)]"

// The scrim rests at 60% opacity; the fade above runs from 0 to it and back.
const SheetOverlay = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof SheetPrimitive.Backdrop>>(({ className, ...props }, ref) => (
  <SheetPrimitive.Backdrop
    ref={ref}
    data-slot="sheet-overlay"
    className={withBaseClassName(cn("fixed inset-0 z-[var(--z-modal,50)] bg-[var(--backdrop)] opacity-60", overlayMotion), className as StateClassName<SheetPrimitive.Backdrop.State>)}
    {...props}
  />
))
SheetOverlay.displayName = "SheetOverlay"

export interface SheetContentProps extends React.ComponentPropsWithoutRef<typeof SheetPrimitive.Popup> {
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
   * preview that draws an open sheet inside its own box. Base UI Portal's container.
   */
  container?: OverlayContainer
  /** Keeps the sheet in the page, hidden, while it is closed (Radix's forceMount in v4). */
  keepMounted?: boolean
}

// Each side slides from its own edge (--sheet-enter-from, read by the motion below). A bottom sheet rounds
// its top corners and a top sheet its bottom ones at --radius-lg, as the phone form of a menu does;
// a side sheet stays square, flush with the screen's edge (W2-21, D-81 proposed).
const sides = {
  top: "inset-x-0 top-0 border-b-[length:var(--border-width,1px)] rounded-b-[var(--radius-lg)] [--sheet-enter-from:0_-100%]",
  right: "inset-y-0 right-0 w-full border-l-[length:var(--border-width,1px)] sm:max-w-md [--sheet-enter-from:100%_0]",
  bottom: "inset-x-0 bottom-0 border-t-[length:var(--border-width,1px)] rounded-t-[var(--radius-lg)] pb-[max(var(--content-gutter-mobile),var(--safe-area-bottom))] [--sheet-enter-from:0_100%]",
  left: "inset-y-0 left-0 w-full border-r-[length:var(--border-width,1px)] sm:max-w-md [--sheet-enter-from:-100%_0]",
} as const

// Slides in on standard, out on fast, through Base UI's data-starting-style and data-ending-style on
// the translate property. At rest neither applies, so the open sheet has no transform and a fixed
// popup inside it is not clipped. Under reduced motion it fades only (no slide), and the tokens make
// that fade 0ms.
const sheetMotion =
  "transition-[opacity,translate] duration-[var(--motion-duration-standard)] ease-[var(--motion-easing-enter)] motion-safe:data-[starting-style]:[translate:var(--sheet-enter-from)] motion-safe:data-[ending-style]:[translate:var(--sheet-enter-from)] motion-reduce:data-[starting-style]:opacity-0 motion-reduce:data-[ending-style]:opacity-0 data-[ending-style]:duration-[var(--motion-duration-fast)] data-[ending-style]:ease-[var(--motion-easing-exit)]"

// Its content is a white surface, as the work panel is, so it scopes the panel's hover and pressed
// steps (--panel-hover, --panel-pressed), and a Card inside it takes --panel-card (D-71).
//
// It is an overlay host (use-overlay): a popup opened inside it portals to <body> as its child in
// Base UI's tree, a toast fired while it is open renders in its slot, and it copies the region it was
// opened from (data-scenario, data-density) onto itself.
const SheetContent = React.forwardRef<HTMLDivElement, SheetContentProps>(
  ({ children, className, closeDisabled = false, closeLabel = "Close", container, hideClose = false, keepMounted, side = "right", ...props }, ref) => {
    const [anchor, anchorNode] = usePortalAnchor()
    const region = useRegionAttributes(anchorNode)
    const modal = React.useContext(SheetModal)
    const { childHost, elementRef, toastSlotRef } = useOverlayHost()
    const contentRef = useMergedRefs(ref, elementRef)
    return (
      <>
        {anchor}
        <SheetPortal container={container ?? undefined} keepMounted={keepMounted}>
          <SheetOverlay />
          <SheetPrimitive.Popup
            ref={contentRef}
            data-slot="sheet-content"
            aria-modal={modal === true ? true : undefined}
            className={withBaseClassName(
              cn(
                "fixed z-[var(--z-modal,50)] flex max-h-[var(--dialog-block-size-max)] flex-col gap-4 overflow-y-auto border-[var(--overlay-border,var(--border))] bg-[var(--surface-raised)] [--surface-padding-default:var(--content-gutter-mobile)] sm:[--surface-padding-default:1.5rem] p-[var(--surface-padding,var(--surface-padding-default))] text-[var(--surface-raised-foreground)] [box-shadow:var(--shadow-3)] focus-visible:[outline:2px_solid_transparent] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)]",
                sides[side],
                sheetMotion,
              ),
              className as StateClassName<SheetPrimitive.Popup.State>,
            )}
            data-side={side}
            {...region}
            {...props}
          >
            <OverlayHostContext.Provider value={childHost}>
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
          </SheetPrimitive.Popup>
        </SheetPortal>
      </>
    )
  },
)
SheetContent.displayName = "SheetContent"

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

export interface SheetTitleProps extends React.ComponentPropsWithoutRef<typeof SheetPrimitive.Title>, AsChildProp {}

const SheetTitle = React.forwardRef<HTMLHeadingElement, SheetTitleProps>((input, ref) => {
  const { className, ...props } = asChildToRender(input)
  const room = React.useContext(SheetCloseRoom)
  return (
    <SheetPrimitive.Title
      ref={ref}
      data-slot="sheet-title"
      className={withBaseClassName(cn("[font-family:var(--font-display)] text-[length:var(--text-h3)] font-semibold", room && closeRoom), className as StateClassName<SheetPrimitive.Title.State>)}
      {...props}
    />
  )
})
SheetTitle.displayName = "SheetTitle"

export interface SheetDescriptionProps extends React.ComponentPropsWithoutRef<typeof SheetPrimitive.Description>, AsChildProp {}

const SheetDescription = React.forwardRef<HTMLParagraphElement, SheetDescriptionProps>((input, ref) => {
  const { className, ...props } = asChildToRender(input)
  return (
    <SheetPrimitive.Description
      ref={ref}
      data-slot="sheet-description"
      className={withBaseClassName("text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]", className as StateClassName<SheetPrimitive.Description.State>)}
      {...props}
    />
  )
})
SheetDescription.displayName = "SheetDescription"

export { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetOverlay, SheetPortal, SheetTitle, SheetTrigger }
