"use client"

import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"

const Dialog = DialogPrimitive.Root
const DialogPortal = DialogPrimitive.Portal

const DialogTrigger = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Trigger>, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Trigger>>(
  (props, ref) => <DialogPrimitive.Trigger ref={ref} data-slot="dialog-trigger" {...props} />,
)
DialogTrigger.displayName = DialogPrimitive.Trigger.displayName

const DialogClose = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Close>, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Close>>(
  (props, ref) => <DialogPrimitive.Close ref={ref} data-slot="dialog-close" {...props} />,
)
DialogClose.displayName = DialogPrimitive.Close.displayName

// Whether the content renders its close button, so the title row keeps clear of it only then.
const DialogCloseRoom = React.createContext(true)

const DialogOverlay = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Overlay>, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>>(
  ({ className, ...props }, ref) => <DialogPrimitive.Overlay ref={ref} data-slot="dialog-overlay" className={cn("fixed inset-0 z-50 bg-[var(--backdrop)]/60", className)} {...props} />,
)
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName

export interface DialogContentProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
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
   * preview that draws an open dialog inside its own box. Radix Portal's container.
   */
  container?: HTMLElement | null
}

// Its content is a white surface, as the work panel is, so it scopes the panel's hover and pressed
// steps (--panel-hover, --panel-pressed), and a Card inside it takes --panel-card (D-71).
const DialogContent = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Content>, DialogContentProps>(
  ({ children, className, closeDisabled = false, closeLabel = "Close", container, hideClose = false, ...props }, ref) => (
    <DialogPortal container={container}>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={ref}
        data-slot="dialog-content"
        className={cn(
          "fixed left-1/2 top-1/2 z-50 grid w-[var(--dialog-inline-size-mobile)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-[var(--radius-lg)] border-[length:var(--border-width,1px)] border-[var(--border)] bg-[var(--surface-raised)] [--surface-padding-default:var(--content-gutter-mobile)] sm:[--surface-padding-default:1.5rem] p-[var(--surface-padding,var(--surface-padding-default))] text-[var(--surface-raised-foreground)] [box-shadow:var(--shadow-3)] max-h-[var(--dialog-block-size-max)] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)]",
          className,
        )}
        {...props}
      >
        <DialogCloseRoom.Provider value={!hideClose}>{children}</DialogCloseRoom.Provider>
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
      </DialogPrimitive.Content>
    </DialogPortal>
  ),
)
DialogContent.displayName = DialogPrimitive.Content.displayName

// The header holds no room for the close button: only the title row does (DialogTitle), so the
// description and anything placed in it run the full width, out to the footer's edge.
const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => <div data-slot="dialog-header" className={cn("flex flex-col gap-2 text-left", className)} {...props} />
DialogHeader.displayName = "DialogHeader"

const DialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => <div data-slot="dialog-footer" className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)} {...props} />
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

const DialogTitle = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Title>, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>>(
  ({ className, ...props }, ref) => {
    const room = React.useContext(DialogCloseRoom)
    return <DialogPrimitive.Title ref={ref} data-slot="dialog-title" className={cn("[font-family:var(--font-display)] text-[length:var(--text-h3)] font-semibold leading-none", room && closeRoom, className)} {...props} />
  },
)
DialogTitle.displayName = DialogPrimitive.Title.displayName

const DialogDescription = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Description>, React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>>(
  ({ className, ...props }, ref) => <DialogPrimitive.Description ref={ref} data-slot="dialog-description" className={cn("text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]", className)} {...props} />,
)
DialogDescription.displayName = DialogPrimitive.Description.displayName

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger }
