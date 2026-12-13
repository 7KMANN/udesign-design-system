"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// The overlay foundation (wave 2, D-76 proposed; base-ui-spike.md section 4). While Dialog and Sheet
// stay on Radix, every Base UI popup (Popover, then Menu, ContextMenu, Combobox, Picker) follows one
// rule, built here once so no app has to know it:
//
// 1. Portal into the host. DialogContent and SheetContent provide their element through
//    OverlayHostContext. A popup reads the context first; without it, its hidden anchor finds the
//    nearest [role="dialog"] or [role="alertdialog"] above it, skipping dialogs Base UI owns (their
//    popups portal to <body> as Base UI intends). A container prop overrides both. Radix's focus
//    trap, outside press and scroll lock then count the popup as inside the dialog.
// 2. Position fixed (the wrappers' default), so the dialog's own scroll does not clip the popup.
// 3. Guard Escape: Radix closes its dialog on a capture-phase keydown on the document. The guard
//    listens on the window, before it, and prevents the event while its popup is open, so the first
//    Escape closes the popup only. Base UI closes its popup either way. A page's own Escape handler
//    checks event.defaultPrevented the same way.
// 4. No transform on an open DialogContent (dialog.tsx): a transformed ancestor clips a fixed popup.
//
// A portalled overlay also leaves the region it was opened from, so the anchor copies the nearest
// data-scenario, data-density and data-density-default above it onto the overlay's root. <html>'s
// own values need no copy.
//
// No Base UI import: Dialog, Sheet, Select and Tooltip (Radix) use it too, and it ships in core.

/** A Base UI part's className: a string, or a function of the part's state. */
export type StateClassName<State> = string | ((state: State) => string | undefined) | undefined

/** Puts the wrapper's classes in front of the caller's, whether the caller's is a string or a function of state. */
function withBaseClassName<State>(base: string, className: StateClassName<State>): StateClassName<State> {
  if (typeof className === "function") return (state: State) => cn(base, className(state))
  return cn(base, className)
}

/** Where a popup can portal: an element, a ref to one, or a shadow root, as Base UI accepts. */
export type OverlayContainer = HTMLElement | ShadowRoot | React.RefObject<HTMLElement | ShadowRoot | null> | null

/** An open host: a Radix DialogContent or SheetContent, and the slot where a toast fired while it is open renders. */
export interface OverlayHost {
  /** The host's content element. Null until it mounts. */
  element: HTMLElement | null
  /** The host's toast slot (W2-19 renders into it). Null until it mounts. */
  toastSlot: HTMLElement | null
}

/** Provided by DialogContent and SheetContent. Null outside any host. */
const OverlayHostContext = React.createContext<OverlayHost | null>(null)

/** Sets a ref of any kind. */
function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) (ref as { current: T | null }).current = value
}

/** One ref callback that sets every ref given, for a part that needs its own ref beside the caller's. */
function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined>): React.RefCallback<T> {
  return (value) => {
    for (const ref of refs) setRef(ref, value)
  }
}

/** mergeRefs, kept stable while its refs are, so React does not detach and attach the node on every render. */
function useMergedRefs<T>(...refs: Array<React.Ref<T> | undefined>): React.RefCallback<T> {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return React.useMemo(() => mergeRefs(...refs), refs)
}

/**
 * The hidden anchor, rendered in place where the overlay is written: [anchor, node]. Render the
 * anchor outside the portal; the hooks below read the DOM from its node.
 */
function usePortalAnchor(): readonly [React.ReactElement, HTMLSpanElement | null] {
  const [node, setNode] = React.useState<HTMLSpanElement | null>(null)
  const anchor = <span ref={setNode} hidden data-slot="portal-anchor" />
  return [anchor, node] as const
}

const DIALOG = '[role="dialog"], [role="alertdialog"]'
// Base UI renders every portal as a <div data-base-ui-portal>, so a dialog inside one is Base UI's
// own (a Drawer, a popover's popup): its popups portal as Base UI intends, and the lookup goes on
// above the portal.
const BASE_UI_PORTAL = "[data-base-ui-portal]"

/** The nearest Radix dialog or sheet above a node, skipping dialogs Base UI owns. */
function findHostElement(node: Element | null): HTMLElement | null {
  let from = node?.parentElement ?? null
  while (from) {
    const dialog = from.closest<HTMLElement>(DIALOG)
    if (!dialog) return null
    const portal = dialog.closest(BASE_UI_PORTAL)
    if (!portal) return dialog
    from = portal.parentElement
  }
  return null
}

/**
 * Where a popup portals: the container prop when given (null waits, as Base UI does), else the
 * host the context provides, else the dialog the anchor sits in, else undefined (Base UI's <body>).
 */
function useHostContainer(anchorNode: Element | null, container?: OverlayContainer): OverlayContainer | undefined {
  const host = React.useContext(OverlayHostContext)
  if (container !== undefined) return container
  if (host?.element) return host.element
  return findHostElement(anchorNode) ?? undefined
}

/** The region attributes an overlay copies onto its root. */
export interface RegionAttributes {
  "data-scenario"?: string
  "data-density"?: string
  "data-density-default"?: string
}

const REGION_ATTRIBUTES = ["data-scenario", "data-density", "data-density-default"] as const

/**
 * The nearest data-scenario, data-density and data-density-default on an element or above it.
 * <html> is skipped: its values already reach every overlay. The Toaster reads it from a toast's
 * `from` element, so a toast fired from a floor or a compact region keeps that density.
 */
function readRegionAttributes(element: Element | null | undefined): RegionAttributes {
  const attributes: RegionAttributes = {}
  const root = element?.ownerDocument.documentElement
  for (const name of REGION_ATTRIBUTES) {
    const region = element?.closest(`[${name}]`)
    const value = region && region !== root ? region.getAttribute(name) : null
    if (value !== null && value !== undefined) attributes[name] = value
  }
  return attributes
}

/**
 * The region attributes above the anchor, to spread on the overlay's root (the Base UI positioner,
 * or the Radix content). Read on each render, so an overlay that opens after the region changed (a
 * density switch) takes the new value.
 */
function useRegionAttributes(anchorNode: Element | null): RegionAttributes {
  return readRegionAttributes(anchorNode?.parentElement)
}

/**
 * The Escape guard (base-ui-spike.md section 3.3). Put the returned ref on the popup: while it has
 * data-open, a capture-phase keydown on its window prevents Escape before Radix's dialog sees it,
 * so the first Escape closes the popup only. IME composition is left alone.
 */
function useEscapeGuard<T extends HTMLElement = HTMLElement>(enabled = true): React.RefCallback<T> {
  const [node, setNode] = React.useState<T | null>(null)
  React.useEffect(() => {
    if (!enabled || !node) return
    const view = node.ownerDocument.defaultView ?? window
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing) return
      if (node.hasAttribute("data-open")) event.preventDefault()
    }
    view.addEventListener("keydown", onKeyDown, { capture: true })
    return () => view.removeEventListener("keydown", onKeyDown, { capture: true })
  }, [enabled, node])
  return setNode
}

/**
 * The phone form of a list overlay (D-80 proposed, W2-15). Below 768px (D-36's breakpoint) a Menu,
 * a ContextMenu and a Picker open as a sheet on the bottom edge: full width, top corners
 * --radius-lg, a backdrop, a grab handle, at most 70svh high, the safe area below. It is the same
 * Base UI popup, so every role, key and focus return stays: the wrapper pins its positioner to the
 * bottom edge with important declarations, which beat the inline position Base UI writes. No swipe:
 * a press on the backdrop or Escape closes it. A Popover and a Tooltip stay anchored.
 */
const overlayPhoneSheet = {
  /** On the positioner: fixed to the bottom edge, full width, whatever Base UI computed. */
  positioner:
    "max-md:![position:fixed] max-md:!inset-x-0 max-md:!top-auto max-md:!bottom-0 max-md:!w-auto max-md:![transform:none] max-md:!max-h-[70svh]",
  /** On the popup: the width, the top corners, the height cap and the safe area; it slides up a little. */
  popup:
    "max-md:w-full max-md:min-w-0 max-md:max-w-none max-md:max-h-[70svh] max-md:rounded-b-none max-md:rounded-t-[var(--radius-lg)] max-md:pb-[calc(0.375rem+env(safe-area-inset-bottom,0px))] max-md:data-[starting-style]:translate-y-2 max-md:data-[ending-style]:translate-y-2",
  /** On the backdrop: the scrim on a phone; above, a transparent layer that takes the closing press. */
  backdrop:
    "fixed inset-0 z-[var(--z-popover,60)] max-md:bg-[var(--backdrop)] max-md:opacity-60 transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
  /** The grab handle, on a phone only: decoration, so the sheet reads as one. */
  handle: "mx-auto mb-1.5 mt-0.5 block h-1 w-9 shrink-0 rounded-full bg-[var(--input)] md:hidden",
} as const

/**
 * Keeps a popup's events in the popup (Q2, "Title opens, controls work"). React bubbles an event
 * from a portal through the tree it was written in, so a press or an Enter on a menu item would
 * reach the row or the cell around the menu and open the row. The wrapper calls the page's own
 * handler first, then stops the event there.
 */
function isolateEvent<E extends React.SyntheticEvent>(handler?: (event: E) => void): (event: E) => void {
  return (event) => {
    handler?.(event)
    event.stopPropagation()
  }
}

// The open hosts, oldest first. The Toaster (W2-19) renders into the topmost one's toast slot,
// because Radix makes everything outside an open modal inert.
type Listener = () => void
let hosts: readonly OverlayHost[] = []
const listeners = new Set<Listener>()
const emit = () => listeners.forEach((listener) => listener())

/** Adds a host to the open hosts; the returned function removes it. */
function registerOverlayHost(host: OverlayHost): () => void {
  hosts = [...hosts, host]
  emit()
  return () => {
    hosts = hosts.filter((entry) => entry !== host)
    emit()
  }
}

const subscribe = (listener: Listener) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
const topHost = () => hosts[hosts.length - 1] ?? null
const noHost = () => null

/** The topmost open host, or null when none is open. */
function useTopOverlayHost(): OverlayHost | null {
  return React.useSyncExternalStore(subscribe, topHost, noHost)
}

/**
 * For a host's content (DialogContent, SheetContent): the context value to provide, the ref for its
 * element and for its toast slot. It registers itself while both are mounted.
 */
function useOverlayHost(): { host: OverlayHost; elementRef: React.RefCallback<HTMLElement>; toastSlotRef: React.RefCallback<HTMLElement> } {
  const [element, setElement] = React.useState<HTMLElement | null>(null)
  const [toastSlot, setToastSlot] = React.useState<HTMLElement | null>(null)
  const host = React.useMemo(() => ({ element, toastSlot }), [element, toastSlot])
  React.useEffect(() => {
    if (!host.element) return
    return registerOverlayHost(host)
  }, [host])
  return { host, elementRef: setElement, toastSlotRef: setToastSlot }
}

/**
 * The host's toast slot: an empty element out of the layout flow, so it takes no room and moves no
 * box (D-51). A toast fired while the host is open renders here.
 */
const OverlayToastSlot = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div ref={ref} data-slot="overlay-toast-slot" className={cn("fixed size-0", className)} {...props} />
))
OverlayToastSlot.displayName = "OverlayToastSlot"

export {
  OverlayHostContext,
  OverlayToastSlot,
  findHostElement,
  isolateEvent,
  mergeRefs,
  overlayPhoneSheet,
  readRegionAttributes,
  registerOverlayHost,
  useEscapeGuard,
  useHostContainer,
  useMergedRefs,
  useOverlayHost,
  usePortalAnchor,
  useRegionAttributes,
  useTopOverlayHost,
  withBaseClassName,
}
