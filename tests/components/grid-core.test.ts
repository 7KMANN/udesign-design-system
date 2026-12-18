import { describe, expect, it } from "vitest"

import {
  EDIT_GRID_WORDS,
  WIDTH_STEP,
  cellKey,
  clampWidth,
  figureDraft,
  formatMoney,
  formatNumber,
  isPrintableKey,
  move,
  nextEditable,
  nextMode,
  parseNumber,
  parseToggle,
  pendingKey,
  pendingOf,
  readWidths,
  roundTo,
  rowAsCounted,
  sum,
  widthsKey,
  type GridCellKind,
  type GridKeyEvent,
} from "@/components/ui/grid-core"

// Wave 5 slice 4 (W5-20, Δ-235, D-112 proposed): the edit grid's model with no React. EditGrid
// (edit-grid.tsx) runs it; tests/components/edit-grid.test.tsx and tests/e2e/edit-grid.spec.ts hold
// the same keys in the component and the browser.

const bounds = { rows: 6, cols: 4 }
const nbsp = " "
const narrow = " "

describe("move", () => {
  it("moves one cell with the arrows and stops at the edges", () => {
    expect(move({ row: 2, col: 1 }, "ArrowUp", bounds)).toEqual({ row: 1, col: 1 })
    expect(move({ row: 2, col: 1 }, "ArrowDown", bounds)).toEqual({ row: 3, col: 1 })
    expect(move({ row: 2, col: 1 }, "ArrowLeft", bounds)).toEqual({ row: 2, col: 0 })
    expect(move({ row: 2, col: 1 }, "ArrowRight", bounds)).toEqual({ row: 2, col: 2 })
    expect(move({ row: 0, col: 0 }, "ArrowUp", bounds)).toEqual({ row: 0, col: 0 })
    expect(move({ row: 0, col: 0 }, "ArrowLeft", bounds)).toEqual({ row: 0, col: 0 })
    expect(move({ row: 5, col: 3 }, "ArrowDown", bounds)).toEqual({ row: 5, col: 3 })
    expect(move({ row: 5, col: 3 }, "ArrowRight", bounds)).toEqual({ row: 5, col: 3 })
  })

  it("never wraps from a row's end to the next row", () => {
    expect(move({ row: 2, col: 3 }, "ArrowRight", bounds)).toEqual({ row: 2, col: 3 })
    expect(move({ row: 2, col: 0 }, "ArrowLeft", bounds)).toEqual({ row: 2, col: 0 })
  })

  it("goes to the row's ends with Home and End, the grid's with Ctrl+Home and Ctrl+End", () => {
    expect(move({ row: 3, col: 2 }, "Home", bounds)).toEqual({ row: 3, col: 0 })
    expect(move({ row: 3, col: 2 }, "End", bounds)).toEqual({ row: 3, col: 3 })
    expect(move({ row: 3, col: 2 }, "GridStart", bounds)).toEqual({ row: 0, col: 0 })
    expect(move({ row: 3, col: 2 }, "GridEnd", bounds)).toEqual({ row: 5, col: 3 })
  })

  it("moves a page of rows with Page Up and Page Down, stopping at the first and last", () => {
    const tall = { rows: 40, cols: 3 }
    expect(move({ row: 5, col: 1 }, "PageDown", tall, 10)).toEqual({ row: 15, col: 1 })
    expect(move({ row: 35, col: 1 }, "PageDown", tall, 10)).toEqual({ row: 39, col: 1 })
    expect(move({ row: 15, col: 1 }, "PageUp", tall, 10)).toEqual({ row: 5, col: 1 })
    expect(move({ row: 4, col: 1 }, "PageUp", tall, 10)).toEqual({ row: 0, col: 1 })
    // A page is at least a row.
    expect(move({ row: 4, col: 1 }, "PageDown", tall, 0)).toEqual({ row: 5, col: 1 })
  })

  it("brings a cursor outside the grid back inside first", () => {
    expect(move({ row: 99, col: 99 }, "ArrowUp", bounds)).toEqual({ row: 4, col: 3 })
  })
})

describe("nextEditable", () => {
  const editable = (row: number, col: number) => row > 0 && row < 5 && col !== 2

  it("goes to the next editable cell in reading order, wrapping rows", () => {
    expect(nextEditable({ row: 1, col: 1 }, 1, bounds, editable)).toEqual({ row: 1, col: 3 })
    expect(nextEditable({ row: 1, col: 3 }, 1, bounds, editable)).toEqual({ row: 2, col: 0 })
    expect(nextEditable({ row: 2, col: 0 }, -1, bounds, editable)).toEqual({ row: 1, col: 3 })
  })

  it("finds none past the last or before the first", () => {
    expect(nextEditable({ row: 4, col: 3 }, 1, bounds, editable)).toBeNull()
    expect(nextEditable({ row: 1, col: 0 }, -1, bounds, editable)).toBeNull()
  })
})

describe("the modes", () => {
  it("edits, saves, and comes back to navigating", () => {
    expect(nextMode("navigating", "edit")).toBe("editing")
    expect(nextMode("editing", "save")).toBe("pending")
    expect(nextMode("pending", "saved")).toBe("navigating")
  })

  it("stays in edit while invalid, and leaves on cancel or an unchanged value", () => {
    expect(nextMode("editing", "invalid")).toBe("editing")
    expect(nextMode("editing", "cancel")).toBe("navigating")
    expect(nextMode("editing", "unchanged")).toBe("navigating")
  })

  it("restores a refused save before navigating again", () => {
    expect(nextMode("pending", "refuse")).toBe("refused")
    expect(nextMode("refused", "saved")).toBe("refused")
    expect(nextMode("refused", "restored")).toBe("navigating")
  })

  it("saves a toggle, a paste or a clear straight from navigating", () => {
    expect(nextMode("navigating", "save")).toBe("pending")
  })

  it("ignores an event a mode does not take", () => {
    expect(nextMode("navigating", "saved")).toBe("navigating")
    expect(nextMode("pending", "edit")).toBe("pending")
  })
})

describe("cellKey, navigating (plan 3.6, first table)", () => {
  const k = (key: string, init: Partial<GridKeyEvent> = {}, kind: GridCellKind = "text", place: "header" | "body" | "footer" = "body", readOnly = false) =>
    cellKey({ key, ...init }, kind, "navigating", { place, readOnly })

  it("moves with the arrows, Home, End, Ctrl+Home, Ctrl+End, Page Up and Page Down", () => {
    for (const key of ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"]) {
      expect(k(key), key).toEqual({ type: "move", key })
    }
    expect(k("Home", { ctrlKey: true })).toEqual({ type: "move", key: "GridStart" })
    expect(k("End", { ctrlKey: true })).toEqual({ type: "move", key: "GridEnd" })
    expect(k("Home", { metaKey: true })).toEqual({ type: "move", key: "GridStart" })
  })

  it("moves in the header and the footer too", () => {
    expect(k("ArrowDown", {}, "text", "header")).toEqual({ type: "move", key: "ArrowDown" })
    expect(k("ArrowUp", {}, "money", "footer")).toEqual({ type: "move", key: "ArrowUp" })
  })

  it("edits with Enter or F2, a typed key replacing the value", () => {
    expect(k("Enter")).toEqual({ type: "edit" })
    expect(k("F2")).toEqual({ type: "edit" })
    expect(k("7", {}, "money")).toEqual({ type: "edit", replace: "7" })
    expect(k("é")).toEqual({ type: "edit", replace: "é" })
    expect(k("-", {}, "number")).toEqual({ type: "edit", replace: "-" })
  })

  it("opens a choice's list on a typed key, without picking", () => {
    expect(k("b", {}, "choice")).toEqual({ type: "edit" })
  })

  it("toggles a toggle with Space, Enter or F2", () => {
    expect(k(" ", {}, "toggle")).toEqual({ type: "toggle" })
    expect(k("Enter", {}, "toggle")).toEqual({ type: "toggle" })
    expect(k("F2", {}, "toggle")).toEqual({ type: "toggle" })
    expect(k("a", {}, "toggle")).toBeNull()
  })

  it("keeps Space from scrolling the page off a toggle", () => {
    expect(k(" ")).toEqual({ type: "ignore" })
  })

  it("clears with Delete or Backspace", () => {
    expect(k("Delete")).toEqual({ type: "clear" })
    expect(k("Backspace", {}, "money")).toEqual({ type: "clear" })
  })

  it("copies and pastes one cell with Ctrl or Cmd+C and +V", () => {
    expect(k("c", { ctrlKey: true })).toEqual({ type: "copy" })
    expect(k("v", { metaKey: true })).toEqual({ type: "paste" })
    expect(k("C", { ctrlKey: true })).toEqual({ type: "copy" })
  })

  it("leaves Ctrl or Cmd+Z, Shift+Z and Ctrl+Y to the document's undo and redo", () => {
    expect(k("z", { ctrlKey: true })).toBeNull()
    expect(k("z", { metaKey: true, shiftKey: true })).toBeNull()
    expect(k("y", { ctrlKey: true })).toBeNull()
  })

  it("opens a header's menu with Enter or F2", () => {
    expect(k("Enter", {}, "text", "header")).toEqual({ type: "menu" })
    expect(k("F2", {}, "money", "header")).toEqual({ type: "menu" })
    expect(k("a", {}, "text", "header")).toBeNull()
  })

  it("narrows and widens a header by 16px with Alt+Left and Alt+Right", () => {
    expect(WIDTH_STEP).toBe(16)
    expect(k("ArrowLeft", { altKey: true }, "text", "header")).toEqual({ type: "resize", delta: -16 })
    expect(k("ArrowRight", { altKey: true }, "text", "header")).toEqual({ type: "resize", delta: 16 })
    // Alt+arrows in the body are the browser's (history on some systems): not taken.
    expect(k("ArrowLeft", { altKey: true })).toBeNull()
  })

  it("opens the row's menu with Shift+F10 or the menu key, in the body only", () => {
    expect(k("F10", { shiftKey: true })).toEqual({ type: "rowMenu" })
    expect(k("ContextMenu")).toEqual({ type: "rowMenu" })
    expect(k("ContextMenu", {}, "text", "header")).toEqual({ type: "ignore" })
  })

  it("lets Tab leave the grid", () => {
    expect(k("Tab")).toEqual({ type: "leave" })
    expect(k("Tab", { shiftKey: true })).toEqual({ type: "leave" })
  })

  it("says why a read-only, computed or footer cell will not change", () => {
    expect(k("Enter", {}, "text", "body", true)).toEqual({ type: "readOnly" })
    expect(k("5", {}, "computed")).toEqual({ type: "readOnly" })
    expect(k("Delete", {}, "money", "footer")).toEqual({ type: "readOnly" })
    expect(k(" ", {}, "toggle", "body", true)).toEqual({ type: "readOnly" })
    // A read-only cell still moves.
    expect(k("ArrowDown", {}, "computed")).toEqual({ type: "move", key: "ArrowDown" })
  })

  it("leaves a key an input method composes to the method", () => {
    expect(cellKey({ key: "a", isComposing: true }, "text", "navigating")).toBeNull()
  })

  it("navigates while a save is pending or was refused", () => {
    expect(cellKey({ key: "ArrowDown" }, "money", "pending")).toEqual({ type: "move", key: "ArrowDown" })
    expect(cellKey({ key: "ArrowRight" }, "money", "refused")).toEqual({ type: "move", key: "ArrowRight" })
  })

  it("leaves Shift with an arrow alone: there is one cursor, no range", () => {
    expect(k("ArrowDown", { shiftKey: true })).toBeNull()
  })
})

