"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { Check, ChevronDown, ChevronUp } from "lucide-react"

import { cn } from "@/lib/utils"
import { type OverlayContainer, type StateClassName, isolateEvent, useEscapeGuard, useHostContainer, useMergedRefs, usePortalAnchor, useRegionAttributes, withBaseClassName } from "@/components/ui/use-overlay"

// Select on Base UI's Select since v5.0.0 (W5-11; D-109, Δ-228 proposed). The v4 names, classes and
// look are kept; the props are Base UI's, with the v4 ones mapped here:
//
// - SelectContent position="popper" (the default here, as in v4) places the list under the trigger at
//   its width (Base UI's alignItemWithTrigger={false}); "item-aligned" lays the chosen item over the
//   trigger's value (alignItemWithTrigger, on a mouse only). side, sideOffset and align go to the
//   positioner.
// - The placeholder stays on SelectValue. SelectLabel is a group's label (Base UI's GroupLabel). The
//   scroll buttons are Base UI's ScrollUpArrow and ScrollDownArrow.
// - The trigger shows the chosen item's label, not its value. Base UI reads it from the Root's items,
//   so Select builds them from the SelectItem elements among its children (through fragments,
//   arrays, plain elements, SelectContent and SelectGroup; it stops at any other component), and a
//   new items prop covers a list drawn by a component of the page's own. The label then shows at the
//   first render and in a server render.
// - onValueChange(value, details); onOpenChange(open, details) replaces Radix's onEscapeKeyDown,
//   onPointerDownOutside and onCloseAutoFocus (details.reason, details.cancel(); finalFocus on
//   SelectContent).
// - State attributes: the trigger carries data-popup-open and data-placeholder, an item
//   data-selected and data-highlighted, the list data-open or data-closed.
//
// Modal, Base UI's default (R69, D-110): while it is open a press outside closes it and lands on
// nothing under it. NativeSelect is still the choice for a long list, a dense grid and a phone
// (DESIGN.md "Choosing a select", D-43).
//
//   <Select defaultValue="embroidered" name="method">
//     <SelectTrigger aria-label="Méthode"><SelectValue placeholder="Choisir" /></SelectTrigger>
//     <SelectContent>
//       <SelectItem value="embroidered">Brodé</SelectItem>
//       <SelectItem value="printed">Imprimé</SelectItem>
//     </SelectContent>
//   </Select>

/** One option of the list, as Base UI reads it to label the trigger. */
export interface SelectItemEntry {
  value: unknown
  label: React.ReactNode
}

export type SelectProps<Value = string> = Omit<SelectPrimitive.Root.Props<Value, false>, "items" | "onValueChange"> & {
  /**
   * The options, when the SelectItem elements are drawn by a component Select cannot see into (a
   * list of the page's own). Without it, Select reads them from its children.
   */
  items?: SelectPrimitive.Root.Props<Value, false>["items"]
  /**
   * Called with the chosen item's value, and Base UI's details second. Typed on the items' own values,
   * as v4's was: Base UI passes null only for an item whose value is null.
   */
  onValueChange?: (value: Value, details: SelectPrimitive.Root.ChangeEventDetails) => void
}

/** The SelectItem elements among a Select's children, walked through the parts that only hold them. */
function collectItems(node: React.ReactNode, into: SelectItemEntry[]): SelectItemEntry[] {
  if (node === null || node === undefined || typeof node === "boolean") return into
  if (Array.isArray(node)) {
    for (const child of node) collectItems(child, into)
    return into
  }
  if (!React.isValidElement<{ children?: React.ReactNode; value?: unknown }>(node)) return into
  if (node.type === SelectItem) {
    into.push({ value: node.props.value ?? null, label: node.props.children })
    return into
  }
  const holds = node.type === React.Fragment || typeof node.type === "string" || HOLDERS.has(node.type)
  if (holds) collectItems(node.props.children, into)
  return into
}

/** The items of a Select: the prop when given, else those its children hold, else none (Base UI shows the value). */
function selectItems(children: React.ReactNode, items: SelectProps["items"]): SelectProps["items"] {
  if (items !== undefined) return items
  const found = collectItems(children, [])
  return found.length ? found : undefined
}

function Select<Value = string>({ children, items, onValueChange, ...props }: SelectProps<Value>) {
  const resolved = React.useMemo(() => selectItems(children, items as SelectProps["items"]), [children, items])
  return (
    <SelectPrimitive.Root<Value, false>
      items={resolved}
      onValueChange={onValueChange as SelectPrimitive.Root.Props<Value, false>["onValueChange"]}
      {...(props as SelectPrimitive.Root.Props<Value, false>)}
    >
      {children}
    </SelectPrimitive.Root>
  )
}

const SelectGroup = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Group>>((props, ref) => (
  <SelectPrimitive.Group ref={ref} data-slot="select-group" {...props} />
))
SelectGroup.displayName = "SelectGroup"

