import { describe, expect, it } from "vitest"

import {
  clearPage,
  clearSelection,
  emptySelection,
  extendRange,
  fromAction,
  isSelected,
  keepOnly,
  pageState,
  selectAll,
  selectedCount,
  selectedIn,
  selectPage,
  selectRange,
  type SelectionState,
  toAction,
  toggle,
} from "@/components/ui/selection-core"

// The selection model (W3-03, D-87 proposed): no React, so a static script or a server can run it.
// Plan 3.2: a plain tick toggles and sets the anchor; Shift ranges from the anchor to the anchor's
// state; "Select all" is every row of the query less the unticked ones; a filter drops the ticked
// rows that leave; paging keeps every tick.

const ORDER = ["a", "b", "c", "d", "e", "f"]
const ticked = (state: SelectionState, order = ORDER) => selectedIn(state, order)

describe("selection-core (D-87)", () => {
  it("toggles a row and sets the anchor on every plain tick, on or off", () => {
    let state = toggle(emptySelection, "b")
    expect(ticked(state)).toEqual(["b"])
    expect(state.anchor).toBe("b")
    state = toggle(state, "d")
    expect(ticked(state)).toEqual(["b", "d"])
    expect(state.anchor).toBe("d")
    state = toggle(state, "b")
    expect(ticked(state)).toEqual(["d"])
    expect(state.anchor).toBe("b")
  })

  it("ranges from the anchor to the row, downwards and upwards, keeping the anchor", () => {
    const down = selectRange(toggle(emptySelection, "b"), ORDER, "e")
    expect(ticked(down)).toEqual(["b", "c", "d", "e"])
    expect(down.anchor).toBe("b")
    const up = selectRange(toggle(emptySelection, "e"), ORDER, "b")
    expect(ticked(up)).toEqual(["b", "c", "d", "e"])
    expect(up.anchor).toBe("e")
  })

  it("gives the range the anchor's state: from an unticked anchor it unticks", () => {
    let state = selectPage(emptySelection, ORDER)
    state = toggle(state, "b")
    expect(isSelected(state, "b")).toBe(false)
    state = selectRange(state, ORDER, "d")
    expect(ticked(state)).toEqual(["a", "e", "f"])
  })

  it("ranges over the order shown: after a filter the hidden rows are left alone", () => {
    const filtered = ["a", "c", "e"]
    const state = selectRange(toggle(emptySelection, "a"), filtered, "e")
    expect(ticked(state)).toEqual(["a", "c", "e"])
    expect(isSelected(state, "b")).toBe(false)
    expect(isSelected(state, "d")).toBe(false)
  })

  it("is a plain tick when there is no anchor, or the anchor is no longer shown", () => {
    expect(ticked(selectRange(emptySelection, ORDER, "c"))).toEqual(["c"])
    const hidden = selectRange(toggle(emptySelection, "b"), ["c", "d", "e"], "e")
    expect(ticked(hidden)).toEqual(["b", "e"])
    expect(hidden.anchor).toBe("e")
  })

  it("extends with Shift+J or K: the first move ticks the start and the range follows the highlight", () => {
    let state = extendRange(emptySelection, ORDER, "b", "c")
    expect(ticked(state)).toEqual(["b", "c"])
    state = extendRange(state, ORDER, "c", "d")
    expect(ticked(state)).toEqual(["b", "c", "d"])
    expect(state.anchor).toBe("b")
  })

  it("selects all: every row of the query less the unticked, counted against the total", () => {
    let state = selectAll(selectPage(emptySelection, ORDER))
    expect(state.mode).toBe("all")
    expect(selectedCount(state, 312)).toBe(312)
    state = toggle(state, "c")
    expect(isSelected(state, "c")).toBe(false)
    expect(isSelected(state, "zzz")).toBe(true)
    expect(selectedCount(state, 312)).toBe(311)
    expect(toAction(state)).toEqual({ mode: "all", except: ["c"] })
    expect(fromAction(toAction(state))).toMatchObject({ mode: "all" })
  })

  it("counts the ticks and says the page's state for the header check", () => {
    const state = toggle(toggle(emptySelection, "a"), "b")
    expect(selectedCount(state)).toBe(2)
    expect(pageState(state, ORDER)).toBe("some")
    expect(pageState(selectPage(state, ORDER), ORDER)).toBe("all")
    expect(pageState(clearPage(selectPage(state, ORDER), ORDER), ORDER)).toBe("none")
    expect(pageState(state, [])).toBe("none")
  })

  it("keeps ticks across pages: ticking page 2 keeps page 1's", () => {
    const page1 = ["a", "b", "c"]
    const page2 = ["d", "e", "f"]
    let state = selectPage(emptySelection, page1)
    state = toggle(state, "e")
    expect(selectedCount(state)).toBe(4)
    expect(ticked(state, page2)).toEqual(["e"])
    state = clearPage(state, page2)
    expect(ticked(state)).toEqual(["a", "b", "c"])
  })

  it("drops the ticked rows that leave on a filter, and the anchor with them; an all clears", () => {
    const state = toggle(toggle(toggle(emptySelection, "a"), "c"), "e")
    const kept = keepOnly(state, ["a", "b", "c"])
    expect(ticked(kept)).toEqual(["a", "c"])
    expect(kept.anchor).toBeNull()
    expect(keepOnly(state, ORDER)).toBe(state)
    expect(keepOnly(selectAll(state), ["a"])).toBe(emptySelection)
  })

  it("clears, and gives a bulk action the ids it acts on", () => {
    const state = toggle(toggle(emptySelection, "b"), "a")
    expect(toAction(state)).toEqual({ mode: "some", ids: ["b", "a"] })
    expect(clearSelection()).toBe(emptySelection)
    expect(selectedCount(clearSelection())).toBe(0)
  })
})