describe("cellKey, editing (plan 3.6, second table)", () => {
  const k = (key: string, init: Partial<GridKeyEvent> = {}, kind: GridCellKind = "text") => cellKey({ key, ...init }, kind, "editing")

  it("commits with Enter and moves down, with Shift+Enter and moves up", () => {
    expect(k("Enter")).toEqual({ type: "commit", then: "down" })
    expect(k("Enter", { shiftKey: true })).toEqual({ type: "commit", then: "up" })
  })

  it("commits with Tab and moves to the next editable cell, Shift+Tab to the previous", () => {
    expect(k("Tab")).toEqual({ type: "commit", then: "next" })
    expect(k("Tab", { shiftKey: true })).toEqual({ type: "commit", then: "previous" })
  })

  it("puts the value back with Escape", () => {
    expect(k("Escape")).toEqual({ type: "cancel" })
    expect(k("Escape", {}, "choice")).toEqual({ type: "cancel" })
  })

  it("leaves the arrows, Home, End and every other key to the field", () => {
    for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "a", " ", "Delete", "Backspace", "F2"]) {
      expect(k(key), key).toBeNull()
    }
    expect(k("z", { ctrlKey: true })).toBeNull()
    expect(k("c", { ctrlKey: true })).toBeNull()
  })

  it("leaves Alt+Enter and Ctrl+Enter alone", () => {
    expect(k("Enter", { altKey: true })).toBeNull()
    expect(k("Enter", { ctrlKey: true })).toBeNull()
  })
})

describe("isPrintableKey", () => {
  it("is one character, never with Ctrl, Alt or Meta, never Space", () => {
    expect(isPrintableKey({ key: "a" })).toBe(true)
    expect(isPrintableKey({ key: "É", shiftKey: true })).toBe(true)
    expect(isPrintableKey({ key: "a", ctrlKey: true })).toBe(false)
    expect(isPrintableKey({ key: "a", altKey: true })).toBe(false)
    expect(isPrintableKey({ key: " " })).toBe(false)
    expect(isPrintableKey({ key: "Enter" })).toBe(false)
    expect(isPrintableKey({ key: "😀" })).toBe(true)
  })
})

describe("parseNumber", () => {
  it("reads French figures: a space between thousands, a comma for decimals", () => {
    expect(parseNumber("1 234,50", "fr")).toBe(1234.5)
    expect(parseNumber(`1${nbsp}234,50`, "fr")).toBe(1234.5)
    expect(parseNumber(`1${narrow}234,50`, "fr")).toBe(1234.5)
    expect(parseNumber("12,5", "fr")).toBe(12.5)
    expect(parseNumber("1234.50", "fr")).toBe(1234.5)
    expect(parseNumber("12,50 $", "fr")).toBe(12.5)
    expect(parseNumber("-3,25", "fr")).toBe(-3.25)
    expect(parseNumber("−3,25", "fr")).toBe(-3.25)
  })

  it("reads English figures: a comma between thousands, a point for decimals", () => {
    expect(parseNumber("1,234.50", "en")).toBe(1234.5)
    expect(parseNumber("1234.50", "en")).toBe(1234.5)
    expect(parseNumber("$12.50", "en")).toBe(12.5)
    expect(parseNumber("1,234", "en")).toBe(1234)
    expect(parseNumber("12,5", "en")).toBe(12.5)
  })

  it("reads both marks by which comes last", () => {
    expect(parseNumber("1.234,50", "fr")).toBe(1234.5)
    expect(parseNumber("1,234.50", "fr")).toBe(1234.5)
  })

  it("reads a whole number and a bare decimal", () => {
    expect(parseNumber("7")).toBe(7)
    expect(parseNumber(".5", "en")).toBe(0.5)
    expect(parseNumber("0")).toBe(0)
  })

  it("refuses what is not a figure, and an empty text", () => {
    for (const text of ["", "  ", "abc", "12a", "1,2,3", "1.2.3", "1,234,56.7,8", "--1", "1-2", "$"]) {
      expect(parseNumber(text, "fr"), JSON.stringify(text)).toBeNull()
    }
    expect(parseNumber("1.2.3", "en")).toBeNull()
  })
})

describe("formatMoney and formatNumber", () => {
  it("writes money as the interface does: 12,50 $ in French, $12.50 in English", () => {
    expect(formatMoney(12.5, "fr").replace(/[  ]/g, " ")).toBe("12,50 $")
    expect(formatMoney(12.5, "en")).toBe("$12.50")
    expect(formatMoney(1234.5, "fr").replace(/[  ]/g, " ")).toBe("1 234,50 $")
    expect(formatMoney(1234.5, "en")).toBe("$1,234.50")
  })

  it("writes a figure with up to two decimals", () => {
    expect(formatNumber(1234.5, "fr").replace(/[  ]/g, " ")).toBe("1 234,5")
    expect(formatNumber(1234.567, "en")).toBe("1,234.57")
    expect(formatNumber(24, "fr")).toBe("24")
  })

  it("reads back what it writes", () => {
    for (const value of [0, 12.5, 1234.5, -3.25, 98765.43]) {
      expect(parseNumber(formatMoney(value, "fr"), "fr")).toBe(value)
      expect(parseNumber(formatMoney(value, "en"), "en")).toBe(value)
    }
  })
})

describe("sum", () => {
  it("adds in cents, so 0.1 and 0.2 make 0.3", () => {
    expect(sum([0.1, 0.2])).toBe(0.3)
    expect(sum([19.99, 0.01, 5.5])).toBe(25.5)
    expect(sum(Array.from({ length: 10 }, () => 0.1))).toBe(1)
  })

  it("counts an empty value or a non-figure as 0", () => {
    expect(sum([12.5, null, undefined, Number.NaN, 7.5])).toBe(20)
    expect(sum([])).toBe(0)
  })
})

// v5.1.0 (edit-grid-money-decimals, Δ-266): a unit cost of 0,035 $ keeps its third decimal, shown,
// typed, rounded and summed at the column's decimals. figureDraft is the field's start, shared with
// CommittedInput; roundTo rounds as a person does (1,005 to 1,01), which Math.round on 100.49999 does not.
describe("money with three decimals (Δ-266)", () => {
  it("formats, drafts, rounds and sums at the column's decimals", () => {
    expect(formatMoney(0.035, "fr", "CAD", 3)).toBe("0,035\u00a0$")
    expect(formatMoney(0.035, "en", "CAD", 3)).toBe("$0.035")
    expect(formatMoney(12.5, "fr")).toBe("12,50\u00a0$")
    expect(figureDraft(0.035, "fr", 2)).toBe("0,035")
    expect(figureDraft(3, "fr", 2)).toBe("3,00")
    expect(figureDraft(1234.5, "en", 2)).toBe("1234.50")
    expect(roundTo(1.005, 2)).toBe(1.01)
    expect(roundTo(0.0355, 3)).toBe(0.036)
    expect(sum([0.001, 0.002], 3)).toBe(0.003)
    expect(sum([0.1, 0.2])).toBe(0.3)
  })

  it("drafts a figure with no decimals asked as it is, and reads back what it drafts (Δ-266)", () => {
    expect(figureDraft(3, "fr")).toBe("3")
    expect(figureDraft(2.5, "fr")).toBe("2,5")
    expect(figureDraft(-0.035, "en", 2)).toBe("-0.035")
    expect(figureDraft(0.1 + 0.2, "fr", 2)).toBe("0,30")
    expect(figureDraft(1e21, "en", 2)).toBe("1000000000000000000000.00")
    expect(figureDraft(0.0000001, "fr")).toBe("0,0000001")
    for (const value of [0, 0.035, 12.5, -3.25, 1234.567]) {
      expect(parseNumber(figureDraft(value, "fr", 2), "fr")).toBe(value)
      expect(parseNumber(figureDraft(value, "en", 3), "en")).toBe(value)
    }
  })

  it("rounds half away from zero, as a person does, and leaves a figure already at its decimals alone (Δ-266)", () => {
    expect(roundTo(-1.005, 2)).toBe(-1.01)
    expect(roundTo(0.285 * 3, 2)).toBe(0.86)
    expect(roundTo(12.5, 2)).toBe(12.5)
    expect(roundTo(0.035, 2)).toBe(0.04)
    expect(roundTo(0.035, 3)).toBe(0.035)
    expect(roundTo(0, 3)).toBe(0)
    expect(roundTo(1e21, 2)).toBe(1e21)
    expect(roundTo(0.0000001, 2)).toBe(0)
  })

  it("writes money at three decimals as either language does, and keeps the currency's own by default (Δ-266)", () => {
    expect(formatMoney(1234.5, "fr", "CAD", 3).replace(/[\u00a0\u202f]/g, " ")).toBe("1 234,500 $")
    expect(formatMoney(1234.5, "en", "CAD", 3)).toBe("$1,234.500")
    expect(formatMoney(0.035, "fr", "CAD", 2).replace(/[\u00a0\u202f]/g, " ")).toBe("0,04 $")
    expect(parseNumber(formatMoney(0.035, "fr", "CAD", 3), "fr")).toBe(0.035)
  })
})

