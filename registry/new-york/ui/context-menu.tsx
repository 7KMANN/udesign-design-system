"use client"

import * as React from "react"
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu"

import { cn } from "@/lib/utils"
import { contextMenuOnPopup, menuSurfaceClasses } from "@/components/ui/menu"
import { type OverlayContainer, type StateClassName, isolateEvent, overlayPhoneSheet, useEscapeGuard, useHostContainer, useMergedRefs, usePortalAnchor, useRegionAttributes, withBaseClassName } from "@/components/ui/use-overlay"

// ContextMenu (wave 2, roadmap spec 4, D-78 proposed), on Base UI (D-76 proposed): the menu of a
// row or a card, opened where it is pointed at. Its items are the Menu's (MenuItem, MenuSub,
// MenuSeparator and the rest, from menu.tsx), so a row's menu and its record's "more" menu read
// alike. Rules:
// - A shortcut, never the only path: every action in it is also on the record's "more" menu or
//   the bulk bar (D-78).
// - It acts on the row it opened on, and never opens that row: it is modal, so the press that
//   closes it lands on its backdrop, not on the row (Q2, D-85).
// - On a ticked row it acts on every ticked row and says so: "Move 3 jobs to" (the page names the
//   count in the item, plan 3.3).
// - It opens on a right click, on Shift+F10 and the menu key while the row has the focus, and on a
//   long press on touch (500ms). Focus returns to the row when it closes.
// - A page that reads the row from the event must read it on touchstart too, not only on
//   contextmenu: a long press opens on Base UI's own timer, and iOS sends no contextmenu.
// - Below 768px it opens as a sheet on the bottom edge, as the Menu does (D-80).
//
//   <ContextMenu>
//     <ContextMenuTrigger render={<li />}>
//       <Pressable onClick={open}>...</Pressable>
//     </ContextMenuTrigger>
//     <ContextMenuContent aria-label="Actions pour J-2418">
//       <MenuItem>Ouvrir</MenuItem>
//       ...
//     </ContextMenuContent>
//   </ContextMenu>

const ContextMenu = ContextMenuPrimitive.Root

/** True for the keys that open a context menu from the keyboard: the menu key, and Shift+F10. */
export function isContextMenuKey(event: Pick<KeyboardEvent, "key" | "shiftKey">): boolean {
  return event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")
}

// The row the open menu acts on, so the focus can go back to it when the menu closes (plan 3.5). One
// context menu is open at a time, so one slot is enough. A right click, a long press and the keys
// all record it: the focusable element under the event (the row's Pressable), or the first one in
// the trigger.
const FOCUSABLE = 'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
let openedFrom: HTMLElement | null = null
function recordRow(event: React.SyntheticEvent<HTMLElement>) {
  const target = event.target as HTMLElement
  const area = event.currentTarget
  const own = target.closest<HTMLElement>(FOCUSABLE)
  openedFrom = own && area.contains(own) ? own : area.matches(FOCUSABLE) ? area : area.querySelector<HTMLElement>(FOCUSABLE)
}

// The area that opens the menu: a row, a card, a list item. It draws nothing of its own. Base UI
// opens on contextmenu and on a long press; the keys arrive here as a keydown from the focused row,
// so the trigger sends a contextmenu of its own, placed at the row's start, which Base UI then opens
// as it would for a right click. A browser that sends its own contextmenu for the key gets the same
// menu, at the same place.
// A long press is 500ms, Base UI's delay. When the finger lifts after one, the trigger cancels the
// touch's mouse events: a browser that still sends a click would land it on the sheet that opened
// under the finger, and run the item there or close the menu.
const LONG_PRESS = 500

const ContextMenuTrigger = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Trigger>>(({ className, onContextMenu, onKeyDown, onTouchEnd, onTouchStart, ...props }, ref) => {
  const touchStart = React.useRef<number | null>(null)
  return (
    <ContextMenuPrimitive.Trigger
      ref={ref}
      data-slot="context-menu-trigger"
      className={withBaseClassName("[-webkit-touch-callout:none]", className as StateClassName<ContextMenuPrimitive.Trigger.State>)}
      onContextMenu={(event: React.MouseEvent<HTMLDivElement>) => {
        recordRow(event)
        onContextMenu?.(event as Parameters<NonNullable<typeof onContextMenu>>[0])
      }}
      onTouchStart={(event: React.TouchEvent<HTMLDivElement>) => {
        recordRow(event)
        touchStart.current = event.timeStamp
        onTouchStart?.(event as Parameters<NonNullable<typeof onTouchStart>>[0])
      }}
      onTouchEnd={(event: React.TouchEvent<HTMLDivElement>) => {
        onTouchEnd?.(event as Parameters<NonNullable<typeof onTouchEnd>>[0])
        const held = touchStart.current === null ? 0 : event.timeStamp - touchStart.current
        touchStart.current = null
        if (held >= LONG_PRESS && event.cancelable) event.preventDefault()
      }}
      onKeyDown={(event: React.KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event as Parameters<NonNullable<typeof onKeyDown>>[0])
        if (event.defaultPrevented || !isContextMenuKey(event)) return
        event.preventDefault()
        const target = event.target as HTMLElement
        const box = target.getBoundingClientRect()
        target.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            view: target.ownerDocument.defaultView,
            clientX: box.left + Math.min(16, box.width / 2),
            clientY: box.top + Math.min(box.height, 32),
          }),
        )
      }}
      {...props}
    />
  )
})
ContextMenuTrigger.displayName = "ContextMenuTrigger"

export interface ContextMenuContentProps extends React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Popup> {
  /** Where the popup portals, in place of the host it opens in or <body> (use-overlay rule 1). */
  container?: OverlayContainer
  /** fixed by default, so a dialog's scroll does not clip it (use-overlay rule 2). */
  positionMethod?: "absolute" | "fixed"
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end"
  align?: "start" | "center" | "end"
  sideOffset?: number
  alignOffset?: number
  /** Room kept from the viewport's edges, in px. 8 by default. */
  collisionPadding?: number
}

// The Menu's surface, opened at the point; a backdrop under it takes the closing press.
const ContextMenuContent = React.forwardRef<HTMLDivElement, ContextMenuContentProps>(
  ({ align = "start", alignOffset, children, className, collisionPadding = 8, container, finalFocus, onClick, onContextMenu, onKeyDown, onPointerDown, positionMethod = "fixed", side = "bottom", sideOffset = 2, ...props }, ref) => {
    const [anchor, anchorNode] = usePortalAnchor()
    const host = useHostContainer(anchorNode, container)
    const region = useRegionAttributes(anchorNode)
    const guardRef = useEscapeGuard<HTMLDivElement>()
    const popupRef = useMergedRefs(ref, guardRef)
    return (
      <>
        {anchor}
        <ContextMenuPrimitive.Portal container={host}>
          <ContextMenuPrimitive.Backdrop data-slot="context-menu-backdrop" className={overlayPhoneSheet.backdrop} onClick={isolateEvent()} onPointerDown={isolateEvent()} />
          <ContextMenuPrimitive.Positioner
            data-slot="context-menu-positioner"
            positionMethod={positionMethod}
            side={side}
            align={align}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            collisionPadding={collisionPadding}
            className={cn("z-[var(--z-popover,60)]", overlayPhoneSheet.positioner)}
            {...region}
          >
            <ContextMenuPrimitive.Popup
              ref={popupRef}
              data-slot="context-menu-content"
              className={withBaseClassName(menuSurfaceClasses, className as StateClassName<ContextMenuPrimitive.Popup.State>)}
              onClick={isolateEvent(onClick)}
              // A right click on the open menu: no browser menu on top of it (as Menu's popup).
              onContextMenu={contextMenuOnPopup(onContextMenu)}
              onKeyDown={isolateEvent(onKeyDown)}
              onPointerDown={isolateEvent(onPointerDown)}
              // The focus goes back to the row the menu opened on, unless the page says otherwise.
              finalFocus={finalFocus ?? (() => (openedFrom?.isConnected ? openedFrom : true))}
              {...props}
            >
              <span aria-hidden="true" data-slot="context-menu-handle" className={overlayPhoneSheet.handle} />
              {children}
            </ContextMenuPrimitive.Popup>
          </ContextMenuPrimitive.Positioner>
        </ContextMenuPrimitive.Portal>
      </>
    )
  },
)
ContextMenuContent.displayName = "ContextMenuContent"

export { ContextMenu, ContextMenuContent, ContextMenuTrigger }
