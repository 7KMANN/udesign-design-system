"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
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

// Dialog on Base UI's Dialog since v5.0.0 (W5-08; D-109, Δ-225 proposed). The v4 names, classes,
// sizes (D-40, D-81) and words are kept; the props are Base UI's:
//
// - onOpenChange(open, details): details.reason says why ("escape-key", "outside-press",
//   "close-press", "trigger-press") and details.cancel() keeps it open. It replaces Radix's
//   onEscapeKeyDown, onPointerDownOutside and onInteractOutside.
// - DialogContent's initialFocus replaces onOpenAutoFocus (false keeps the focus where it is; a ref or
//   a function names the element), finalFocus replaces onCloseAutoFocus, and keepMounted forceMount.
// - The trigger, the close, the title and the description compose with render (render={<Button />});
//   asChild still works through the shim until wave 5 slice 5.
// - State attributes: the popup and the backdrop carry data-open or data-closed, with
//   data-starting-style and data-ending-style while they move; the trigger data-popup-open; a dialog
//   opened inside another data-nested.
//
//   <Dialog>
//     <DialogTrigger render={<Button variant="outline" />}>Renommer la vue</DialogTrigger>
//     <DialogContent closeLabel="Fermer">
//       <DialogHeader>
//         <DialogTitle>Renommer la vue</DialogTitle>
//         <DialogDescription>Le nom se voit dans les onglets de la file.</DialogDescription>
//       </DialogHeader>
//       ...
//     </DialogContent>
//   </Dialog>
//
// It is an overlay host (use-overlay): a popup opened inside it portals to <body> as its child in
// Base UI's tree, a toast fired while it is open renders in its slot, and it copies the region it was
// opened from (data-scenario, data-density) onto itself. An Escape a layer inside it already handled
// does not close it, so one Escape closes the topmost layer only.

/** Whether the root is modal, for aria-modal on the content. Base UI's default, true. */
const DialogModal = React.createContext<boolean | "trap-focus">(true)

export type DialogProps = DialogPrimitive.Root.Props

function Dialog({ modal = true, onOpenChange, ...props }: DialogProps) {
  const handleOpenChange = React.useCallback<NonNullable<DialogProps["onOpenChange"]>>(
    (open, details) => {
      if (escapeHandledInside(open, details)) return
      onOpenChange?.(open, details)
    },
    [onOpenChange],
  )
  return (
    <DialogModal.Provider value={modal}>
      <DialogPrimitive.Root modal={modal} onOpenChange={handleOpenChange} {...props} />
    </DialogModal.Provider>
  )
}

const DialogPortal = DialogPrimitive.Portal

export interface DialogTriggerProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Trigger>, AsChildProp {}

// The trigger keeps the look of what it renders (a Button). nativeButton follows what it renders.
const DialogTrigger = React.forwardRef<HTMLButtonElement, DialogTriggerProps>((input, ref) => {
  const { nativeButton, render, ...props } = asChildToRender(input)
  return <DialogPrimitive.Trigger ref={ref} data-slot="dialog-trigger" render={render} nativeButton={nativeButton ?? rendersNativeButton(render)} {...props} />
})
DialogTrigger.displayName = "DialogTrigger"

export interface DialogCloseProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Close>, AsChildProp {}

const DialogClose = React.forwardRef<HTMLButtonElement, DialogCloseProps>((input, ref) => {
  const { nativeButton, render, ...props } = asChildToRender(input)
  return <DialogPrimitive.Close ref={ref} data-slot="dialog-close" render={render} nativeButton={nativeButton ?? rendersNativeButton(render)} {...props} />
})
DialogClose.displayName = "DialogClose"

// Whether the content renders its close button, so the title row keeps clear of it only then.
const DialogCloseRoom = React.createContext(true)

// The backdrop fades in on standard and out on fast with the dialog (W2-21), through Base UI's
// starting and ending styles.
const overlayMotion =
  "transition-opacity duration-[var(--motion-duration-standard)] ease-[var(--motion-easing-enter)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[ending-style]:duration-[var(--motion-duration-fast)] data-[ending-style]:ease-[var(--motion-easing-exit)]"

const DialogOverlay = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Backdrop>>(({ className, ...props }, ref) => (
  <DialogPrimitive.Backdrop
    ref={ref}
    data-slot="dialog-overlay"
    className={withBaseClassName(cn("fixed inset-0 z-[var(--z-modal,50)] bg-[var(--backdrop)]/60", overlayMotion), className as StateClassName<DialogPrimitive.Backdrop.State>)}
    {...props}
  />
))
DialogOverlay.displayName = "DialogOverlay"

export interface DialogContentProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Popup> {
  /** Accessible name for the close button. English by default: pass the interface's language (fr-CA first). */
  closeLabel?: string
  /**
   * Disables the close button, for example while the dialog's action runs.
   * Only the button: Escape and a press outside still call onOpenChange(false),
   * and the caller decides there, ignoring the close while the action runs.
   */
  closeDisabled?: boolean
  /**
   * Renders no close button. Escape and a press outside still call
   * onOpenChange(false), and the dialog needs another visible way out,
   * such as a Cancel button in its footer.
   */
  hideClose?: boolean
  /**
   * Where the dialog and its overlay render, in place of <body>: for example a frame or a
   * preview that draws an open dialog inside its own box. Base UI Portal's container.
   */
  container?: OverlayContainer
  /** Keeps the dialog in the page, hidden, while it is closed (Radix's forceMount in v4). */
  keepMounted?: boolean
  /**
   * The width (roadmap spec 11, D-81): sm 320, md 480 (the default), lg 640; the mobile
   * inline size on a phone, whichever is narrower.
   */
  size?: "sm" | "md" | "lg"
}

const dialogSizes = {
  sm: "max-w-[20rem]",
  md: "max-w-[30rem]",
  lg: "max-w-[40rem]",
} as const

// Enters on standard (opacity, and scale from 0.98), leaves on fast (W2-21, D-81), through Base UI's
// data-starting-style and data-ending-style. At rest neither applies, so the open dialog carries no
// scale, translate or transform that would clip a popup, and Base UI waits for the leaving one to end
// before it unmounts it. Under reduced motion it fades only (the scale is left out), and the tokens
// make that fade 0ms, so it still unmounts at once.
const dialogMotion =
  "transition-[opacity,scale] duration-[var(--motion-duration-standard)] ease-[var(--motion-easing-enter)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 motion-safe:data-[starting-style]:[scale:0.98] motion-safe:data-[ending-style]:[scale:0.98] data-[ending-style]:duration-[var(--motion-duration-fast)] data-[ending-style]:ease-[var(--motion-easing-exit)]"

// Its content is a white surface, as the work panel is, so it scopes the panel's hover and pressed
// steps (--panel-hover, --panel-pressed), and a Card inside it takes --panel-card (D-71).
//
// Centred by inset-0, m-auto and h-fit, never by a translate (base-ui-spike.md 3.5, D-76): a
// transformed ancestor becomes the containing block of a fixed popup and clips a menu opened inside
// it. Any dialog motion must leave no transform, translate or scale on the open dialog.
const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  ({ children, className, closeDisabled = false, closeLabel = "Close", container, hideClose = false, keepMounted, size = "md", ...props }, ref) => {
    const [anchor, anchorNode] = usePortalAnchor()
    const region = useRegionAttributes(anchorNode)
    const modal = React.useContext(DialogModal)
    const { childHost, elementRef, toastSlotRef } = useOverlayHost()
    const contentRef = useMergedRefs(ref, elementRef)
    return (
      <>
        {anchor}
        <DialogPortal container={container ?? undefined} keepMounted={keepMounted}>
          <DialogOverlay />
          <DialogPrimitive.Popup
            ref={contentRef}
            data-slot="dialog-content"
            data-size={size}
            aria-modal={modal === true ? true : undefined}
            className={withBaseClassName(
              cn(
                "fixed inset-0 z-[var(--z-modal,50)] m-auto grid h-fit w-[var(--dialog-inline-size-mobile)] grid-cols-[minmax(0,1fr)] gap-4 overflow-y-auto rounded-[var(--radius-lg)] border-[length:var(--border-width,1px)] border-[var(--overlay-border,var(--border))] bg-[var(--surface-raised)] [--surface-padding-default:var(--content-gutter-mobile)] sm:[--surface-padding-default:1.5rem] p-[var(--surface-padding,var(--surface-padding-default))] text-[var(--surface-raised-foreground)] [box-shadow:var(--shadow-3)] max-h-[var(--dialog-block-size-max)] focus-visible:[outline:2px_solid_transparent] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)]",
                dialogSizes[size],
                dialogMotion,
              ),
              className as StateClassName<DialogPrimitive.Popup.State>,
            )}
            {...region}
            {...props}
          >
            <OverlayHostContext.Provider value={childHost}>
              <DialogCloseRoom.Provider value={!hideClose}>{children}</DialogCloseRoom.Provider>
            </OverlayHostContext.Provider>
            <OverlayToastSlot ref={toastSlotRef} />
            {hideClose ? null : (
              <DialogPrimitive.Close
                data-slot="dialog-close"
                disabled={closeDisabled}
                className="absolute right-2 top-2 inline-flex size-[var(--control-height)] cursor-pointer min-h-[var(--touch-target-min)] min-w-[var(--touch-target-min)] items-center justify-center rounded-[var(--radius)] text-[var(--muted-foreground)] transition-[transform,scale,background-color,color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] active:scale-[var(--motion-press-scale)] active:bg-[var(--interactive-pressed)] hover:bg-[var(--interactive-hover)] hover:text-[var(--foreground)] focus-visible:[outline:2px_solid_transparent] focus-visible:ring-[length:var(--focus-ring-width,2px)] focus-visible:ring-[var(--interactive-focus)] disabled:cursor-not-allowed disabled:active:scale-100 disabled:bg-[var(--interactive-disabled)] disabled:text-[var(--interactive-disabled-foreground)]"
              >
                <X className="size-4" aria-hidden="true" />
                <span className="sr-only">{closeLabel}</span>
              </DialogPrimitive.Close>
            )}
          </DialogPrimitive.Popup>
        </DialogPortal>
      </>
    )
  },
)
DialogContent.displayName = "DialogContent"

// The header holds no room for the close button: only the title row does (DialogTitle), so the
// description and anything placed in it run the full width, out to the footer's edge.
const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => <div data-slot="dialog-header" className={cn("flex flex-col gap-2 text-left", className)} {...props} />
DialogHeader.displayName = "DialogHeader"

// A row from sm. When its buttons do not fit (a long French label in a 320 dialog) the last one wraps
// above the others, as the phone's column puts it on top, and never pushes the content past the edge.
const DialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => <div data-slot="dialog-footer" className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap-reverse sm:justify-end", className)} {...props} />
DialogFooter.displayName = "DialogFooter"

// The title row is the close button's room (D-41, recomputed for 32px controls, D-69). The
// button sits 8px from the corner, a --control-height square around a 16px icon (32px on a mouse
// from md in operations, 44px elsewhere), so the icon ends half the button plus 16px below the
// top edge. The inline room (the button, 8px from the edge, 4px clear, less the padding) keeps a
// long title off it at every --surface-padding. The min-height (the icon's end, plus a 4px gap,
// less the header's 8px gap and the padding) starts the next row under the icon where a one-line
// title is shorter than that.
const closeRoom =
  "min-h-[calc(var(--control-height)_/_2_+_0.75rem_-_var(--surface-padding,var(--surface-padding-default)))] pr-[calc(var(--control-height)_+_0.75rem_-_var(--surface-padding,var(--surface-padding-default)))]"

export interface DialogTitleProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>, AsChildProp {}

const DialogTitle = React.forwardRef<HTMLHeadingElement, DialogTitleProps>((input, ref) => {
  const { className, ...props } = asChildToRender(input)
  const room = React.useContext(DialogCloseRoom)
  return (
    <DialogPrimitive.Title
      ref={ref}
      data-slot="dialog-title"
      className={withBaseClassName(cn("[font-family:var(--font-display)] text-[length:var(--text-h3)] font-semibold leading-none", room && closeRoom), className as StateClassName<DialogPrimitive.Title.State>)}
      {...props}
    />
  )
})
DialogTitle.displayName = "DialogTitle"

export interface DialogDescriptionProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>, AsChildProp {}

// A <p> by default; render={<div />} holds blocks (v4's asChild around a <div>).
const DialogDescription = React.forwardRef<HTMLParagraphElement, DialogDescriptionProps>((input, ref) => {
  const { className, ...props } = asChildToRender(input)
  return (
    <DialogPrimitive.Description
      ref={ref}
      data-slot="dialog-description"
      className={withBaseClassName("text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]", className as StateClassName<DialogPrimitive.Description.State>)}
      {...props}
    />
  )
})
DialogDescription.displayName = "DialogDescription"

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger }
