"use client"

import * as React from "react"

import {
  clearPage,
  clearSelection,
  emptySelection,
  extendRange,
  isSelected,
  keepOnly,
  pageState,
  selectAll,
  selectedCount,
  selectedIn,
  selectPage,
  selectRange,
  type SelectionAction,
  type SelectionState,
  setSelected,
  toAction,
  toggle,
} from "@/components/ui/selection-core"

/**
 * The selection model for React (D-87): one state for a list or a table, on selection-core.ts.
 *
 *   const selection = useSelection({ ids: shown.map((job) => job.code), total: 312 })
 *   <ListRows selection={selection}>...</ListRows>
 *   <BulkBar selection={selection} actions={...} />
 *
 * - ids: the rows the page shows, in the order shown (sorted, filtered, folded groups left out). A
 *   range runs over them; Ctrl+A ticks them.
 * - total: how many rows the query finds, when the product knows more than it loaded. The bulk bar
 *   then offers "Select all 312" once every loaded row is ticked.
 * - When ids changes because a filter or a view changed, call keepOnly(ids) (or pass
 *   pruneOnChange): ticked rows that left the result drop out. Paging keeps every tick, so a paged
 *   page does not prune.
 */
export interface UseSelectionOptions {
  ids: readonly string[]
  total?: number
  /** Drops ticked rows that leave ids whenever ids changes (a filter, a view, an archive). Defaults to true. */
  pruneOnChange?: boolean
  /** The first state of an uncontrolled selection, such as rows a page opens ticked. */
  defaultValue?: SelectionState
  /** A controlled selection: the state, and its setter. */
  value?: SelectionState
  onValueChange?: (state: SelectionState) => void
}

export interface UseSelectionResult {
  state: SelectionState
  /** The rows shown, as passed. */
  ids: readonly string[]
  total: number | undefined
  /** How many rows are ticked (in "all", the total less the unticked). */
  count: number
  /** Every shown row ticked, some, or none: the header check's state. */
  page: "none" | "some" | "all"
  /** "Select all 312" applies: every loaded row ticked, and the query finds more. */
  canSelectAll: boolean
  isSelected: (id: string) => boolean
  /** A plain or Ctrl tick: toggles and sets the anchor. */
  toggle: (id: string) => void
  setSelected: (id: string, on: boolean) => void
  /** A Shift tick, from the anchor to this row. */
  range: (id: string) => void
  /** Shift+arrow, Shift+J or K: the highlight moved from one row to the next. */
  extend: (from: string, to: string) => void
  selectPage: () => void
  clearPage: () => void
  selectAll: () => void
  clear: () => void
  keepOnly: (ids: readonly string[]) => void
  /** The ticked ids among the shown rows, in order. */
  selectedIds: string[]
  /** What a bulk action receives (D-87). */
  action: SelectionAction
  set: (state: SelectionState) => void
}

export function useSelection({ ids, total, pruneOnChange = true, defaultValue, value, onValueChange }: UseSelectionOptions): UseSelectionResult {
  const [inner, setInner] = React.useState<SelectionState>(defaultValue ?? emptySelection)
  const state = value ?? inner
  const stateRef = React.useRef(state)
  const idsRef = React.useRef(ids)
  const onChangeRef = React.useRef(onValueChange)
  // The newest state, ids and callback, set as the render commits (before any layout effect or event
  // can run), not during render.
  React.useInsertionEffect(() => {
    stateRef.current = state
    idsRef.current = ids
    onChangeRef.current = onValueChange
  })

  const set = React.useCallback(
    (next: SelectionState) => {
      if (next === stateRef.current) return
      stateRef.current = next
      if (value === undefined) setInner(next)
      onChangeRef.current?.(next)
    },
    [value],
  )
  const update = React.useCallback((change: (state: SelectionState, ids: readonly string[]) => SelectionState) => set(change(stateRef.current, idsRef.current)), [set])

  // A filter, a view or an archive changed the rows shown: ticked rows that left drop out.
  const key = ids.join("\u0000")
  const lastKey = React.useRef(key)
  React.useEffect(() => {
    if (lastKey.current === key) return
    lastKey.current = key
    if (pruneOnChange) update((current, shown) => keepOnly(current, shown))
  }, [key, pruneOnChange, update])

  const page = pageState(state, ids)
  const count = state.mode === "all" ? selectedCount(state, total ?? ids.length) : selectedCount(state)

  return {
    state,
    ids,
    total,
    count,
    page,
    canSelectAll: state.mode === "some" && page === "all" && total !== undefined && total > ids.length,
    isSelected: (id) => isSelected(state, id),
    toggle: (id) => update((current) => toggle(current, id)),
    setSelected: (id, on) => update((current) => setSelected(current, id, on)),
    range: (id) => update((current, shown) => selectRange(current, shown, id)),
    extend: (from, to) => update((current, shown) => extendRange(current, shown, from, to)),
    selectPage: () => update((current, shown) => selectPage(current, shown)),
    clearPage: () => update((current, shown) => clearPage(current, shown)),
    selectAll: () => update((current) => selectAll(current)),
    clear: () => update(() => clearSelection()),
    keepOnly: (result) => update((current) => keepOnly(current, result)),
    selectedIds: selectedIn(state, ids),
    action: toAction(state),
    set,
  }
}
