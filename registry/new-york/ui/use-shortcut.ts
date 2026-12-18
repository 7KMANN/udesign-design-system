"use client"

import * as React from "react"

import { isEditableTarget } from "@/components/ui/undo-core"

/**
 * The one way a component binds a key (wave 3, D-88 proposed): useShortcut(key, handler, options).
 *
 *   useShortcut("j", () => move(1))                 // a single key
 *   useShortcut("shift+j", () => extend(1))
 *   useShortcut("ArrowDown", () => move(1), { target: listRef })
 *   useShortcut("mod+k", toggleMenu, { allowInFields: true })
 *
 * Keys: a letter or a sign ("j", "?"), a named key ("Enter", "Escape", "ArrowDown", "Home", "space",
 * "F10", "ContextMenu"), with modifiers before it: "shift+", "alt+", "ctrl+", "meta+", and "mod+",
 * which is Cmd on a Mac and Ctrl elsewhere. A key the handler takes calls preventDefault, so a page's
 * own listener further out (the showcase's T, P and C) yields; a handler that returns false leaves
 * the event alone.
 *
 * Every key skips an event already handled (defaultPrevented), IME composition, a text field, a
 * select or an editable region (allowInFields lets Ctrl+K through), and the focus inside a dialog,
 * a menu or a listbox, which own their keys. A single key, a character with or without Shift, also
 * skips Ctrl, Alt or Meta held and <html data-single-keys="off">, the person's Appearance setting
 * (WCAG 2.1.4, use-appearance's singleKeys). Space, Enter, the arrows and Escape are not single keys:
 * they keep working with single keys off.
 */

export interface ShortcutOptions {
  /** Where to listen: the document (the default, a page's keys) or one element (a list's keys). */
  target?: React.RefObject<HTMLElement | null> | "document"
  /** Off while false. */
  enabled?: boolean
  /** Fires in a text field too (Ctrl or Cmd+K). Never for a single key. */
  allowInFields?: boolean
  /** Forces the single-key guards on or off; by default a character key with no Ctrl, Alt or Meta is single. */
  single?: boolean
  /** Listens in the capture phase, before the target's own handlers. */
  capture?: boolean
}

export interface ParsedShortcut {
  key: string
  shift: boolean
  alt: boolean
  ctrl: boolean
  meta: boolean
  mod: boolean
}

const NAMED: Record<string, string> = { space: " ", esc: "Escape", up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight", del: "Delete", menu: "ContextMenu" }

export function parseShortcut(shortcut: string): ParsedShortcut {
  const parts = shortcut.split("+")
  // "shift++" is Shift and the plus sign.
  const raw = parts.length > 1 && parts[parts.length - 1] === "" ? "+" : parts[parts.length - 1]
  const modifiers = new Set(parts.slice(0, raw === "+" ? -2 : -1).map((part) => part.toLowerCase()))
  const key = NAMED[raw.toLowerCase()] ?? raw
  return { key, shift: modifiers.has("shift"), alt: modifiers.has("alt"), ctrl: modifiers.has("ctrl"), meta: modifiers.has("meta"), mod: modifiers.has("mod") }
}

const isMac = () => typeof navigator !== "undefined" && /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent)

/** Does the event press exactly this shortcut? Letters match either case; Shift must match as written. */
export function matchShortcut(event: Pick<KeyboardEvent, "key" | "shiftKey" | "altKey" | "ctrlKey" | "metaKey">, shortcut: string | ParsedShortcut, mac: boolean = isMac()): boolean {
  const parsed = typeof shortcut === "string" ? parseShortcut(shortcut) : shortcut
  const wantCtrl = parsed.ctrl || (parsed.mod && !mac)
  const wantMeta = parsed.meta || (parsed.mod && mac)
  if (event.ctrlKey !== wantCtrl || event.metaKey !== wantMeta || event.altKey !== parsed.alt) return false
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
  const want = parsed.key.length === 1 ? parsed.key.toLowerCase() : parsed.key
  if (key !== want) return false
  // A sign typed with Shift ("?") matches without "shift+" written; a letter or a named key does not.
  const isSign = want.length === 1 && want.toLowerCase() === want.toUpperCase() && want !== " "
  return isSign || event.shiftKey === parsed.shift
}

/** A single key: a character, with or without Shift, and no Ctrl, Alt or Meta. Space is not one. */
export function isSingleKey(shortcut: string | ParsedShortcut): boolean {
  const parsed = typeof shortcut === "string" ? parseShortcut(shortcut) : shortcut
  return parsed.key.length === 1 && parsed.key !== " " && !parsed.ctrl && !parsed.meta && !parsed.mod && !parsed.alt
}

/** The person turned single-key shortcuts off (use-appearance's singleKeys writes it on <html>). */
export function singleKeysOff(doc: Document | undefined = typeof document === "undefined" ? undefined : document): boolean {
  return doc?.documentElement.getAttribute("data-single-keys") === "off"
}

/** The focus is inside something that owns its keys: a dialog, a menu or a list box. */
export function inKeyOwner(target: EventTarget | null): boolean {
  if (!target || typeof (target as Element).closest !== "function") return false
  return Boolean((target as Element).closest('[role="dialog"], [role="alertdialog"], [role="menu"], [role="menubar"], [role="listbox"]'))
}

/** Whether a shortcut should take this keydown: every guard of the header comment. */
export function shouldHandleShortcut(event: KeyboardEvent, shortcut: string | ParsedShortcut, options: Pick<ShortcutOptions, "allowInFields" | "single"> = {}): boolean {
  if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return false
  const parsed = typeof shortcut === "string" ? parseShortcut(shortcut) : shortcut
  if (!matchShortcut(event, parsed)) return false
  const single = options.single ?? isSingleKey(parsed)
  if (single && (singleKeysOff((event.target as Node | null)?.ownerDocument ?? undefined) || event.ctrlKey || event.altKey || event.metaKey)) return false
  if ((single || !options.allowInFields) && isEditableTarget(event.target)) return false
  if (!options.allowInFields && inKeyOwner(event.target)) return false
  return true
}

/**
 * Binds one key. The handler may return false to leave the event alone (no preventDefault), for a
 * key that means nothing here right now (T outside a group).
 */
export function useShortcut(shortcut: string | readonly string[], handler: (event: KeyboardEvent) => void | boolean, options: ShortcutOptions = {}): void {
  const { target = "document", enabled = true, allowInFields = false, single, capture = false } = options
  const handlerRef = React.useRef(handler)
  // The newest handler, set as the render commits (before any layout effect or key can run), not during render.
  React.useInsertionEffect(() => {
    handlerRef.current = handler
  })
  const keys = typeof shortcut === "string" ? [shortcut] : shortcut
  const signature = keys.join("\n")

  React.useEffect(() => {
    if (!enabled) return
    const node: Document | HTMLElement | null = target === "document" ? (typeof document === "undefined" ? null : document) : target.current
    if (!node) return
    const parsed = signature.split("\n").map((key) => parseShortcut(key))
    const listener = (event: Event) => {
      const keyEvent = event as KeyboardEvent
      if (!parsed.some((key) => shouldHandleShortcut(keyEvent, key, { allowInFields, single }))) return
      if (handlerRef.current(keyEvent) === false) return
      keyEvent.preventDefault()
    }
    node.addEventListener("keydown", listener, capture)
    return () => node.removeEventListener("keydown", listener, capture)
  }, [enabled, target, signature, allowInFields, single, capture])
}