// Kaleb, question 69 (w5-q-totals, D-112): "Count it at once". While a changed figure saves, the
// line's Total and the footer count it, and go back to the saved figures if the save is refused.
describe("the totals while a figure saves", () => {
  type Line = { id: string; qty: number | null; unit: number | null; price?: { unit: number } }
  const lines: Line[] = [
    { id: "tees", qty: 24, unit: 6.4 },
    { id: "caps", qty: 18, unit: 7.95 },
  ]
  const fields: Record<string, string> = { qty: "qty", unit: "unit" }
  const fieldOf = (columnId: string) => fields[columnId]
  const total = (line: Line) => Math.round((line.qty ?? 0) * (line.unit ?? 0) * 100) / 100
  /** The footer as the grid sums it: each line's Total from the row as it counts. */
  const footer = (pending: Record<string, unknown>) => sum(lines.map((line) => total(rowAsCounted(line, pendingOf(pending, line.id), fieldOf))))

  it("keeps each saving value under its row and its column", () => {
    const pending = { [pendingKey("tees", "qty")]: 30, [pendingKey("tees-2", "qty")]: 5, [pendingKey("caps", "unit")]: 8 }
    expect(pendingOf(pending, "tees")).toEqual({ qty: 30 })
    expect(pendingOf(pending, "tees-2")).toEqual({ qty: 5 })
    expect(pendingOf(pending, "caps")).toEqual({ unit: 8 })
    expect(pendingOf(pending, "aprons")).toEqual({})
  })

  it("counts a saving figure in the line's Total and the footer at once", () => {
    // Qty 24 to 30 on the tees: 153,60 $ becomes 192,00 $, and the footer 296,70 $ becomes 335,10 $.
    expect(footer({})).toBe(296.7)
    const pending = { [pendingKey("tees", "qty")]: 30 }
    expect(total(rowAsCounted(lines[0], pendingOf(pending, "tees"), fieldOf))).toBe(192)
    expect(footer(pending)).toBe(335.1)
    // The saved row is not touched: the page still holds what it saved.
    expect(lines[0].qty).toBe(24)
  })

  it("goes back to the saved figures once a refused save drops its value", () => {
    const pending: Record<string, unknown> = { [pendingKey("tees", "qty")]: 30 }
    expect(footer(pending)).toBe(335.1)
    delete pending[pendingKey("tees", "qty")]
    expect(total(rowAsCounted(lines[0], pendingOf(pending, "tees"), fieldOf))).toBe(153.6)
    expect(footer(pending)).toBe(296.7)
  })

  it("counts two figures of one line saving at once, and an emptied one as empty", () => {
    const both = rowAsCounted(lines[1], { qty: 20, unit: 8 }, fieldOf)
    expect(total(both)).toBe(160)
    expect(total(rowAsCounted(lines[1], { qty: null }, fieldOf))).toBe(0)
  })

  it("returns the saved row itself when nothing saves, and a copy otherwise", () => {
    expect(rowAsCounted(lines[0], {}, fieldOf)).toBe(lines[0])
    const counted = rowAsCounted(lines[0], { qty: 30 }, fieldOf)
    expect(counted).not.toBe(lines[0])
    expect(counted).toEqual({ id: "tees", qty: 30, unit: 6.4 })
  })

  it("reaches inside an object by a dotted field, as an accessor key does, and copies it", () => {
    const line: Line = { id: "aprons", qty: 12, unit: null, price: { unit: 11.5 } }
    const counted = rowAsCounted(line, { price_unit: 12 }, (id) => (id === "price_unit" ? "price.unit" : undefined))
    expect(counted.price).toEqual({ unit: 12 })
    expect(line.price).toEqual({ unit: 11.5 })
  })

  it("leaves out a column whose field it does not know (an accessor function): that one waits for the save", () => {
    expect(rowAsCounted(lines[0], { computedQty: 30 }, () => undefined)).toBe(lines[0])
  })

  it("keeps the row's prototype, so a computed cell that calls a method still reads", () => {
    class Kept {
      qty: number
      unit: number
      constructor(qty: number, unit: number) {
        this.qty = qty
        this.unit = unit
      }
      total() {
        return this.qty * this.unit
      }
    }
    const counted = rowAsCounted(new Kept(24, 2), { qty: 30 }, fieldOf)
    expect(counted).toBeInstanceOf(Kept)
    expect(counted.total()).toBe(60)
  })
})

describe("widths", () => {
  it("clamps a width between its least and its most, in whole pixels", () => {
    expect(clampWidth(40, 64, 640)).toBe(64)
    expect(clampWidth(900, 64, 640)).toBe(640)
    expect(clampWidth(150.6, 64, 640)).toBe(151)
    // A minimum over the maximum wins: the column never goes under its minWidth.
    expect(clampWidth(100, 200, 120)).toBe(200)
  })

  it("keeps each grid's widths under its own key", () => {
    expect(widthsKey("job-2431-costs")).toBe("ud-grid-widths:job-2431-costs")
  })

  it("reads back only whole positive pixels from what was kept", () => {
    expect(readWidths(JSON.stringify({ qty: 96, unit: 128.4 }))).toEqual({ qty: 96, unit: 128 })
    expect(readWidths(JSON.stringify({ qty: -5, unit: "wide", total: null }))).toEqual({})
    expect(readWidths("not json")).toEqual({})
    expect(readWidths(null)).toEqual({})
    expect(readWidths("[1,2]")).toEqual({})
  })
})

describe("parseToggle", () => {
  it("reads yes and no in both languages", () => {
    for (const text of ["oui", "Yes", "1", "true", "vrai", "x"]) expect(parseToggle(text), text).toBe(true)
    for (const text of ["non", "No", "0", "false", "faux", ""]) expect(parseToggle(text), text).toBe(false)
    expect(parseToggle("peut-être")).toBeNull()
  })
})

describe("the words", () => {
  it("say the header menu, the row menu and the add button in French and English", () => {
    expect(EDIT_GRID_WORDS.fr).toMatchObject({
      addRow: "Ajouter une ligne",
      sortAscending: "Trier croissant",
      sortDescending: "Trier décroissant",
      clearSort: "Retirer le tri",
      groupBy: "Grouper par cette colonne",
      hide: "Masquer la colonne",
      duplicate: "Dupliquer",
      deleteRow: "Supprimer la ligne",
    })
    expect(EDIT_GRID_WORDS.en).toMatchObject({ addRow: "Add a line", sortAscending: "Sort ascending", hide: "Hide column", duplicate: "Duplicate", deleteRow: "Delete line" })
    expect(EDIT_GRID_WORDS.fr.changed("Coût unitaire", "12,50 $")).toBe("Coût unitaire : 12,50 $")
    expect(EDIT_GRID_WORDS.en.changed("Unit cost", "$12.50")).toBe("Unit cost: $12.50")
    expect(EDIT_GRID_WORDS.fr.width("Qté", 112)).toBe("Qté : 112 px")
  })
})