const SelectValue = React.forwardRef<HTMLSpanElement, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Value>>((props, ref) => (
  <SelectPrimitive.Value ref={ref} data-slot="select-value" {...props} />
))
SelectValue.displayName = "SelectValue"

// The trigger's rest fill is --background, the canvas tone, so its hover and press read the canvas
// ladder wherever it sits: in the work panel or a dialog the panel's hover is that same tone (Δ-96).
// Base UI opens the list on the press itself, and Chromium then drops the trigger's :active while the
// button is still down, so the press showed nothing (wave 5, Δ-228). The trigger marks its own press
// with data-held, from the pointer's down to its release, and draws it as :active (D-76). Base UI's
// data-pressed is not it: Base UI writes that for as long as the list is open.
function holdPress(event: React.PointerEvent<HTMLButtonElement>) {
  const trigger = event.currentTarget
  if (event.button !== 0 || trigger.disabled) return
  trigger.setAttribute("data-held", "")
  const view = trigger.ownerDocument.defaultView ?? window
  const release = () => {
    trigger.removeAttribute("data-held")
    view.removeEventListener("pointerup", release, true)
    view.removeEventListener("pointercancel", release, true)
  }
  view.addEventListener("pointerup", release, true)
  view.addEventListener("pointercancel", release, true)
}

const SelectTrigger = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>>(({ children, className, onPointerDown, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    data-slot="select-trigger"
    onPointerDown={(event: Parameters<NonNullable<typeof onPointerDown>>[0]) => {
      onPointerDown?.(event)
      holdPress(event)
    }}
    className={withBaseClassName(
      "flex h-[var(--control-height)] min-h-[var(--touch-target-min)] w-full cursor-pointer items-center justify-between rounded-[var(--radius)] border border-[var(--input)] bg-[var(--background)] px-[var(--field-padding-x,0.75rem)] py-[var(--field-padding-y,0.5rem)] text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--foreground)] transition-[transform,scale,background-color,color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] [--interactive-hover:var(--canvas-hover)] [--interactive-pressed:var(--canvas-pressed)] hover:bg-[var(--interactive-hover)] enabled:active:scale-[var(--motion-press-scale)] active:bg-[var(--interactive-pressed)] enabled:data-[held]:scale-[var(--motion-press-scale)] data-[held]:bg-[var(--interactive-pressed)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:bg-[var(--interactive-disabled)] disabled:text-[var(--interactive-disabled-foreground)] aria-[invalid=true]:border-[var(--tone-danger-foreground)] [&>span]:truncate",
      className as StateClassName<SelectPrimitive.Trigger.State>,
    )}
    {...props}
  >
    {children}
    {/* An explicit null child: Base UI's Icon otherwise passes its default "▼" into the chevron (Δ-253). */}
    <SelectPrimitive.Icon render={<ChevronDown className="size-4 opacity-60" aria-hidden="true" />}>{null}</SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
))
SelectTrigger.displayName = "SelectTrigger"

// Base UI shows each arrow only while the list can scroll that way, over its edge (it positions them).
const scrollArrowClasses = "inset-x-0 z-[1] flex min-h-[var(--touch-target-min)] cursor-default items-center justify-center bg-[var(--popover)] py-1"

const SelectScrollUpButton = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpArrow>>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollUpArrow
    ref={ref}
    data-slot="select-scroll-up-button"
    className={withBaseClassName(cn(scrollArrowClasses, "top-0 rounded-t-[var(--radius-lg)]"), className as StateClassName<SelectPrimitive.ScrollUpArrow.State>)}
    {...props}
  >
    <ChevronUp className="size-4" aria-hidden="true" />
  </SelectPrimitive.ScrollUpArrow>
))
SelectScrollUpButton.displayName = "SelectScrollUpButton"

const SelectScrollDownButton = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownArrow>>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollDownArrow
    ref={ref}
    data-slot="select-scroll-down-button"
    className={withBaseClassName(cn(scrollArrowClasses, "bottom-0 rounded-b-[var(--radius-lg)]"), className as StateClassName<SelectPrimitive.ScrollDownArrow.State>)}
    {...props}
  >
    <ChevronDown className="size-4" aria-hidden="true" />
  </SelectPrimitive.ScrollDownArrow>
))
SelectScrollDownButton.displayName = "SelectScrollDownButton"

export interface SelectContentProps extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Popup> {
  /**
   * Where the list renders, in place of <body>: for example a frame or a preview, or the host
   * use-overlay finds (a foreign Radix dialog). Base UI Portal's container.
   */
  container?: OverlayContainer
  /** popper (the default): under the trigger, at its width. item-aligned: the chosen item over the trigger's value, on a mouse. */
  position?: "popper" | "item-aligned"
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end"
  align?: "start" | "center" | "end"
  /** Distance from the trigger in px, in the popper position. 4 by default. */
  sideOffset?: number
  alignOffset?: number
  /** fixed by default, so a dialog's scroll does not clip it (use-overlay rule 2). */
  positionMethod?: "absolute" | "fixed"
}

// The list is a popup on the shared overlay surface (wave 2, plan 3.1): --popover, the one overlay
// edge, --shadow-3, --radius-lg and --z-popover, so it shows above an open dialog. It fades in and out
// on fast as the other popups do; reduced motion makes it 0ms. It copies the region it was opened from
// (data-scenario, data-density) onto its positioner (use-overlay), and follows the overlay rule: fixed,
// the Escape guard, and its events kept in it (a press on an option never reaches the row under it).
const SelectContent = React.forwardRef<HTMLDivElement, SelectContentProps>(
  (
    { align = "start", alignOffset, children, className, container, onClick, onKeyDown, onPointerDown, position = "popper", positionMethod = "fixed", side = "bottom", sideOffset = 4, ...props },
    ref,
  ) => {
    const [anchor, anchorNode] = usePortalAnchor()
    const host = useHostContainer(anchorNode, container)
    const region = useRegionAttributes(anchorNode)
    const guardRef = useEscapeGuard<HTMLDivElement>()
    const popupRef = useMergedRefs(ref, guardRef)
    const popper = position === "popper"
    return (
      <>
        {anchor}
        <SelectPrimitive.Portal container={host}>
          <SelectPrimitive.Positioner
            data-slot="select-positioner"
            alignItemWithTrigger={!popper}
            positionMethod={positionMethod}
            side={side}
            align={align}
            sideOffset={popper ? sideOffset : 0}
            alignOffset={alignOffset}
            className="z-[var(--z-popover,60)] [outline:2px_solid_transparent]"
            {...region}
          >
            <SelectPrimitive.Popup
              ref={popupRef}
              data-slot="select-content"
              data-position={position}
              className={withBaseClassName(
                cn(
                  "relative min-w-32 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--overlay-border,var(--border))] bg-[var(--popover)] text-[var(--popover-foreground)] [box-shadow:var(--shadow-3)] focus-visible:[outline:2px_solid_transparent] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)]",
                  "origin-[var(--transform-origin)] transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-enter)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[ending-style]:ease-[var(--motion-easing-exit)]",
                  popper && "min-w-[var(--anchor-width)]",
                ),
                className as StateClassName<SelectPrimitive.Popup.State>,
              )}
              onClick={isolateEvent(onClick)}
              onKeyDown={isolateEvent(onKeyDown)}
              onPointerDown={isolateEvent(onPointerDown)}
              {...props}
            >
              <SelectScrollUpButton />
              <SelectPrimitive.List data-slot="select-viewport" className="max-h-[min(24rem,var(--available-height))] scroll-py-11 overflow-y-auto p-1">
                {children}
              </SelectPrimitive.List>
              <SelectScrollDownButton />
            </SelectPrimitive.Popup>
          </SelectPrimitive.Positioner>
        </SelectPrimitive.Portal>
      </>
    )
  },
)
SelectContent.displayName = "SelectContent"

// A group's label (v4's SelectLabel, Base UI's GroupLabel). The field's own label is a <label> or the
// trigger's aria-label.
const SelectLabel = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof SelectPrimitive.GroupLabel>>(({ className, ...props }, ref) => (
  <SelectPrimitive.GroupLabel
    ref={ref}
    data-slot="select-label"
    className={withBaseClassName("px-2 py-1.5 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] font-semibold", className as StateClassName<SelectPrimitive.GroupLabel.State>)}
    {...props}
  />
))
SelectLabel.displayName = "SelectLabel"

// The highlighted item (pointer or arrows) takes the selected tone, as v4's focused item did.
const SelectItem = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>>(({ children, className, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    data-slot="select-item"
    className={withBaseClassName(
      "relative flex min-h-[var(--touch-target-min)] w-full cursor-pointer select-none items-center rounded-[var(--radius-sm)] py-2 pl-8 pr-2 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] [outline:2px_solid_transparent] data-[highlighted]:bg-[var(--interactive-selected)] data-[highlighted]:text-[var(--interactive-selected-foreground)] active:bg-[var(--interactive-pressed)] data-[disabled]:cursor-not-allowed data-[disabled]:active:bg-transparent data-[disabled]:text-[var(--interactive-disabled-foreground)]",
      className as StateClassName<SelectPrimitive.Item.State>,
    )}
    {...props}
  >
    <span className="absolute left-2 flex size-4 items-center justify-center">
      <SelectPrimitive.ItemIndicator data-slot="select-item-indicator">
        <Check className="size-4" aria-hidden="true" />
      </SelectPrimitive.ItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
))
SelectItem.displayName = "SelectItem"

const SelectSeparator = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    data-slot="select-separator"
    className={withBaseClassName("-mx-1 my-1 h-px bg-[var(--border)]", className as StateClassName<SelectPrimitive.Separator.State>)}
    {...props}
  />
))
SelectSeparator.displayName = "SelectSeparator"

// The parts that only hold items: the walk goes through them (collectItems).
const HOLDERS = new Set<unknown>([SelectContent, SelectGroup])

export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue }
