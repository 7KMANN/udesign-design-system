"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

import { cn } from "@/lib/utils"
import { type OverlayContainer, type StateClassName, useEscapeGuard, useHostContainer, useMergedRefs, usePortalAnchor, useRegionAttributes, withBaseClassName } from "@/components/ui/use-overlay"

// Popover (wave 2, roadmap spec 4, D-78 proposed), on Base UI (D-76 proposed). For content that is
// not a list: a short form, a preview, a detail. Never a menu: a list of actions is a Menu, a list
// of values is a Picker. Non-modal, Base UI's default: the page stays usable while it is open, and
// a press outside closes it.
//
// Compose with render, not asChild (base-ui-spike.md section 10):
//
//   <Popover>
//     <PopoverTrigger render={<Button variant="secondary" />}>Détails</PopoverTrigger>
//     <PopoverContent>
//       <PopoverTitle>Commande UD-1042</PopoverTitle>
//       <PopoverDescription>Livraison prévue le 18 décembre.</PopoverDescription>
//     </PopoverContent>
//   </Popover>
//
// The content follows the overlay rule of use-overlay.tsx: inside an open Dialog or Sheet it portals
// into it, it is positioned fixed, and the first Escape closes it, not the dialog under it.

const Popover = PopoverPrimitive.Root

// The trigger keeps the look of what it renders (a Button) and shows it is open with the pressed
// step, in both bases' attribute names (spike section 9).
const PopoverTrigger = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Trigger>>(
  ({ className, ...props }, ref) => (
    <PopoverPrimitive.Trigger
      ref={ref}
      data-slot="popover-trigger"
      className={withBaseClassName("data-[state=open]:bg-[var(--interactive-pressed)] data-[popup-open]:bg-[var(--interactive-pressed)]", className as StateClassName<PopoverPrimitive.Trigger.State>)}
      {...props}
    />
  ),
)
PopoverTrigger.displayName = "PopoverTrigger"

export interface PopoverContentProps extends React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Popup> {
  /**
   * Where the popup portals, in place of the host it opens in (the open Dialog or Sheet around it)
   * or <body>: an element, a ref to one, or a shadow root. Null waits until it is set.
   */
  container?: OverlayContainer
  /** fixed by default, so a dialog's scroll does not clip it (use-overlay rule 2). */
  positionMethod?: "absolute" | "fixed"
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end"
  align?: "start" | "center" | "end"
  /** Distance from the trigger, in px. 4 by default. */
  sideOffset?: number
  alignOffset?: number
  /** Room kept from the viewport's edges, in px. 8 by default. */
  collisionPadding?: number
}

// --popover with the one overlay edge, --shadow-3 and --radius-lg (plan 3.1); 6px inside. It
// scopes the panel's hover and pressed steps, as DialogContent does, so a control inside shows its
// hover on the white popup. It opens on fast with the enter easing, opacity and 4px from the side
// it opened on, and closes on fast with the exit easing; reduced motion makes both 0ms (Base UI
// still unmounts it). Never taller than the room the positioner measured.
const contentClasses = cn(
  "max-h-[var(--available-height)] max-w-[var(--available-width)] overflow-y-auto rounded-[var(--radius-lg)] border border-[var(--overlay-border,var(--border))] bg-[var(--popover)] p-1.5 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--popover-foreground)] [box-shadow:var(--shadow-3)] focus-visible:[outline:2px_solid_transparent] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)]",
  "origin-[var(--transform-origin)] transition-[opacity,translate] duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-enter)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[ending-style]:ease-[var(--motion-easing-exit)]",
  "data-[side=bottom]:data-[starting-style]:-translate-y-1 data-[side=top]:data-[starting-style]:translate-y-1 data-[side=left]:data-[starting-style]:translate-x-1 data-[side=right]:data-[starting-style]:-translate-x-1",
)

const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(
  ({ align = "center", alignOffset, children, className, collisionPadding = 8, container, positionMethod = "fixed", side = "bottom", sideOffset = 4, ...props }, ref) => {
    const [anchor, anchorNode] = usePortalAnchor()
    const host = useHostContainer(anchorNode, container)
    const region = useRegionAttributes(anchorNode)
    const guardRef = useEscapeGuard<HTMLDivElement>()
    const popupRef = useMergedRefs(ref, guardRef)
    return (
      <>
        {anchor}
        <PopoverPrimitive.Portal container={host}>
          <PopoverPrimitive.Positioner
            data-slot="popover-positioner"
            positionMethod={positionMethod}
            side={side}
            align={align}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            collisionPadding={collisionPadding}
            className="z-[var(--z-popover,60)]"
            {...region}
          >
            <PopoverPrimitive.Popup
              ref={popupRef}
              data-slot="popover-content"
              className={withBaseClassName(contentClasses, className as StateClassName<PopoverPrimitive.Popup.State>)}
              {...props}
            >
              {children}
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </>
    )
  },
)
PopoverContent.displayName = "PopoverContent"

// The popup's accessible name and description: Base UI ties them to the popup (role="dialog").
const PopoverTitle = React.forwardRef<HTMLHeadingElement, React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Title>>(
  ({ className, ...props }, ref) => (
    <PopoverPrimitive.Title
      ref={ref}
      data-slot="popover-title"
      className={withBaseClassName("px-1.5 pt-1 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] font-semibold", className as StateClassName<PopoverPrimitive.Title.State>)}
      {...props}
    />
  ),
)
PopoverTitle.displayName = "PopoverTitle"

const PopoverDescription = React.forwardRef<HTMLParagraphElement, React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Description>>(
  ({ className, ...props }, ref) => (
    <PopoverPrimitive.Description
      ref={ref}
      data-slot="popover-description"
      className={withBaseClassName("px-1.5 pb-1 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]", className as StateClassName<PopoverPrimitive.Description.State>)}
      {...props}
    />
  ),
)
PopoverDescription.displayName = "PopoverDescription"

export { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger }
