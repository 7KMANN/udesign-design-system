"use client"

import * as React from "react"
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  type OverlayContainer,
  OverlayHostContext,
  OverlayToastSlot,
  type StateClassName,
  useMergedRefs,
  useOverlayHost,
  usePortalAnchor,
  useRegionAttributes,
  withBaseClassName,
} from "@/components/ui/use-overlay"

// Drawer (wave 2, W2-22; roadmap spec 11; D-80 proposed), on Base UI's Drawer (D-76 proposed). A
// bottom sheet for a phone task with a few fields: report a problem, add a note. Bottom only in
// wave 2. A swipe down closes it, as do Escape and a press on the backdrop; it can rest at snap
// points; a focused field stays above the software keyboard (Base UI's VirtualKeyboardProvider).
//
//   <Drawer>
//     <DrawerTrigger render={<Button variant="secondary" />}>Signaler un problème</DrawerTrigger>
//     <DrawerContent>
//       <DrawerHeader>
//         <DrawerTitle>Signaler un problème</DrawerTitle>
//         <DrawerDescription>Le chef d'atelier le reçoit tout de suite.</DrawerDescription>
//       </DrawerHeader>
//       ...
//       <DrawerFooter>
//         <DrawerClose>Annuler</DrawerClose>
//         <Button>Envoyer</Button>
//       </DrawerFooter>
//     </DrawerContent>
//   </Drawer>
//
// The popup has no transform at rest: it moves by its top offset (the swipe, the snap point, the
// way in and out), so a popup opened inside it (a Menu, a Picker, a Select, a Tooltip) is
// positioned against the screen and never clipped. It is an overlay host: a toast fired while it is
// open renders in its slot (use-overlay).
//
// size="full" (wave 4, W4-09; Δ-199 proposed): the whole screen less the top safe area, with the
// handle, as the peek's phone form and a record opened from a list on a phone; a swipe down still
// closes it. Its corners and its way in are the default's.

export type DrawerProps = Omit<React.ComponentProps<typeof DrawerPrimitive.Root>, "swipeDirection">

/**
 * The root. Bottom only: a swipe down closes it. snapPoints, snapPoint and onSnapPointChange pass to
 * Base UI. A Radix layer open inside the drawer (a Select's list, a Tooltip) takes the first Escape
 * and marks it handled; Base UI's dismiss does not read that mark, so the drawer leaves that Escape
 * to the layer and closes on the next one, as a Dialog does.
 */
function Drawer({ onOpenChange, ...props }: DrawerProps) {
  const handleOpenChange = React.useCallback<NonNullable<DrawerProps["onOpenChange"]>>(
    (open, details) => {
      if (!open && details.reason === "escape-key" && details.event.defaultPrevented) {
        details.cancel()
        return
      }
      onOpenChange?.(open, details)
    },
    [onOpenChange],
  )
  return <DrawerPrimitive.Root swipeDirection="down" {...props} onOpenChange={handleOpenChange} />
}

// The trigger keeps the look of what it renders (a Button).
const DrawerTrigger = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Trigger>>(
  (props, ref) => <DrawerPrimitive.Trigger ref={ref} data-slot="drawer-trigger" {...props} />,
)
DrawerTrigger.displayName = "DrawerTrigger"

// Closes it: an outline Button by default. Pass render for another look.
const DrawerClose = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Close>>((props, ref) => (
  <DrawerPrimitive.Close ref={ref} data-slot="drawer-close" render={<Button variant="outline" />} {...props} />
))
DrawerClose.displayName = "DrawerClose"

export interface DrawerContentProps extends React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Popup> {
  /** Where the drawer renders, in place of <body>: an element, a ref to one, or a shadow root. */
  container?: OverlayContainer
  /** default: at most 85svh and 640 wide. full: the whole screen less the top safe area (W4-09). */
  size?: "default" | "full"
  /** Classes for the scrolling body, such as a full drawer whose content sets its own padding. */
  bodyClassName?: string
}

// The backdrop: --backdrop at 60%, fading as the drawer is swiped away.
const backdropClasses =
  "fixed inset-0 z-[var(--z-modal,50)] bg-[var(--backdrop)] opacity-[calc(0.6*(1-var(--drawer-swipe-progress,0)))] transition-opacity duration-[var(--motion-duration-standard)] ease-[var(--motion-easing-enter)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[ending-style]:duration-[var(--motion-duration-fast)] data-[ending-style]:ease-[var(--motion-easing-exit)] data-[swiping]:[transition-duration:0ms]"

// The sheet: full width on a phone, at most 640 and centred above; top corners --radius-lg; on
// --surface-raised with --shadow-3; at most 85svh, so the page still shows above it. At rest it
// moves by top, never by transform (see above): the snap point offsets it, and it comes in from
// below on standard and leaves on fast. Only while a finger drags it does Base UI write a transform
// of its own, which follows the finger with no delay and is taken off when the finger lifts.
const popupClasses = cn(
  "relative flex w-full max-w-[40rem] max-h-[85svh] flex-col overflow-visible rounded-t-[var(--radius-lg)] border-t-[length:var(--border-width,1px)] border-[var(--overlay-border,var(--border))] bg-[var(--surface-raised)] text-[var(--surface-raised-foreground)] [box-shadow:var(--shadow-3)] touch-none focus-visible:[outline:2px_solid_transparent] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)]",
  "[top:var(--drawer-snap-point-offset,0px)] transition-[top] duration-[var(--motion-duration-standard)] ease-[var(--motion-easing-enter)]",
  "data-[starting-style]:[top:100svh] data-[ending-style]:[top:100svh] data-[ending-style]:duration-[var(--motion-duration-fast)] data-[ending-style]:ease-[var(--motion-easing-exit)] data-[swiping]:[transition-duration:0ms] data-[swiping]:select-none",
)
// Full: the whole height less the top safe area (a phone's notch), at any width.
const fullClasses = "data-[size=full]:max-w-none data-[size=full]:max-h-none data-[size=full]:h-[calc(100svh-env(safe-area-inset-top,0px))]"

const DrawerContent = React.forwardRef<HTMLDivElement, DrawerContentProps>(({ bodyClassName, children, className, container, size = "default", ...props }, ref) => {
  const [anchor, anchorNode] = usePortalAnchor()
  const region = useRegionAttributes(anchorNode)
  const { host, elementRef, toastSlotRef } = useOverlayHost()
  const popupRef = useMergedRefs(ref, elementRef)
  // Its children get the toast slot but no element: a Base UI popup opened inside it portals to
  // <body> as a child of the drawer in Base UI's own tree, which keeps it inside the drawer's focus
  // trap and outside press, and returns the focus to its trigger when it closes. Portalled into the
  // drawer instead, the drawer's focus manager took the focus back to itself when the popup's
  // focused item left the page. The drawer has no transform, so nothing clips either way.
  const childHost = React.useMemo(() => ({ element: null, toastSlot: host.toastSlot }), [host.toastSlot])
  return (
    <>
      {anchor}
      <DrawerPrimitive.VirtualKeyboardProvider>
        <DrawerPrimitive.Portal container={container ?? undefined}>
          <DrawerPrimitive.Backdrop data-slot="drawer-backdrop" className={backdropClasses} />
          <DrawerPrimitive.Viewport data-slot="drawer-viewport" className="fixed inset-0 z-[var(--z-modal,50)] flex items-end justify-center">
            <DrawerPrimitive.Popup
              ref={popupRef}
              data-slot="drawer-content"
              data-size={size}
              className={withBaseClassName(cn(popupClasses, fullClasses), className as StateClassName<DrawerPrimitive.Popup.State>)}
              {...region}
              {...props}
            >
              {/* The grab handle: decoration, so the sheet reads as one that moves. */}
              <span aria-hidden="true" data-slot="drawer-handle" className="mx-auto mb-1 mt-2 block h-1 w-9 shrink-0 rounded-full bg-[var(--input)]" />
              <OverlayToastSlot ref={toastSlotRef} />
              <DrawerPrimitive.Content
                data-slot="drawer-body"
                className={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain touch-auto px-[var(--surface-padding,var(--content-gutter-mobile))] pb-[max(var(--content-gutter-mobile),var(--safe-area-bottom))] pt-2", bodyClassName)}
              >
                <OverlayHostContext.Provider value={childHost}>{children}</OverlayHostContext.Provider>
              </DrawerPrimitive.Content>
            </DrawerPrimitive.Popup>
          </DrawerPrimitive.Viewport>
        </DrawerPrimitive.Portal>
      </DrawerPrimitive.VirtualKeyboardProvider>
    </>
  )
})
DrawerContent.displayName = "DrawerContent"

const DrawerHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => <div data-slot="drawer-header" className={cn("flex flex-col gap-2 text-left", className)} {...props} />
DrawerHeader.displayName = "DrawerHeader"

// Actions at the end, 8 apart; on a phone they stack, the main one on top, as a Dialog's do.
const DrawerFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => <div data-slot="drawer-footer" className={cn("mt-auto flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)} {...props} />
DrawerFooter.displayName = "DrawerFooter"

const DrawerTitle = React.forwardRef<HTMLHeadingElement, React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Title>>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Title
    ref={ref}
    data-slot="drawer-title"
    className={withBaseClassName("[font-family:var(--font-display)] text-[length:var(--text-h3)] font-semibold", className as StateClassName<DrawerPrimitive.Title.State>)}
    {...props}
  />
))
DrawerTitle.displayName = "DrawerTitle"

const DrawerDescription = React.forwardRef<HTMLParagraphElement, React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Description>>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Description
    ref={ref}
    data-slot="drawer-description"
    className={withBaseClassName("text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]", className as StateClassName<DrawerPrimitive.Description.State>)}
    {...props}
  />
))
DrawerDescription.displayName = "DrawerDescription"

export { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger }
