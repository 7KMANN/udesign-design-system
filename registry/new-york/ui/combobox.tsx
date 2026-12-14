"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { Check, ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { type OverlayContainer, type StateClassName, isolateEvent, useEscapeGuard, useHostContainer, useMergedRefs, usePortalAnchor, useRegionAttributes, withBaseClassName } from "@/components/ui/use-overlay"

// Combobox (wave 2, roadmap spec 5, D-79 proposed), on Base UI (D-76 proposed): a field that types to
// find its value in a list, for a form. The field is the registry Input (role="combobox"), the list
// opens under it as the person types or presses the chevron, and Enter or a press picks. A value
// chosen from a list in a row, a cell or a peek, with the search inside the popup, is a Picker
// (picker.tsx), built on the same parts.
//
//   <Combobox items={garments}>
//     <ComboboxInput aria-label="Vêtement" placeholder="Choisir un vêtement" />
//     <ComboboxContent>
//       <ComboboxEmpty>Aucun résultat</ComboboxEmpty>
//       <ComboboxList>
//         {(item: Garment) => <ComboboxItem key={item.value} value={item}>{item.label}</ComboboxItem>}
//       </ComboboxList>
//     </ComboboxContent>
//   </Combobox>
//
// Non-modal, Base UI's default for a combobox: typing stays in the field and the page stays usable.
// It stays anchored under the field on a phone too, where a sheet on the bottom edge would sit under
// the keyboard. The content follows the overlay rule of use-overlay.tsx (portal into the open Dialog
// or Sheet around it, fixed, the first Escape closes the list only).
//
// A tap on an option selects it in every engine (base-ui-spike.md section 13, wave 2 open issue 1):
// see tapSelects below. Measured in Playwright's WebKit at 375px; a real iPhone is unconfirmed.

const Combobox = ComboboxPrimitive.Root

/**
 * Put on an option's onPointerDownCapture, so a tap selects it. Base UI prevents the pointerdown on
 * every option, to keep the focus in the field. After a prevented pointerdown, WebKit sends neither
 * the mousedown, the mouseup nor the click of a tap (measured in Playwright's WebKit; Chromium and
 * Firefox still send the click, as the Pointer Events specification says), so the option never
 * selected. On a touch pointer this lets Base UI's own handler, which runs right after it, record
 * the press without preventing it. Base UI still prevents the mousedown that follows, and that is
 * what keeps the focus in place. A mouse, a pen and the keys are unchanged.
 */
function tapSelects(event: React.PointerEvent<HTMLElement>) {
  if (event.pointerType !== "touch") return
  const preventDefault = event.preventDefault
  // Swallows the next call only (Base UI's, in the same handler chain), then puts the method back.
  event.preventDefault = () => {
    event.preventDefault = preventDefault
  }
}

/** The popup's surface, shared with the Picker: --popover, the one overlay edge, --shadow-3, --radius-lg, the panel's hover steps. */
const comboboxSurfaceClasses = cn(
  "flex max-h-[var(--available-height)] max-w-[var(--available-width)] flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--overlay-border,var(--border))] bg-[var(--popover)] p-1.5 text-[var(--popover-foreground)] [box-shadow:var(--shadow-3)] focus-visible:[outline:2px_solid_transparent] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)]",
  "origin-[var(--transform-origin)] transition-[opacity,translate] duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-enter)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[ending-style]:ease-[var(--motion-easing-exit)]",
  "md:data-[side=bottom]:data-[starting-style]:-translate-y-1 md:data-[side=top]:data-[starting-style]:translate-y-1",
)

/**
 * An option, shared with the Picker: --control-height high (32 on a mouse in operations, 44 on touch
 * and below 768px, 40 on the floor), a 16px leading column for an icon, an avatar or a dot, the label,
 * and the check at the end. The active option (arrows or pointer) is on the hover step, a press on the
 * pressed step. The focus stays in the field, so the active option is a cursor, not a focus: in
 * forced colours, where the hover step's fill is dropped, it draws a Highlight outline instead.
 */
const comboboxItemClasses =
  "relative flex min-h-[var(--control-height)] w-full cursor-pointer select-none items-center gap-2 rounded-[var(--radius)] px-2 py-1 text-left text-[length:var(--text-body,1rem)] leading-[var(--text-body-leading,1.5rem)] text-[var(--popover-foreground)] transition-colors duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] data-[highlighted]:bg-[var(--interactive-hover)] [&:active:not([data-disabled])]:bg-[var(--interactive-pressed)] data-[disabled]:cursor-not-allowed data-[disabled]:text-[var(--interactive-disabled-foreground)] forced-colors:data-[highlighted]:outline-2 forced-colors:data-[highlighted]:outline-solid forced-colors:data-[highlighted]:-outline-offset-2 forced-colors:data-[highlighted]:outline-[color:Highlight] [&_svg]:size-4 [&_svg]:shrink-0"

export interface ComboboxInputProps extends React.ComponentPropsWithoutRef<typeof ComboboxPrimitive.Input> {
  /** The chevron's name for assistive technology: "Afficher les choix" in French, "Show options" in English. */
  triggerLabel?: string
}

// The field: the registry Input as the combobox, with a chevron at its end that opens the list. The
// input keeps the field's own states (focus line, invalid border, disabled); its end leaves room for
// the chevron.
const ComboboxInput = React.forwardRef<HTMLInputElement, ComboboxInputProps>(({ className, disabled, render, triggerLabel, ...props }, ref) => {
  const label = triggerLabel ?? (typeof document !== "undefined" && /^en/i.test(document.documentElement.lang) ? "Show options" : "Afficher les choix")
  return (
    <ComboboxPrimitive.InputGroup data-slot="combobox-input-group" className="relative w-full">
      <ComboboxPrimitive.Input
        ref={ref}
        data-slot="combobox-input"
        disabled={disabled}
        render={render ?? <Input />}
        className={withBaseClassName("pr-[calc(var(--control-height)+0.25rem)]", className as StateClassName<ComboboxPrimitive.Input.State>)}
        {...props}
      />
      <ComboboxPrimitive.Trigger
        data-slot="combobox-trigger"
        aria-label={label}
        disabled={disabled}
        className="absolute inset-y-0 right-0 inline-flex w-[var(--control-height)] cursor-pointer items-center justify-center rounded-r-[var(--radius)] text-[var(--muted-foreground)] transition-colors duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:text-[var(--foreground)] active:bg-[var(--interactive-pressed)] disabled:cursor-not-allowed disabled:text-[var(--interactive-disabled-foreground)] [&_svg]:size-4"
      >
        <ChevronDown aria-hidden="true" />
      </ComboboxPrimitive.Trigger>
    </ComboboxPrimitive.InputGroup>
  )
})
ComboboxInput.displayName = "ComboboxInput"

export interface ComboboxContentProps extends React.ComponentPropsWithoutRef<typeof ComboboxPrimitive.Popup> {
  /** Where the popup portals, in place of the host it opens in or <body> (use-overlay rule 1). */
  container?: OverlayContainer
  /** fixed by default, so a dialog's scroll does not clip it (use-overlay rule 2). */
  positionMethod?: "absolute" | "fixed"
  side?: "top" | "bottom"
  align?: "start" | "center" | "end"
  /** Distance from the field, in px. 4 by default. */
  sideOffset?: number
  /** Room kept from the viewport's edges, in px. 8 by default. */
  collisionPadding?: number
}

// The list under the field, as wide as the field (--anchor-width) and never taller than the room
// the positioner measured.
const ComboboxContent = React.forwardRef<HTMLDivElement, ComboboxContentProps>(
  ({ align = "start", children, className, collisionPadding = 8, container, onClick, onPointerDown, positionMethod = "fixed", side = "bottom", sideOffset = 4, ...props }, ref) => {
    const [anchor, anchorNode] = usePortalAnchor()
    const host = useHostContainer(anchorNode, container)
    const region = useRegionAttributes(anchorNode)
    const guardRef = useEscapeGuard<HTMLDivElement>()
    const popupRef = useMergedRefs(ref, guardRef)
    return (
      <>
        {anchor}
        <ComboboxPrimitive.Portal container={host}>
          <ComboboxPrimitive.Positioner
            data-slot="combobox-positioner"
            positionMethod={positionMethod}
            side={side}
            align={align}
            sideOffset={sideOffset}
            collisionPadding={collisionPadding}
            className="z-[var(--z-popover,60)]"
            {...region}
          >
            <ComboboxPrimitive.Popup
              ref={popupRef}
              data-slot="combobox-content"
              className={withBaseClassName(cn(comboboxSurfaceClasses, "w-[var(--anchor-width)] min-w-[12rem]"), className as StateClassName<ComboboxPrimitive.Popup.State>)}
              onClick={isolateEvent(onClick)}
              onPointerDown={isolateEvent(onPointerDown)}
              {...props}
            >
              {children}
            </ComboboxPrimitive.Popup>
          </ComboboxPrimitive.Positioner>
        </ComboboxPrimitive.Portal>
      </>
    )
  },
)
ComboboxContent.displayName = "ComboboxContent"

