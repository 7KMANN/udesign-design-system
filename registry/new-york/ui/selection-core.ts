// The selection model (wave 3, roadmap spec 7, D-87 proposed): which rows of a list or a table are
// ticked. Plain functions on plain values, no React, so ListRow, DataTable and a page's own code
// share one behaviour (D-83's pattern). use-selection.ts wraps it for React.
//
// - State: { mode: "some", ids } (the ticked rows) or { mode: "all", except } (every row the query
//   finds, but these), plus the anchor: the last row ticked or unticked by a plain or Ctrl tick.
// - The order is what the page shows: sorted, filtered, folded groups left out. A range runs over it.
// - A tick sets the anchor; a range (Shift) gives every row from the anchor to the target the
//   anchor's own state and leaves the anchor where it is.
// - "All" is for a product that knows more rows than it loaded (total): the bulk bar offers
//   "Select all 312" once every loaded row is ticked. Unticking a row then adds it to except.
// - A filter or a view change keeps only the ticked rows still in the result (keepOnly); "all" was
//   for the old query, so it clears. Paging keeps every tick: the count is the total.
// - Bulk actions receive toAction(state): { mode: "some", ids } or { mode: "all", except }, to which
//   the product adds its query, so it can act on its server.

export type SelectionState =
  | { readonly mode: "some"; readonly ids: ReadonlySet<string>; readonly anchor: string | null }
  | { readonly mode: "all"; readonly except: ReadonlySet<string>; readonly anchor: string | null }

/** What a bulk action receives: the ticked ids, or every row of the query but these. */
export type SelectionAction = { mode: "some"; ids: string[] } | { mode: "all"; except: string[] }

export const emptySelection: SelectionState = { mode: "some", ids: new Set<string>(), anchor: null }

export function isSelected(state: SelectionState, id: string): boolean {
  return state.mode === "some" ? state.ids.has(id) : !state.except.has(id)
}

/** How many rows are ticked. In "all" it needs the total the query finds; without it, the loaded count. */
export function selectedCount(state: SelectionState, total?: number): number {
  if (state.mode === "some") return state.ids.size
  return Math.max(0, (total ?? 0) - state.except.size)
}

function withId(state: SelectionState, id: string, on: boolean): SelectionState {
  if (state.mode === "some") {
    if (state.ids.has(id) === on) return state
    const ids = new Set(state.ids)
    if (on) ids.add(id)
    else ids.delete(id)
    return { mode: "some", ids, anchor: state.anchor }
  }
  if (state.except.has(id) === !on) return state
  const except = new Set(state.except)
  if (on) except.delete(id)
  else except.add(id)
  return { mode: "all", except, anchor: state.anchor }
}

/** A plain or Ctrl tick (a click on the check, X, Space, Ctrl+click on the row): toggles the row and sets the anchor. */
export function toggle(state: SelectionState, id: string): SelectionState {
  const next = withId(state, id, !isSelected(state, id))
  return { ...next, anchor: id }
}

/** Sets one row's tick, and the anchor, as toggle does. */
export function setSelected(state: SelectionState, id: string, on: boolean): SelectionState {
  return { ...withId(state, id, on), anchor: id }
}

/**
 * A Shift tick: every row from the anchor to `id`, in the order shown, takes the anchor's state. With
 * no anchor, or an anchor no longer shown (filtered out, folded away), it is a plain tick.
 */
export function selectRange(state: SelectionState, order: readonly string[], id: string): SelectionState {
  const from = state.anchor === null ? -1 : order.indexOf(state.anchor)
  const to = order.indexOf(id)
  if (from < 0 || to < 0) return toggle(state, id)
  const on = isSelected(state, order[from])
  let next = state
  for (let index = Math.min(from, to); index <= Math.max(from, to); index += 1) next = withId(next, order[index], on)
  return next === state ? state : { ...next, anchor: state.anchor }
}

/**
 * Shift+Up, Shift+Down, Shift+J, Shift+K: the highlight moves from `from` to `to` and the range
 * follows it. With no anchor shown, `from` becomes the anchor and is ticked first.
 */
export function extendRange(state: SelectionState, order: readonly string[], from: string, to: string): SelectionState {
  const anchored = state.anchor !== null && order.includes(state.anchor) ? state : setSelected(state, from, true)
  return selectRange(anchored, order, to)
}

/** Ctrl or Cmd+A, the header check: ticks every row shown on the page, keeping ticks on other pages. */
export function selectPage(state: SelectionState, order: readonly string[]): SelectionState {
  let next = state
  for (const id of order) next = withId(next, id, true)
  return next
}

/** Unticks every row shown on the page (the header check when all are ticked). */
export function clearPage(state: SelectionState, order: readonly string[]): SelectionState {
  let next = state
  for (const id of order) next = withId(next, id, false)
  return next
}

/** "Select all 312": every row the query finds, past the loaded ones. */
export function selectAll(state: SelectionState): SelectionState {
  return { mode: "all", except: new Set<string>(), anchor: state.anchor }
}

/** Escape, the bulk bar's close, and an action that ends the selection. */
export function clearSelection(): SelectionState {
  return emptySelection
}

/**
 * A filter or a view change: only the ticked rows still in the result stay ticked. "All" belonged to
 * the old query, so it clears (lead's reading; the plan says only that ticks leave with their rows).
 */
export function keepOnly(state: SelectionState, result: readonly string[]): SelectionState {
  if (state.mode === "all") return emptySelection
  const keep = new Set(result)
  const ids = new Set([...state.ids].filter((id) => keep.has(id)))
  if (ids.size === state.ids.size) return state
  return { mode: "some", ids, anchor: state.anchor !== null && keep.has(state.anchor) ? state.anchor : null }
}

/** Is every row shown on the page ticked? Some of them? (The header check: checked or indeterminate.) */
export function pageState(state: SelectionState, order: readonly string[]): "none" | "some" | "all" {
  if (order.length === 0) return "none"
  const ticked = order.filter((id) => isSelected(state, id)).length
  return ticked === 0 ? "none" : ticked === order.length ? "all" : "some"
}

/** The ticked ids among the given rows, in their order: how a page resolves a bulk action locally. */
export function selectedIn(state: SelectionState, order: readonly string[]): string[] {
  return order.filter((id) => isSelected(state, id))
}

/** What a bulk action receives (D-87): the product adds its query to an "all". */
export function toAction(state: SelectionState): SelectionAction {
  return state.mode === "some" ? { mode: "some", ids: [...state.ids] } : { mode: "all", except: [...state.except] }
}

/** Puts back a selection a bulk action ended, for its undo (D-87: Undo restores every row's value and the ticks). */
export function fromAction(action: SelectionAction): SelectionState {
  return action.mode === "some"
    ? { mode: "some", ids: new Set(action.ids), anchor: null }
    : { mode: "all", except: new Set(action.except), anchor: null }
}

export interface SelectionWords {
  /** The count, said in a polite region once per change: "3 sélectionnées". */
  count: (count: number) => string
  /** Said when the last tick goes. */
  cleared: string
}

export const SELECTION_WORDS: Record<"fr" | "en", SelectionWords> = {
  fr: { count: (count) => (count === 1 ? "1 sélectionnée" : `${count} sélectionnées`), cleared: "Sélection effacée" },
  en: { count: (count) => `${count} selected`, cleared: "Selection cleared" },
}

/** The language of an element's nearest lang, else the document's: English when it starts with "en". */
export function selectionLanguage(element?: Element | null): "fr" | "en" {
  const lang = element?.closest?.("[lang]")?.getAttribute("lang") ?? (typeof document === "undefined" ? "" : document.documentElement.lang)
  return /^en/i.test(lang ?? "") ? "en" : "fr"
}
