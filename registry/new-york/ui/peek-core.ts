import type { AddressAdapter } from "@/components/ui/view-state"

// The peek's plain parts (wave 4, W4-10; Δ-197 proposed, the plan's Δ-184), no React: its width and
// where it keeps it, its mode by the screen's width, the step through a list, and its place in the
// address. peek.tsx and its tests use them; a page with no React can too.
//
// The address: ?item=J-2418 names the item the peek shows, so a link opens it and Back closes it.
// Opening pushes an entry (Back closes the peek); a step to another item replaces it (Back does not
// walk through every item looked at); closing goes back when the entry is the peek's own and nothing
// else in the address changed since, and otherwise takes the param off in place.

/** The narrowest and the widest a person can make the peek, in px. */
export const PEEK_WIDTH_MIN = 360
export const PEEK_WIDTH_MAX = 720
/** The list beside a docked peek never gets narrower than 22rem. */
export const PEEK_LIST_MIN_REM = 22
/** An arrow key on the resize handle moves it by 16px, by 64 with Shift. */
export const PEEK_WIDTH_STEP = 16
export const PEEK_WIDTH_STEP_LARGE = 64
/** Where the width a person chose is kept, in localStorage: one width for every peek of the product. */
export const PEEK_WIDTH_KEY = "ud-peek-width"

export type PeekMode = "docked" | "floating" | "drawer"

/** Docked beside the list from 1024px, floating over its end from 768, a full-height drawer under that. */
export function peekModeFor(viewportWidth: number): PeekMode {
  if (viewportWidth >= 1024) return "docked"
  if (viewportWidth >= 768) return "floating"
  return "drawer"
}

/**
 * A width a person set (a drag, a key, a stored width), held between 360 and 720, and never so wide
 * that the list beside it gets under 22rem when the panes' width is known. The default width
 * (--peek-width) is not clamped: the profile sets it.
 */
export function clampPeekWidth(width: number, panesWidth?: number | null, rootFontSize = 16): number {
  const room = panesWidth && panesWidth > 0 ? panesWidth - PEEK_LIST_MIN_REM * rootFontSize : PEEK_WIDTH_MAX
  const max = Math.max(PEEK_WIDTH_MIN, Math.min(PEEK_WIDTH_MAX, room))
  if (!Number.isFinite(width)) return PEEK_WIDTH_MIN
  return Math.round(Math.min(max, Math.max(PEEK_WIDTH_MIN, width)))
}

type ReadStore = Pick<Storage, "getItem"> | null | undefined
type WriteStore = Pick<Storage, "setItem" | "removeItem"> | null | undefined

function defaultStore(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage
  } catch {
    return null
  }
}

/** The width a person chose, or null: none kept, storage refused, or a value that is not a width. */
export function readPeekWidth(store: ReadStore = defaultStore(), key = PEEK_WIDTH_KEY): number | null {
  try {
    const raw = store?.getItem(key)
    if (!raw) return null
    const value = Number(raw)
    return Number.isFinite(value) && value > 0 ? clampPeekWidth(value) : null
  } catch {
    return null
  }
}

/** Keeps a width, or forgets it (null: back to the default). A store that refuses is ignored. */
export function writePeekWidth(width: number | null, store: WriteStore = defaultStore(), key = PEEK_WIDTH_KEY): void {
  try {
    if (width === null) store?.removeItem(key)
    else store?.setItem(key, String(Math.round(width)))
  } catch {
    // Private mode or a full store: the width holds for this visit only.
  }
}

/**
 * The resize handle's keys, as a separator's (WAI-ARIA): the peek sits at the end, so ArrowLeft
 * widens it and ArrowRight narrows it, by 16 (64 with Shift); Home is the narrowest, End the widest;
 * Enter goes back to the default ("default"). Any other key: null.
 */
export function peekWidthFromKey(key: string, shiftKey: boolean, current: number, panesWidth?: number | null, rootFontSize = 16): number | "default" | null {
  const step = shiftKey ? PEEK_WIDTH_STEP_LARGE : PEEK_WIDTH_STEP
  switch (key) {
    case "ArrowLeft":
      return clampPeekWidth(current + step, panesWidth, rootFontSize)
    case "ArrowRight":
      return clampPeekWidth(current - step, panesWidth, rootFontSize)
    case "Home":
      return clampPeekWidth(PEEK_WIDTH_MIN, panesWidth, rootFontSize)
    case "End":
      return clampPeekWidth(PEEK_WIDTH_MAX, panesWidth, rootFontSize)
    case "Enter":
      return "default"
    default:
      return null
  }
}

/** Where an item sits in the list: 1-based, and how many there are. 0 when it is not in the list. */
export function peekPosition(ids: readonly string[], id: string | null): { index: number; count: number } {
  return { index: id === null ? 0 : ids.indexOf(id) + 1, count: ids.length }
}

/** The item before or after, or null at the list's end (the step stops, it does not wrap). */
export function peekStep(ids: readonly string[], id: string | null, delta: 1 | -1): string | null {
  if (!ids.length) return null
  const at = id === null ? -1 : ids.indexOf(id)
  if (at < 0) return delta > 0 ? ids[0] : ids[ids.length - 1]
  const next = at + delta
  return next < 0 || next >= ids.length ? null : ids[next]
}

export interface PeekAddressOptions {
  /** The param that names the item: item by default. */
  param?: string
  /** Steps back one entry, as Back does (history.back()). Without it, closing always replaces. */
  back?: () => void
}

export interface PeekAddress {
  /** The item the address names, or null. */
  read(): string | null
  /** Opens an item: a push when the peek was closed, so Back closes it; a replace when it was open. */
  open(id: string): void
  /** Shows another item: always a replace. */
  step(id: string): void
  /** Closes: back when the entry is the peek's own and nothing else changed, else the param comes off in place. */
  close(): void
  /** Told when the address changes from outside (Back, Forward). */
  subscribe(onChange: () => void): () => void
}

const without = (params: URLSearchParams, param: string) => {
  const next = new URLSearchParams(params)
  next.delete(param)
  next.sort()
  return next.toString()
}

export function peekAddress(address: AddressAdapter, { param = "item", back }: PeekAddressOptions = {}): PeekAddress {
  const stepBack = back ?? (address as Partial<{ back: () => void }>).back?.bind(address)
  // The address without the item when the peek pushed its entry: Back returns there only while the
  // rest of the address is the same, so a filter changed in the meantime is never undone.
  let owned: string | null = null
  const read = () => address.read().get(param) || null
  const writeItem = (id: string | null, mode: "push" | "replace") => {
    const params = address.read()
    if (id === null) params.delete(param)
    else params.set(param, id)
    address.write(params, mode)
  }
  return {
    read,
    open(id) {
      const current = read()
      if (current === id) return
      if (current === null) {
        owned = without(address.read(), param)
        writeItem(id, "push")
      } else writeItem(id, "replace")
    },
    step(id) {
      if (read() === id) return
      writeItem(id, "replace")
    },
    close() {
      if (read() === null) {
        owned = null
        return
      }
      const mine = owned !== null && owned === without(address.read(), param) && Boolean(stepBack)
      owned = null
      if (mine) stepBack!()
      else writeItem(null, "replace")
    },
    subscribe(onChange) {
      return address.subscribe(() => {
        // Back or Forward left the peek's entry: it is no longer the peek's to go back from.
        if (read() === null) owned = null
        onChange()
      })
    },
  }
}