// The options' scroll region: at most 18rem, or the room left.
const ComboboxList = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof ComboboxPrimitive.List>>(({ className, ...props }, ref) => (
  <ComboboxPrimitive.List
    ref={ref}
    data-slot="combobox-list"
    className={withBaseClassName("max-h-[min(18rem,var(--available-height))] min-h-0 overflow-y-auto overscroll-contain scroll-py-1 empty:hidden", className as StateClassName<ComboboxPrimitive.List.State>)}
    {...props}
  />
))
ComboboxList.displayName = "ComboboxList"

export interface ComboboxItemProps extends React.ComponentPropsWithoutRef<typeof ComboboxPrimitive.Item> {
  /** A 16px icon, avatar or dot before the label. */
  icon?: React.ReactNode
}

const ComboboxItem = React.forwardRef<HTMLDivElement, ComboboxItemProps>(({ children, className, icon, onPointerDownCapture, ...props }, ref) => (
  <ComboboxPrimitive.Item
    ref={ref}
    data-slot="combobox-item"
    className={withBaseClassName(comboboxItemClasses, className as StateClassName<ComboboxPrimitive.Item.State>)}
    onPointerDownCapture={(event) => {
      onPointerDownCapture?.(event)
      tapSelects(event)
    }}
    {...props}
  >
    {icon ? (
      <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center text-[var(--muted-foreground)]">
        {icon}
      </span>
    ) : null}
    <span className="min-w-0 flex-1 truncate">{children}</span>
    <ComboboxPrimitive.ItemIndicator data-slot="combobox-item-indicator" className="ml-auto flex size-4 shrink-0 items-center justify-center">
      <Check aria-hidden="true" />
    </ComboboxPrimitive.ItemIndicator>
  </ComboboxPrimitive.Item>
))
ComboboxItem.displayName = "ComboboxItem"

// What the list says when nothing matches: "Aucun résultat pour « … »". Rendered only then.
const ComboboxEmpty = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof ComboboxPrimitive.Empty>>(({ className, ...props }, ref) => (
  <ComboboxPrimitive.Empty
    ref={ref}
    data-slot="combobox-empty"
    className={withBaseClassName("px-2 py-2 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)] empty:hidden", className as StateClassName<ComboboxPrimitive.Empty.State>)}
    {...props}
  />
))
ComboboxEmpty.displayName = "ComboboxEmpty"

/** A titled set of options. Put its ComboboxGroupLabel first, inside it. */
const ComboboxGroup = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof ComboboxPrimitive.Group>>(({ className, ...props }, ref) => (
  <ComboboxPrimitive.Group ref={ref} data-slot="combobox-group" className={withBaseClassName("grid", className as StateClassName<ComboboxPrimitive.Group.State>)} {...props} />
))
ComboboxGroup.displayName = "ComboboxGroup"

// A group's heading: 12/16, muted, as a menu's.
const ComboboxGroupLabel = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof ComboboxPrimitive.GroupLabel>>(({ className, ...props }, ref) => (
  <ComboboxPrimitive.GroupLabel
    ref={ref}
    data-slot="combobox-group-label"
    className={withBaseClassName("px-2 pb-1 pt-2 text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] text-[var(--muted-foreground)] select-none", className as StateClassName<ComboboxPrimitive.GroupLabel.State>)}
    {...props}
  />
))
ComboboxGroupLabel.displayName = "ComboboxGroupLabel"

export {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  comboboxItemClasses,
  comboboxSurfaceClasses,
  tapSelects,
}
