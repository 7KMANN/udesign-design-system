"use client"

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { Check, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { type OverlayContainer, type StateClassName, isolateEvent, overlayPhoneSheet, useEscapeGuard, useHostContainer, useMergedRefs, usePortalAnchor, useRegionAttributes, withBaseClassName } from "@/components/ui/use-overlay"

// Menu (wave 2, roadmap spec 4, D-78 proposed), on Base UI (D-76 proposed). A list of actions
// opened from a button: a row's or a record's "more" menu, a toolbar's overflow. Rules:
// - No inputs in a menu. A list that needs a search is a Picker (picker.tsx).
// - A destructive item goes last, after a MenuSeparator, with variant="destructive".
// - No accent anywhere: a menu commits nothing on its own screen.
// - Modal (Base UI's default for a menu, kept on purpose, D-85): its backdrop takes the press that
//   closes it, so that press never lands on the row or the cell under it, and the page under it
//   does not scroll.
// - Below 768px it opens as a sheet on the bottom edge (D-80, use-overlay's overlayPhoneSheet).
//
// Compose with render (base-ui-spike.md section 10):
//
//   <Menu>
//     <MenuTrigger render={<Button variant="ghost" size="icon" aria-label="Plus d'actions" />}>
//       <Ellipsis />
//     </MenuTrigger>
//     <MenuContent>
//       <MenuItem icon={<Link2 />} shortcut={<KbdGroup keys="mod+l" />}>Copier le lien</MenuItem>
//       <MenuSub>
//         <MenuSubTrigger icon={<ArrowRight />}>Déplacer vers</MenuSubTrigger>
//         <MenuSubContent>...</MenuSubContent>
//       </MenuSub>
//       <MenuSeparator />
//       <MenuItem variant="destructive" icon={<Trash2 />}>Supprimer</MenuItem>
//     </MenuContent>
//   </Menu>
//
// Keys (plan 3.5): Enter, Space or Down on the trigger open on the first item, Up on the last; Up
// and Down wrap; Home and End; typeahead on the label; Right opens a submenu, Left closes it; Enter
// or Space runs and closes; Esc closes and returns focus to the trigger; Tab closes and moves on.
// The content follows the overlay rule of use-overlay.tsx: inside an open Dialog or Sheet it
// portals into it, it is positioned fixed, and the first Escape closes it, not the dialog under it.

/** The menu's state. Modal by default, as Base UI's menu is (D-85); modal={false} lets the page scroll under it. */
const Menu = MenuPrimitive.Root

/** A submenu: MenuSubTrigger and MenuSubContent inside it. */
const MenuSub = MenuPrimitive.SubmenuRoot

// The trigger keeps the look of what it renders (a Button) and shows it is open with the pressed
// step, in both bases' attribute names (spike section 9).
const MenuTrigger = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<typeof MenuPrimitive.Trigger>>(({ className, ...props }, ref) => (
  <MenuPrimitive.Trigger
    ref={ref}
    data-slot="menu-trigger"
    className={withBaseClassName("data-[state=open]:bg-[var(--interactive-pressed)] data-[popup-open]:bg-[var(--interactive-pressed)]", className as StateClassName<MenuPrimitive.Trigger.State>)}
    {...props}
  />
))
MenuTrigger.displayName = "MenuTrigger"

/**
 * A popup's surface, shared by Menu, ContextMenu and their submenus: --popover with the one overlay
 * edge, --shadow-3 and --radius-lg, 6px inside, 200 to 400 wide. It scopes the panel's hover and
 * pressed steps, as DialogContent does. It opens on fast with the enter easing, opacity and 4px from
 * the side it opened on, and closes on fast with the exit easing; reduced motion makes both 0ms.
 * Never taller than the room the positioner measured; below 768px the phone form takes over.
 */
const menuSurfaceClasses = cn(
  "flex min-w-[12.5rem] max-w-[min(25rem,var(--available-width))] max-h-[var(--available-height)] flex-col overflow-y-auto overscroll-contain rounded-[var(--radius-lg)] border border-[var(--overlay-border,var(--border))] bg-[var(--popover)] p-1.5 text-[var(--popover-foreground)] [box-shadow:var(--shadow-3)] focus-visible:[outline:2px_solid_transparent] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)]",
  "origin-[var(--transform-origin)] transition-[opacity,translate] duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-enter)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[ending-style]:ease-[var(--motion-easing-exit)]",
  "md:data-[side=bottom]:data-[starting-style]:-translate-y-1 md:data-[side=top]:data-[starting-style]:translate-y-1 md:data-[side=left]:data-[starting-style]:translate-x-1 md:data-[side=right]:data-[starting-style]:-translate-x-1 md:data-[side=inline-end]:data-[starting-style]:-translate-x-1 md:data-[side=inline-start]:data-[starting-style]:translate-x-1",
  overlayPhoneSheet.popup,
)

export interface MenuContentProps extends React.ComponentPropsWithoutRef<typeof MenuPrimitive.Popup> {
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

// What the root's content and a submenu's share: the anchor, the host, the region, the guard and the
// popup's props, which keep its events in the popup (Q2). A right click on the open popup keeps the
// browser's own menu from drawing over it (contextMenuOnPopup).
function useMenuContent({ className, container, onClick, onContextMenu, onKeyDown, onPointerDown, ...props }: MenuContentProps, ref: React.ForwardedRef<HTMLDivElement>) {
  const [anchor, anchorNode] = usePortalAnchor()
  const host = useHostContainer(anchorNode, container)
  const region = useRegionAttributes(anchorNode)
  const guardRef = useEscapeGuard<HTMLDivElement>()
  const popupRef = useMergedRefs(ref, guardRef)
  const popup = {
    ref: popupRef,
    className: withBaseClassName(menuSurfaceClasses, className as StateClassName<MenuPrimitive.Popup.State>),
    onClick: isolateEvent(onClick),
    onContextMenu: contextMenuOnPopup(onContextMenu),
    onKeyDown: isolateEvent(onKeyDown),
    onPointerDown: isolateEvent(onPointerDown),
  }
  return { anchor, host, region, popup, props }
}

/**
 * A right click on an open popup: the caller's handler, then no browser menu on top of ours, and the
 * event stays in the popup, so a row's ContextMenu around it does not open too. The open menu covers
 * the rows under it, so a second right click often lands on it (wave 2 review, finding 10).
 */
function contextMenuOnPopup<E extends React.MouseEvent>(handler?: (event: E) => void): (event: E) => void {
  return isolateEvent((event: E) => {
    handler?.(event)
    event.preventDefault()
  })
}

const positionerClasses = cn("z-[var(--z-popover,60)]", overlayPhoneSheet.positioner)

const MenuContent = React.forwardRef<HTMLDivElement, MenuContentProps>(
  ({ align = "start", alignOffset, children, collisionPadding = 8, positionMethod = "fixed", side = "bottom", sideOffset = 4, ...rest }, ref) => {
    const { anchor, host, region, popup, props } = useMenuContent(rest, ref)
    return (
      <>
        {anchor}
        <MenuPrimitive.Portal container={host}>
          <MenuPrimitive.Backdrop data-slot="menu-backdrop" className={overlayPhoneSheet.backdrop} onClick={isolateEvent()} onPointerDown={isolateEvent()} />
          <MenuPrimitive.Positioner data-slot="menu-positioner" positionMethod={positionMethod} side={side} align={align} sideOffset={sideOffset} alignOffset={alignOffset} collisionPadding={collisionPadding} className={positionerClasses} {...region}>
            <MenuPrimitive.Popup data-slot="menu-content" {...popup} {...props}>
              <span aria-hidden="true" data-slot="menu-handle" className={overlayPhoneSheet.handle} />
              {children}
            </MenuPrimitive.Popup>
          </MenuPrimitive.Positioner>
        </MenuPrimitive.Portal>
      </>
    )
  },
)
MenuContent.displayName = "MenuContent"

/** A submenu's popup: beside its trigger from 768px; below 768px on the bottom edge, over its parent. */
const MenuSubContent = React.forwardRef<HTMLDivElement, MenuContentProps>(
  ({ align = "start", alignOffset = -6, children, collisionPadding = 8, positionMethod = "fixed", side = "inline-end", sideOffset = -2, ...rest }, ref) => {
    const { anchor, host, region, popup, props } = useMenuContent(rest, ref)
    return (
      <>
        {anchor}
        <MenuPrimitive.Portal container={host}>
          <MenuPrimitive.Positioner data-slot="menu-sub-positioner" positionMethod={positionMethod} side={side} align={align} sideOffset={sideOffset} alignOffset={alignOffset} collisionPadding={collisionPadding} className={positionerClasses} {...region}>
            <MenuPrimitive.Popup data-slot="menu-sub-content" {...popup} {...props}>
              <span aria-hidden="true" data-slot="menu-handle" className={overlayPhoneSheet.handle} />
              {children}
            </MenuPrimitive.Popup>
          </MenuPrimitive.Positioner>
        </MenuPrimitive.Portal>
      </>
    )
  },
)
MenuSubContent.displayName = "MenuSubContent"

// An item: --control-height high (32 on a mouse in operations, 44 on touch and below 768px), a
// 16px icon column, 8px between its parts. Highlighted (pointer or arrows) on the hover
// step, pressed on the pressed step; a keyboard focus also draws the inset ring. Disabled stays
// focusable (Base UI writes aria-disabled), so a keyboard can reach it and read why in its second
// line; it never highlights as a press.
const menuItemClasses =
  "group/menu-item relative flex min-h-[var(--control-height)] w-full cursor-pointer select-none items-center gap-2 rounded-[var(--radius)] px-2 py-1 text-left text-[length:var(--text-body,1rem)] leading-[var(--text-body-leading,1.5rem)] text-[var(--popover-foreground)] transition-colors duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] data-[highlighted]:bg-[var(--interactive-hover)] [&:active:not([data-disabled])]:bg-[var(--interactive-pressed)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)] data-[disabled]:cursor-not-allowed data-[disabled]:text-[var(--interactive-disabled-foreground)] [&_svg]:size-4 [&_svg]:shrink-0 [&>[data-slot=menu-item-icon]_svg]:text-[var(--muted-foreground)] data-[variant=destructive]:text-[var(--tone-danger-foreground)] data-[variant=destructive]:[&>[data-slot=menu-item-icon]_svg]:text-[var(--tone-danger-foreground)] data-[disabled]:[&>[data-slot=menu-item-icon]_svg]:text-[var(--interactive-disabled-foreground)]"

interface ItemLookProps {
  /** A 16px icon before the label (lucide), in the muted ink; the danger ink on a destructive item. */
  icon?: React.ReactNode
  /** A second line under the label, muted; the item grows to 48. A disabled item says why here. */
  description?: React.ReactNode
  /** The end of the item: a KbdGroup naming its shortcut, shown on a fine pointer only. */
  shortcut?: React.ReactNode
}

/** The label and its optional second line, side by side with the icon column. */
function ItemText({ children, description }: { children: React.ReactNode; description?: React.ReactNode }) {
  if (!description) return <span className="min-w-0 flex-1 truncate">{children}</span>
  return (
    <span className="grid min-w-0 flex-1">
      <span className="truncate">{children}</span>
      <span className="text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]">{description}</span>
    </span>
  )
}

const ItemIcon = ({ children }: { children: React.ReactNode }) => (
  <span aria-hidden="true" data-slot="menu-item-icon" className="flex size-4 shrink-0 items-center justify-center">
    {children}
  </span>
)

/**
 * The end of an item: a KbdGroup naming its shortcut. The control's aria-keyshortcuts names it for a
 * screen reader. Hidden on a coarse pointer, where no key is at hand.
 */
const MenuShortcut = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(({ className, ...props }, ref) => (
  <span ref={ref} data-slot="menu-shortcut" className={cn("ml-auto inline-flex shrink-0 items-center pl-4 [@media(pointer:coarse)]:hidden", className)} {...props} />
))
MenuShortcut.displayName = "MenuShortcut"

export interface MenuItemProps extends React.ComponentPropsWithoutRef<typeof MenuPrimitive.Item>, ItemLookProps {
  /** destructive: deletes or cannot be undone. Goes last, after a MenuSeparator. */
  variant?: "default" | "destructive"
}

const MenuItem = React.forwardRef<HTMLDivElement, MenuItemProps>(({ children, className, description, icon, shortcut, variant = "default", ...props }, ref) => (
  <MenuPrimitive.Item
    ref={ref}
    data-slot="menu-item"
    data-variant={variant}
    className={withBaseClassName(cn(menuItemClasses, description && "min-h-12"), className as StateClassName<MenuPrimitive.Item.State>)}
    {...props}
  >
    {icon ? <ItemIcon>{icon}</ItemIcon> : null}
    <ItemText description={description}>{children}</ItemText>
    {shortcut ? <MenuShortcut>{shortcut}</MenuShortcut> : null}
  </MenuPrimitive.Item>
))
MenuItem.displayName = "MenuItem"

export type MenuLinkItemProps = React.ComponentPropsWithoutRef<typeof MenuPrimitive.LinkItem> & ItemLookProps

/**
 * An item that opens a page (Δ-272 proposed): a link in the menu, MenuItem's look (icon, second
 * line, shortcut), never destructive. A router's link goes through render (D-109, ban 17), so the
 * link keeps its own behaviour (a new tab, the address on hover, the router's prefetch):
 *
 *   <MenuLinkItem render={<Link href="/jobs/42" />}>Ouvrir la fiche</MenuLinkItem>
 *
 * A page outside the app takes a plain href; a page of the app never does (ban 17). The arrows
 * reach it as any item; Enter or a press follows it, and the menu closes (closeOnClick, true here
 * where Base UI's default is false: a router that changes the page without a reload would leave the
 * menu open over the new one).
 */
const MenuLinkItem = React.forwardRef<HTMLAnchorElement, MenuLinkItemProps>(({ children, className, closeOnClick = true, description, icon, shortcut, ...props }, ref) => (
  <MenuPrimitive.LinkItem
    ref={ref}
    data-slot="menu-link-item"
    closeOnClick={closeOnClick}
    className={withBaseClassName(cn(menuItemClasses, "no-underline", description && "min-h-12"), className as StateClassName<MenuPrimitive.LinkItem.State>)}
    {...props}
  >
    {icon ? <ItemIcon>{icon}</ItemIcon> : null}
    <ItemText description={description}>{children}</ItemText>
    {shortcut ? <MenuShortcut>{shortcut}</MenuShortcut> : null}
  </MenuPrimitive.LinkItem>
))
MenuLinkItem.displayName = "MenuLinkItem"

// The check column: 16px kept for every checkbox and radio item, so the labels line up whether
// or not they are checked.
const indicatorClasses = "flex size-4 shrink-0 items-center justify-center"

export type MenuCheckboxItemProps = React.ComponentPropsWithoutRef<typeof MenuPrimitive.CheckboxItem> & Pick<ItemLookProps, "description">

const MenuCheckboxItem = React.forwardRef<HTMLDivElement, MenuCheckboxItemProps>(({ children, className, description, ...props }, ref) => (
  <MenuPrimitive.CheckboxItem
    ref={ref}
    data-slot="menu-checkbox-item"
    className={withBaseClassName(cn(menuItemClasses, description && "min-h-12"), className as StateClassName<MenuPrimitive.CheckboxItem.State>)}
    {...props}
  >
    <span aria-hidden="true" className={indicatorClasses}>
      <MenuPrimitive.CheckboxItemIndicator data-slot="menu-item-indicator">
        <Check />
      </MenuPrimitive.CheckboxItemIndicator>
    </span>
    <ItemText description={description}>{children}</ItemText>
  </MenuPrimitive.CheckboxItem>
))
MenuCheckboxItem.displayName = "MenuCheckboxItem"

/** One choice among its MenuRadioItems, which show a check on the chosen one. */
const MenuRadioGroup = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof MenuPrimitive.RadioGroup>>(({ className, ...props }, ref) => (
  <MenuPrimitive.RadioGroup ref={ref} data-slot="menu-radio-group" className={withBaseClassName("grid", className as StateClassName<MenuPrimitive.RadioGroup.State>)} {...props} />
))
MenuRadioGroup.displayName = "MenuRadioGroup"

export type MenuRadioItemProps = React.ComponentPropsWithoutRef<typeof MenuPrimitive.RadioItem> & Pick<ItemLookProps, "description">

const MenuRadioItem = React.forwardRef<HTMLDivElement, MenuRadioItemProps>(({ children, className, description, ...props }, ref) => (
  <MenuPrimitive.RadioItem
    ref={ref}
    data-slot="menu-radio-item"
    className={withBaseClassName(cn(menuItemClasses, description && "min-h-12"), className as StateClassName<MenuPrimitive.RadioItem.State>)}
    {...props}
  >
    <span aria-hidden="true" className={indicatorClasses}>
      <MenuPrimitive.RadioItemIndicator data-slot="menu-item-indicator">
        <Check />
      </MenuPrimitive.RadioItemIndicator>
    </span>
    <ItemText description={description}>{children}</ItemText>
  </MenuPrimitive.RadioItem>
))
MenuRadioItem.displayName = "MenuRadioItem"

export type MenuSubTriggerProps = React.ComponentPropsWithoutRef<typeof MenuPrimitive.SubmenuTrigger> & ItemLookProps

// Opens its submenu on Right, a press or a pause of the pointer; stays on the hover step while open.
const MenuSubTrigger = React.forwardRef<HTMLDivElement, MenuSubTriggerProps>(({ children, className, description, icon, ...props }, ref) => (
  <MenuPrimitive.SubmenuTrigger
    ref={ref}
    data-slot="menu-sub-trigger"
    className={withBaseClassName(cn(menuItemClasses, "data-[popup-open]:bg-[var(--interactive-hover)]", description && "min-h-12"), className as StateClassName<MenuPrimitive.SubmenuTrigger.State>)}
    {...props}
  >
    {icon ? <ItemIcon>{icon}</ItemIcon> : null}
    <ItemText description={description}>{children}</ItemText>
    <ChevronRight aria-hidden="true" className="ml-auto text-[var(--muted-foreground)]" />
  </MenuPrimitive.SubmenuTrigger>
))
MenuSubTrigger.displayName = "MenuSubTrigger"

/** A titled set of items. Put its MenuLabel first, inside it. */
const MenuGroup = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof MenuPrimitive.Group>>(({ className, ...props }, ref) => (
  <MenuPrimitive.Group ref={ref} data-slot="menu-group" className={withBaseClassName("grid", className as StateClassName<MenuPrimitive.Group.State>)} {...props} />
))
MenuGroup.displayName = "MenuGroup"

// A group's heading: 12/16, muted (A's label size), not an item.
const MenuLabel = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof MenuPrimitive.GroupLabel>>(({ className, ...props }, ref) => (
  <MenuPrimitive.GroupLabel
    ref={ref}
    data-slot="menu-label"
    className={withBaseClassName("px-2 pb-1 pt-2 text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] text-[var(--muted-foreground)] select-none", className as StateClassName<MenuPrimitive.GroupLabel.State>)}
    {...props}
  />
))
MenuLabel.displayName = "MenuLabel"

// A rule between groups, popup edge to popup edge; before a destructive item always.
const MenuSeparator = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof MenuPrimitive.Separator>>(({ className, ...props }, ref) => (
  <MenuPrimitive.Separator ref={ref} data-slot="menu-separator" className={withBaseClassName("-mx-1.5 my-1.5 h-px shrink-0 bg-[var(--border)]", className as StateClassName<MenuPrimitive.Separator.State>)} {...props} />
))
MenuSeparator.displayName = "MenuSeparator"

export {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  contextMenuOnPopup,
  menuSurfaceClasses,
  menuItemClasses,
}
