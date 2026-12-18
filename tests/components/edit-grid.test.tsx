import * as React from "react"
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { EditGrid, editGridColumns, type EditGridChange, type EditGridProps } from "@/components/ui/edit-grid"
import { Toaster, toast, undoStack } from "@/components/ui/toaster"

// Wave 5 slice 4 (W5-21, W5-22, D-112 proposed, Δ-235, Δ-236): the edit grid in the DOM. Kaleb, undo:
// "Apply now, 8s Annuler toast (Recommended)". The keys and the figures alone: grid-core.test.ts. The
// page in three browsers: tests/e2e/edit-grid.spec.ts.

type Line = { id: string; line: string; method: string | null; qty: number | null; unit: number | null; billable: boolean; invoice?: string }

const METHODS = [
  { value: "broderie", label: "Broderie" },
  { value: "dtf", label: "DTF" },
  { value: "serigraphie", label: "Sérigraphie" },
]

const col = editGridColumns<Line>()
const COLUMNS = col.columns([
  col.accessor("line", { meta: { label: "Ligne", kind: "text", required: true, width: 200 } }),
  col.accessor("method", { meta: { label: "Méthode", kind: "choice", options: METHODS, groupable: true, width: 140 } }),
  col.accessor("qty", { meta: { label: "Qté", kind: "number", width: 96, minWidth: 80, validate: (value) => (typeof value === "number" && value < 0 ? "Pas de quantité négative" : null) } }),
  col.accessor("unit", { meta: { label: "Coût unitaire", kind: "money", width: 128 } }),
  col.accessor((line) => (line.qty ?? 0) * (line.unit ?? 0), { id: "total", meta: { label: "Total", kind: "computed", format: "money", sum: true, width: 128 } }),
  col.accessor("billable", { meta: { label: "Facturable", kind: "toggle", width: 112 } }),
])

const LINES: Line[] = [
  { id: "a", line: "Broderie poitrine", method: "broderie", qty: 24, unit: 4.5, billable: true },
  { id: "b", line: "Impression dos", method: "dtf", qty: 24, unit: 6.25, billable: true },
  { id: "c", line: "Mise en place", method: "broderie", qty: 1, unit: 35, billable: false, invoice: "F-1042" },
]

type Commit = (change: EditGridChange<Line>) => void | Promise<unknown>

/** The page keeps the lines, as a product does; onCommit is the spy and may refuse. */
function Kept({ onCommit = () => undefined, initial = LINES, ...props }: Partial<EditGridProps<Line>> & { onCommit?: Commit; initial?: Line[] }) {
  const [lines, setLines] = React.useState(initial)
  return (
    <>
      <button type="button">Avant</button>
      <EditGrid<Line>
        id="test-costs"
        aria-label="Coûts"
        data={lines}
        columns={COLUMNS}
        getRowId={(line) => line.id}
        locked={(line) => (line.invoice ? `Facturée sur ${line.invoice}` : null)}
        onDuplicateRow={(line) => {
          const copy = { ...line, id: `${line.id}-copie`, invoice: undefined }
          setLines((all) => [...all, copy])
          return copy.id
        }}
        onDeleteRow={(line) => setLines((all) => all.filter((item) => item.id !== line.id))}
        onAddRow={() => {
          const id = `n${lines.length}`
          setLines((all) => [...all, { id, line: "", method: null, qty: null, unit: null, billable: true }])
          return id
        }}
        {...props}
        onCommit={async (change) => {
          await onCommit(change)
          setLines((all) => all.map((line) => (line.id === change.rowId ? { ...line, [change.columnId]: change.value } : line)))
        }}
      />
      <button type="button">Après</button>
    </>
  )
}

const desk = () =>
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("min-width: 768px"), media: query, addEventListener() {}, removeEventListener() {} }))

/** The cell at the grid's row and column: row 0 is the header, the last the footer. */
const cell = (row: number, column: number) => document.querySelector<HTMLElement>(`[data-grid-row="${row}"][data-grid-col="${column}"]`)!
const target = (row: number, column: number) => cell(row, column).querySelector<HTMLElement>("[data-grid-target]") ?? cell(row, column)

async function noViolations(container: HTMLElement) {
  const result = await axe.run(container, { rules: { region: { enabled: false } } })
  expect(result.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target).join(", ")}`)).toEqual([])
}

beforeEach(() => {
  document.documentElement.lang = "fr-CA"
  undoStack.clear()
  window.localStorage.clear()
  desk()
  Element.prototype.scrollIntoView ??= () => undefined
})

afterEach(() => {
  act(() => {
    toast.dismiss()
  })
  undoStack.clear()
  vi.unstubAllGlobals()
})

describe("EditGrid's structure", () => {
  it("is a grid named by its label, with its row and column counts", () => {
    render(<Kept />)
    const grid = screen.getByRole("grid", { name: "Coûts" })
    // The header, three lines and the footer; six columns and the actions.
    expect(grid).toHaveAttribute("aria-rowcount", "5")
    expect(grid).toHaveAttribute("aria-colcount", "7")
    expect(within(grid).getAllByRole("columnheader").map((header) => header.textContent)).toEqual(["Ligne", "Méthode", "Qté", "Coût unitaire", "Total", "Facturable", "Actions"])
  })

  it("makes the first column the rows' headers and the rest gridcells", () => {
    render(<Kept />)
    const headers = screen.getAllByRole("rowheader")
    expect(headers.map((header) => header.tagName)).toEqual(["TH", "TH", "TH", "TH"])
    expect(headers[0]).toHaveAttribute("scope", "row")
    expect(headers.map((header) => header.querySelector("[data-grid-value]")?.textContent ?? header.textContent)).toEqual(["Broderie poitrine", "Impression dos", "Mise en place", "Total"])
    expect(cell(1, 2)).toHaveAttribute("role", "gridcell")
  })

  it("marks a computed cell and a locked row read only, with the lock's reason", () => {
    render(<Kept />)
    expect(cell(1, 4)).toHaveAttribute("aria-readonly", "true")
    expect(cell(1, 3)).not.toHaveAttribute("aria-readonly")
    for (let column = 0; column < 6; column += 1) expect(cell(3, column)).toHaveAttribute("aria-readonly", "true")
    expect(cell(3, 0)).toHaveAccessibleDescription("Facturée sur F-1042")
    expect(within(cell(3, 0)).getByRole("button", { name: "Facturée sur F-1042" })).toHaveAttribute("tabindex", "-1")
  })

  it("sums the summed column in a footer, exact to the cent", () => {
    render(<Kept />)
    // 24 x 4,50 + 24 x 6,25 + 1 x 35 = 293,00 $
    const footer = document.querySelector("tfoot")!
    expect(within(footer).getByRole("rowheader")).toHaveTextContent("Total")
    expect(footer.querySelector('[data-sum="total"]')!.textContent!.replace(/\s/g, " ")).toBe("293,00 $")
  })

  it("keeps the header and the first column sticky and the rows at --row-height", () => {
    render(<Kept />)
    expect(cell(0, 1).className).toContain("sticky")
    expect(cell(1, 0).className).toContain("sticky")
    expect(cell(1, 1).className).toContain("h-[var(--row-height")
    expect(cell(1, 1).className).not.toContain("sticky")
    // The sticky corner outranks Table's header rule, so it paints over the headers scrolled under it.
    expect(cell(0, 0).className).toContain("z-[calc(var(--z-sticky,10)+1)]!")
    expect(cell(0, 1).className).not.toContain("z-[calc(var(--z-sticky,10)+1)]")
  })

  it("has no axe violation", async () => {
    const { container } = render(<Kept />)
    await noViolations(container)
  })
})

describe("one Tab stop", () => {
  it("enters at the first editable cell, then at the last active one", async () => {
    const user = userEvent.setup()
    render(<Kept />)
    const stops = screen.getByRole("grid").querySelectorAll('[tabindex="0"]')
    expect(stops).toHaveLength(1)
    // The scroll region is no stop of its own (Firefox puts a scroll container in the Tab order).
    const region = screen.getByRole("grid").closest('[data-slot="table-container"]')!
    expect(region).toHaveAttribute("tabindex", "-1")
    expect(region).not.toHaveAttribute("role")
    await user.click(screen.getByRole("button", { name: "Avant" }))
    await user.tab()
    expect(cell(1, 0)).toHaveFocus()
    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowDown}")
    expect(cell(2, 2)).toHaveFocus()
    await user.tab()
    expect(screen.getByRole("button", { name: "Ajouter une ligne" })).toHaveFocus()
    await user.tab({ shift: true })
    expect(cell(2, 2)).toHaveFocus()
    expect(screen.getByRole("grid").querySelectorAll('[tabindex="0"]')).toHaveLength(1)
  })

  it("moves with the arrows, Home and End, Ctrl+Home and Ctrl+End, never wrapping", async () => {
    const user = userEvent.setup()
    render(<Kept />)
    act(() => cell(1, 0).focus())
    await user.keyboard("{ArrowLeft}")
    expect(cell(1, 0)).toHaveFocus()
    await user.keyboard("{End}")
    expect(target(1, 6)).toHaveFocus()
    await user.keyboard("{ArrowRight}")
    expect(target(1, 6)).toHaveFocus()
    await user.keyboard("{Home}")
    expect(cell(1, 0)).toHaveFocus()
    await user.keyboard("{Control>}{End}{/Control}")
    expect(cell(4, 6)).toHaveFocus()
    await user.keyboard("{Control>}{Home}{/Control}")
    expect(target(0, 0)).toHaveFocus()
    // The header's cell is its menu button.
    expect(target(0, 0)).toHaveAccessibleName("Options de la colonne Ligne")
    await user.keyboard("{ArrowDown}{PageDown}")
    expect(cell(4, 0)).toHaveFocus()
    await user.keyboard("{PageUp}")
    expect(target(0, 0)).toHaveFocus()
  })
})

describe("editing a cell", () => {
  it("edits with Enter, caret at the end; Enter commits and moves down", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} />)
    act(() => cell(1, 0).focus())
    await user.keyboard("{Enter}")
    const field = within(cell(1, 0)).getByRole("textbox")
    expect(field).toHaveFocus()
    expect((field as HTMLInputElement).selectionStart).toBe("Broderie poitrine".length)
    await user.keyboard(", gauche{Enter}")
    expect(onCommit).toHaveBeenCalledWith(expect.objectContaining({ rowId: "a", columnId: "line", value: "Broderie poitrine, gauche", previous: "Broderie poitrine" }))
    expect(cell(2, 0)).toHaveFocus()
    expect(cell(1, 0)).toHaveTextContent("Broderie poitrine, gauche")
  })

  it("edits with F2 too, and Shift+Enter commits and moves up", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} />)
    act(() => cell(2, 2).focus())
    await user.keyboard("{F2}")
    expect(within(cell(2, 2)).getByRole("textbox")).toHaveValue("24")
    await user.keyboard("{Backspace}{Backspace}30{Shift>}{Enter}{/Shift}")
    expect(onCommit).toHaveBeenCalledWith(expect.objectContaining({ rowId: "b", columnId: "qty", value: 30, previous: 24 }))
    expect(cell(1, 2)).toHaveFocus()
  })

  it("replaces the value with a typed key", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} />)
    act(() => cell(1, 3).focus())
    await user.keyboard("5,75{Enter}")
    expect(onCommit).toHaveBeenCalledWith(expect.objectContaining({ columnId: "unit", value: 5.75, previous: 4.5 }))
    expect(cell(1, 3).textContent!.replace(/\s/g, " ")).toBe("5,75 $")
    // The total and the footer follow.
    expect(cell(1, 4).textContent!.replace(/\s/g, " ")).toBe("138,00 $")
  })

  it("Tab commits and moves to the next editable cell, past a computed one and across rows", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} />)
    act(() => cell(1, 3).focus())
    await user.keyboard("{Enter}{Backspace}{Backspace}{Backspace}{Backspace}5{Tab}")
    expect(onCommit).toHaveBeenCalledWith(expect.objectContaining({ columnId: "unit", value: 5 }))
    // Total is computed: the toggle is next.
    expect(target(1, 5)).toHaveFocus()
    act(() => cell(1, 3).focus())
    await user.keyboard("{Enter}{Shift>}{Tab}{/Shift}")
    expect(cell(1, 2)).toHaveFocus()
    act(() => target(1, 5).focus())
    await user.keyboard("{ArrowLeft}{ArrowLeft}{Enter}{Tab}")
    expect(target(1, 5)).toHaveFocus()
  })

  it("Escape puts the value back and leaves the focus on the cell", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} />)
    act(() => cell(1, 0).focus())
    await user.keyboard("Tout autre chose{Escape}")
    expect(onCommit).not.toHaveBeenCalled()
    expect(cell(1, 0)).toHaveFocus()
    expect(cell(1, 0)).toHaveTextContent("Broderie poitrine")
  })

  it("a blur commits", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} />)
    act(() => cell(2, 0).focus())
    await user.keyboard("Impression dos, grand")
    await user.click(screen.getByRole("button", { name: "Après" }))
    expect(onCommit).toHaveBeenCalledWith(expect.objectContaining({ rowId: "b", value: "Impression dos, grand" }))
  })

  it("an unchanged value saves nothing", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} />)
    act(() => cell(1, 2).focus())
    await user.keyboard("{Enter}{Enter}")
    expect(onCommit).not.toHaveBeenCalled()
  })

  it("money: the field starts with every decimal the value has, at least two (Δ-258)", async () => {
    const user = userEvent.setup()
    // A figure computed before it was stored carries binary noise (0.1 + 0.2 is 0.30000000000000004):
    // the field writes it to 15 significant digits, so it opens as the figure the person meant.
    const units = [0.035, 12.5, 3, -0.035, 1234.5, 0.1 + 0.2, 12.5 * 1.15]
    render(<Kept initial={units.map((unit, index) => ({ ...LINES[0], id: `u${index}`, unit }))} />)
    const drafts: string[] = []
    for (let row = 1; row <= units.length; row += 1) {
      act(() => cell(row, 3).focus())
      await user.keyboard("{F2}")
      drafts.push((within(cell(row, 3)).getByRole("textbox") as HTMLInputElement).value)
      await user.keyboard("{Escape}")
    }
    expect(drafts).toEqual(["0,035", "12,50", "3,00", "-0,035", "1234,50", "0,30", "14,375"])
  })

  it("money: a figure JavaScript writes with an exponent starts written out in digits (Δ-258)", async () => {
    const user = userEvent.setup()
    const units = [0.0000001, 1e21]
    render(<Kept initial={units.map((unit, index) => ({ ...LINES[0], id: `u${index}`, unit }))} />)
    const drafts: string[] = []
    for (let row = 1; row <= units.length; row += 1) {
      act(() => cell(row, 3).focus())
      await user.keyboard("{F2}")
      drafts.push((within(cell(row, 3)).getByRole("textbox") as HTMLInputElement).value)
      await user.keyboard("{Escape}")
    }
    expect(drafts).toEqual(["0,0000001", "1000000000000000000000,00"])
  })

  it("money: an unchanged 0,035 saves nothing (Δ-258)", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} initial={[{ ...LINES[0], unit: 0.035 }]} />)
    act(() => cell(1, 3).focus())
    await user.keyboard("{Enter}{Enter}")
    expect(onCommit).not.toHaveBeenCalled()
  })

  // v5.1.0 (edit-grid-money-decimals, Δ-266): a unit cost at three decimals is shown, typed, saved and
  // summed at three; at two, a typed 0,035 would save 0,04.
  it("a money column with decimals: 3 shows 0,035 $, edits from 0,035, commits 0,035 and sums to three decimals (Δ-266)", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    const columns = col.columns([
      col.accessor("line", { meta: { label: "Ligne", kind: "text", required: true, width: 200 } }),
      col.accessor("unit", { meta: { label: "Coût unitaire", kind: "money", decimals: 3, sum: true, width: 128 } }),
    ])
    render(
      <Kept
        onCommit={onCommit}
        columns={columns}
        initial={[
          { ...LINES[0], id: "a", unit: 0.035 },
          { ...LINES[1], id: "b", unit: 0.002 },
        ]}
      />,
    )
    const text = (element: Element) => element.textContent!.replace(/\s/g, " ")
    expect(text(cell(1, 1))).toBe("0,035 $")
    expect(text(document.querySelector('tfoot [data-sum="unit"]')!)).toBe("0,037 $")
    // It edits from the exact figure; an untouched field saves nothing.
    act(() => cell(1, 1).focus())
    await user.keyboard("{F2}")
    expect(within(cell(1, 1)).getByRole("textbox")).toHaveValue("0,035")
    await user.keyboard("{Enter}")
    expect(onCommit).not.toHaveBeenCalled()
    // A typed figure keeps its third decimal; a fourth rounds as a person does, and one that rounds
    // to the stored figure saves nothing.
    act(() => cell(2, 1).focus())
    await user.keyboard("0,0015{Enter}")
    expect(onCommit).not.toHaveBeenCalled()
    act(() => cell(2, 1).focus())
    await user.keyboard("0,0045{Enter}")
    await waitFor(() => expect(onCommit).toHaveBeenCalledWith(expect.objectContaining({ rowId: "b", columnId: "unit", value: 0.005 })))
    onCommit.mockClear()
    act(() => cell(2, 1).focus())
    await user.keyboard("0,001{Enter}")
    await waitFor(() => expect(onCommit).toHaveBeenCalledWith(expect.objectContaining({ rowId: "b", columnId: "unit", value: 0.001 })))
    await waitFor(() => expect(text(document.querySelector('tfoot [data-sum="unit"]')!)).toBe("0,036 $"))
  })

  it("a money column without decimals still rounds a typed figure to the cent (Δ-266)", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} />)
    act(() => cell(1, 3).focus())
    await user.keyboard("1,005{Enter}")
    await waitFor(() => expect(onCommit).toHaveBeenCalledWith(expect.objectContaining({ rowId: "a", columnId: "unit", value: 1.01 })))
  })

  it("a second click on the active cell edits it, as a double click does", async () => {
    const user = userEvent.setup()
    render(<Kept />)
    await user.click(cell(2, 0))
    expect(cell(2, 0)).toHaveFocus()
    expect(within(cell(2, 0)).queryByRole("textbox")).toBeNull()
    await user.click(cell(2, 0))
    expect(within(cell(2, 0)).getByRole("textbox")).toHaveFocus()
    await user.keyboard("{Escape}")
    await user.dblClick(cell(2, 2))
    expect(within(cell(2, 2)).getByRole("textbox")).toHaveFocus()
  })

  it("says why a locked or computed cell will not change, and changes nothing", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} />)
    act(() => cell(3, 3).focus())
    await user.keyboard("9{Enter}{Delete}")
    expect(within(cell(3, 3)).queryByRole("textbox")).toBeNull()
    expect(screen.getAllByRole("status").some((region) => /Lecture seule\s: Facturée sur F-1042/.test(region.textContent ?? ""))).toBe(true)
    // The same words show under the cell, in the quiet tone: nothing was refused, so no aria-invalid
    // (fix list item 8).
    const notice = cell(3, 3).querySelector('[data-slot="edit-grid-notice"]')
    expect(notice).toHaveTextContent(/Lecture seule\s: Facturée sur F-1042/)
    expect(notice).toHaveAttribute("aria-hidden", "true")
    expect(notice?.className).toContain("text-[var(--muted-foreground)]")
    expect(cell(3, 3)).not.toHaveAttribute("aria-invalid")
    // The next move takes it away.
    await user.keyboard("{ArrowUp}")
    expect(document.querySelector('[data-slot="edit-grid-notice"]')).toBeNull()
    act(() => cell(1, 4).focus())
    await user.keyboard("{Enter}")
    expect(screen.getAllByRole("status").some((region) => region.textContent?.startsWith("Calculé"))).toBe(true)
    expect(onCommit).not.toHaveBeenCalled()
  })
})

describe("what a read-only or an empty required cell shows (the skeptic's pass)", () => {
  it("a press on the lock shows its reason under the cell, as a tooltip cannot on touch", async () => {
    const user = userEvent.setup()
    render(<Kept />)
    await user.click(within(cell(3, 0)).getByRole("button", { name: "Facturée sur F-1042" }))
    expect(cell(3, 0).querySelector('[data-slot="edit-grid-notice"]')).toHaveTextContent(/Lecture seule\s: Facturée sur F-1042/)
  })

  it("a calculated cell says so under itself when a key would change it", async () => {
    const user = userEvent.setup()
    render(<Kept />)
    act(() => cell(1, 4).focus())
    await user.keyboard("5")
    expect(cell(1, 4).querySelector('[data-slot="edit-grid-notice"]')).toHaveTextContent("Calculé")
    await user.keyboard("{ArrowLeft}")
    expect(document.querySelector('[data-slot="edit-grid-notice"]')).toBeNull()
  })

  it("a line added, then Escape, is drawn invalid: Obligatoire while it is the active cell", async () => {
    const user = userEvent.setup()
    render(<Kept />)
    await user.click(screen.getByRole("button", { name: "Ajouter une ligne" }))
    await waitFor(() => expect(within(cell(4, 0)).getByRole("textbox")).toHaveFocus())
    await user.keyboard("{Escape}")
    await waitFor(() => expect(within(cell(4, 0)).queryByRole("textbox")).toBeNull())
    expect(cell(4, 0)).toHaveAttribute("aria-invalid", "true")
    expect(cell(4, 0)).toHaveAccessibleDescription("Obligatoire")
    expect(cell(4, 0).querySelector('[data-slot="edit-grid-message"]')).toHaveTextContent("Obligatoire")
    // Moved off, it stays marked; its words show again when the cursor comes back.
    await user.keyboard("{ArrowUp}")
    expect(cell(4, 0)).toHaveAttribute("aria-invalid", "true")
    expect(cell(4, 0).querySelector('[data-slot="edit-grid-message"]')).toBeNull()
    // A line with its name is not marked.
    expect(cell(1, 0)).not.toHaveAttribute("aria-invalid")
  })
})

describe("pending, invalid and refused", () => {
  it("shows the new value at once with a Spinner and aria-busy while the save runs", async () => {
    const user = userEvent.setup()
    let settle!: () => void
    render(<Kept onCommit={() => new Promise<void>((resolve) => (settle = resolve))} />)
    act(() => cell(1, 2).focus())
    await user.keyboard("30{Enter}")
    expect(cell(1, 2)).toHaveAttribute("aria-busy", "true")
    expect(cell(1, 2)).toHaveTextContent("30")
    expect(cell(1, 2).querySelector('[data-slot="spinner"]')).not.toBeNull()
    // The person moves on while it saves.
    expect(cell(2, 2)).toHaveFocus()
    await act(async () => settle())
    await waitFor(() => expect(cell(1, 2)).not.toHaveAttribute("aria-busy"))
    expect(cell(1, 2)).toHaveTextContent("30")
  })

  // Kaleb, question 69 (w5-q-totals, D-112): "Count it at once", as a spreadsheet does.
  it("counts the saving figure in the line's Total and the footer at once", async () => {
    const user = userEvent.setup()
    let settle!: () => void
    render(<Kept onCommit={() => new Promise<void>((resolve) => (settle = resolve))} />)
    const footer = () => document.querySelector('tfoot [data-sum="total"]')!.textContent!.replace(/\s/g, " ")
    expect(footer()).toBe("293,00 $")
    act(() => cell(1, 2).focus())
    await user.keyboard("30{Enter}")
    // Still saving: 30 x 4,50 = 135,00 $, and the footer 293,00 + 27,00.
    expect(cell(1, 2)).toHaveAttribute("aria-busy", "true")
    expect(cell(1, 4).textContent!.replace(/\s/g, " ")).toBe("135,00 $")
    expect(footer()).toBe("320,00 $")
    // The Total is no field of its own: it is not marked as saving.
    expect(cell(1, 4)).not.toHaveAttribute("aria-busy")
    await act(async () => settle())
    await waitFor(() => expect(cell(1, 2)).not.toHaveAttribute("aria-busy"))
    expect(cell(1, 4).textContent!.replace(/\s/g, " ")).toBe("135,00 $")
    expect(footer()).toBe("320,00 $")
  })

  it("puts the line's Total and the footer back with the figure when the save is refused", async () => {
    const user = userEvent.setup()
    let refuse!: () => void
    render(
      <>
        <Toaster />
        <Kept onCommit={() => new Promise<void>((_, reject) => (refuse = () => reject(new Error("La ligne est facturée."))))} />
      </>,
    )
    const footer = () => document.querySelector('tfoot [data-sum="total"]')!.textContent!.replace(/\s/g, " ")
    act(() => cell(2, 3).focus())
    await user.keyboard("9{Enter}")
    // 24 x 9,00 = 216,00 $ while it saves; the footer 293,00 - 150,00 + 216,00.
    expect(cell(2, 4).textContent!.replace(/\s/g, " ")).toBe("216,00 $")
    expect(footer()).toBe("359,00 $")
    await act(async () => refuse())
    expect(await screen.findByText("Coût unitaire : non enregistré")).toBeInTheDocument()
    await waitFor(() => expect(cell(2, 3).textContent!.replace(/\s/g, " ")).toBe("6,25 $"))
    expect(cell(2, 4).textContent!.replace(/\s/g, " ")).toBe("150,00 $")
    expect(footer()).toBe("293,00 $")
    // The refusal says what it said before, once: nothing about the totals.
    expect(screen.getAllByText("Coût unitaire : non enregistré")).toHaveLength(1)
  })

  it("counts it in a group heading's sum too", async () => {
    let settle!: () => void
    const user = userEvent.setup()
    render(<Kept defaultGrouping="method" onCommit={() => new Promise<void>((resolve) => (settle = resolve))} />)
    // Broderie first: its lines are 24 x 4,50 and 1 x 35 (143,00 $); the first is row 1.
    const heading = () => document.querySelector('[data-row="group"]')!.textContent!.replace(/\s/g, " ")
    expect(heading()).toContain("143,00 $")
    act(() => cell(1, 2).focus())
    await user.keyboard("30{Enter}")
    expect(cell(1, 2)).toHaveAttribute("aria-busy", "true")
    expect(heading()).toContain("170,00 $")
    await act(async () => settle())
  })

  it("keeps a bad figure in its field, marked, with the message under the cell", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} />)
    act(() => cell(1, 3).focus())
    await user.keyboard("douze{Enter}")
    const field = within(cell(1, 3)).getByRole("textbox")
    expect(field).toHaveFocus()
    expect(field).toHaveAttribute("aria-invalid", "true")
    expect(field).toHaveAccessibleDescription("Nombre invalide")
    expect(onCommit).not.toHaveBeenCalled()
    await user.keyboard("{Escape}")
    expect(cell(1, 3)).not.toHaveAttribute("aria-invalid")
  })

  it("refuses an empty required cell and the column's own check", async () => {
    const user = userEvent.setup()
    render(<Kept />)
    act(() => cell(1, 0).focus())
    await user.keyboard("{Enter}{Control>}a{/Control}{Backspace}{Enter}")
    expect(within(cell(1, 0)).getByRole("textbox")).toHaveAccessibleDescription("Obligatoire")
    await user.keyboard("{Escape}")
    act(() => cell(1, 2).focus())
    await user.keyboard("-3{Enter}")
    expect(within(cell(1, 2)).getByRole("textbox")).toHaveAccessibleDescription("Pas de quantité négative")
  })

  it("a refusal puts the value back, says why in an error toast, and the focus stays", async () => {
    const user = userEvent.setup()
    render(
      <>
        <Toaster />
        <Kept onCommit={() => Promise.reject(new Error("La ligne est facturée."))} />
      </>,
    )
    act(() => cell(2, 3).focus())
    await user.keyboard("9{Escape}")
    await user.keyboard("9{Enter}{ArrowUp}")
    expect(await screen.findByText("Coût unitaire : non enregistré")).toBeInTheDocument()
    expect(screen.getByText("La ligne est facturée.")).toBeInTheDocument()
    await waitFor(() => expect(cell(2, 3).textContent!.replace(/\s/g, " ")).toBe("6,25 $"))
    expect(cell(2, 3)).toHaveFocus()
    expect(undoStack.size).toBe(0)
  })
})

describe("undo and redo", () => {
  it("offers Annuler after each change; Ctrl+Z walks them back one at a time, Ctrl+Shift+Z redoes", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(
      <>
        <Toaster />
        <Kept onCommit={onCommit} />
      </>,
    )
    act(() => cell(1, 2).focus())
    await user.keyboard("30{Enter}")
    expect(await screen.findByText("Qté : 30")).toBeInTheDocument()
    await user.keyboard("{ArrowUp}{ArrowRight}5{Enter}")
    // One toast for the grid: the new edit replaced it; both edits are on the stack.
    expect(await screen.findByText("Coût unitaire : 5,00 $")).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText("Qté : 30")).toBeNull())
    expect(undoStack.size).toBe(2)
    expect(document.querySelectorAll('[data-slot="toast"]')).toHaveLength(1)

    await user.keyboard("{Control>}z{/Control}")
    await waitFor(() => expect(onCommit).toHaveBeenLastCalledWith(expect.objectContaining({ columnId: "unit", value: 4.5, previous: 5 })))
    await user.keyboard("{Control>}z{/Control}")
    await waitFor(() => expect(onCommit).toHaveBeenLastCalledWith(expect.objectContaining({ columnId: "qty", value: 24, previous: 30 })))
    expect(undoStack.size).toBe(0)

    await user.keyboard("{Control>}{Shift>}z{/Shift}{/Control}")
    await waitFor(() => expect(onCommit).toHaveBeenLastCalledWith(expect.objectContaining({ columnId: "qty", value: 30, previous: 24 })))
    expect(await screen.findByText(/Rétabli\s: Qté : 30/)).toBeInTheDocument()
    await user.keyboard("{Control>}y{/Control}")
    await waitFor(() => expect(onCommit).toHaveBeenLastCalledWith(expect.objectContaining({ columnId: "unit", value: 5, previous: 4.5 })))
    await waitFor(() => expect(cell(1, 3).textContent!.replace(/\s/g, " ")).toBe("5,00 $"))
  })

  it("a new edit after an undo empties the redo", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(
      <>
        <Toaster />
        <Kept onCommit={onCommit} />
      </>,
    )
    act(() => cell(1, 2).focus())
    await user.keyboard("30{Enter}")
    await screen.findByText("Qté : 30")
    await user.keyboard("{Control>}z{/Control}")
    await waitFor(() => expect(undoStack.canRedo).toBe(true))
    await user.keyboard("40{Enter}")
    await waitFor(() => expect(undoStack.canRedo).toBe(false))
  })

  it("leaves Ctrl+Z inside a field to the field", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(
      <>
        <Toaster />
        <Kept onCommit={onCommit} />
      </>,
    )
    act(() => cell(1, 2).focus())
    await user.keyboard("30{Enter}")
    await screen.findByText("Qté : 30")
    act(() => cell(1, 0).focus())
    await user.keyboard("{Enter}{Control>}z{/Control}")
    expect(undoStack.size).toBe(1)
    expect(onCommit).toHaveBeenCalledTimes(1)
  })
})

describe("choice, toggle, clear, copy and paste", () => {
  it("a choice opens its select; a pick commits at once", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} />)
    act(() => cell(1, 1).focus())
    await user.keyboard("{Enter}")
    const select = within(cell(1, 1)).getByRole("combobox")
    expect(select).toHaveFocus()
    await user.selectOptions(select, "dtf")
    expect(onCommit).toHaveBeenCalledWith(expect.objectContaining({ columnId: "method", value: "dtf", previous: "broderie" }))
    expect(cell(1, 1)).toHaveTextContent("DTF")
    expect(cell(1, 1)).toHaveFocus()
  })

  it("a toggle toggles with Space and F2", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} />)
    act(() => target(1, 5).focus())
    expect(target(1, 5)).toHaveAccessibleName("Facturable, Broderie poitrine")
    await user.keyboard(" ")
    expect(onCommit).toHaveBeenLastCalledWith(expect.objectContaining({ columnId: "billable", value: false, previous: true }))
    await user.keyboard("{F2}")
    expect(onCommit).toHaveBeenLastCalledWith(expect.objectContaining({ columnId: "billable", value: true, previous: false }))
    expect(onCommit).toHaveBeenCalledTimes(2)
  })

  it("Delete clears with undo; a required cell refuses with its message", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(
      <>
        <Toaster />
        <Kept onCommit={onCommit} />
      </>,
    )
    act(() => cell(1, 3).focus())
    await user.keyboard("{Delete}")
    expect(onCommit).toHaveBeenLastCalledWith(expect.objectContaining({ columnId: "unit", value: null, previous: 4.5 }))
    expect(await screen.findByText("Coût unitaire : effacé")).toBeInTheDocument()
    act(() => cell(1, 0).focus())
    await user.keyboard("{Backspace}")
    expect(cell(1, 0)).toHaveAttribute("aria-invalid", "true")
    expect(cell(1, 0)).toHaveAccessibleDescription("Obligatoire")
    expect(onCommit).toHaveBeenCalledTimes(1)
    await user.keyboard("{ArrowDown}")
    expect(cell(1, 0)).not.toHaveAttribute("aria-invalid")
  })

  it("copies a cell and pastes it into another, read through the column's kind", async () => {
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} />)
    const data = new Map<string, string>()
    const clipboardData = { setData: (type: string, value: string) => data.set(type, value), getData: (type: string) => data.get(type) ?? "" }
    act(() => cell(2, 3).focus())
    const copy = new Event("copy", { bubbles: true, cancelable: true }) as ClipboardEvent
    Object.defineProperty(copy, "clipboardData", { value: clipboardData })
    act(() => {
      document.dispatchEvent(copy)
    })
    expect(copy.defaultPrevented).toBe(true)
    expect(data.get("text/plain")!.replace(/\s/g, " ")).toBe("6,25 $")
    act(() => cell(1, 3).focus())
    const paste = new Event("paste", { bubbles: true, cancelable: true }) as ClipboardEvent
    Object.defineProperty(paste, "clipboardData", { value: clipboardData })
    act(() => {
      document.dispatchEvent(paste)
    })
    await waitFor(() => expect(onCommit).toHaveBeenCalledWith(expect.objectContaining({ rowId: "a", columnId: "unit", value: 6.25, previous: 4.5 })))
    // A choice takes a pasted label; a locked row takes nothing.
    data.set("text/plain", "sérigraphie")
    act(() => cell(2, 1).focus())
    const choice = new Event("paste", { bubbles: true, cancelable: true }) as ClipboardEvent
    Object.defineProperty(choice, "clipboardData", { value: clipboardData })
    act(() => {
      document.dispatchEvent(choice)
    })
    await waitFor(() => expect(onCommit).toHaveBeenLastCalledWith(expect.objectContaining({ rowId: "b", columnId: "method", value: "serigraphie" })))
    act(() => cell(3, 1).focus())
    const locked = new Event("paste", { bubbles: true, cancelable: true }) as ClipboardEvent
    Object.defineProperty(locked, "clipboardData", { value: clipboardData })
    act(() => {
      document.dispatchEvent(locked)
    })
    expect(onCommit).toHaveBeenCalledTimes(2)
  })
})

describe("the header's menu and the widths", () => {
  it("sorts, groups and hides from the header's menu", async () => {
    const user = userEvent.setup()
    const onColumnVisibilityChange = vi.fn()
    render(<Kept onColumnVisibilityChange={onColumnVisibilityChange} />)
    act(() => target(0, 3).focus())
    await user.keyboard("{Enter}")
    await user.click(await screen.findByRole("menuitem", { name: "Trier décroissant" }))
    expect(cell(0, 3)).toHaveAttribute("aria-sort", "descending")
    expect(screen.getAllByRole("rowheader").slice(0, 3).map((header) => header.querySelector("[data-grid-value]")?.textContent)).toEqual(["Mise en place", "Impression dos", "Broderie poitrine"])

    await user.click(target(0, 1))
    await user.click(await screen.findByRole("menuitem", { name: "Grouper par cette colonne" }))
    expect(screen.getByText(/Broderie · 2 lignes · Total/)).toBeInTheDocument()
    expect(screen.getByRole("grid")).toHaveAttribute("aria-rowcount", "7")

    await user.click(target(0, 2))
    await user.click(await screen.findByRole("menuitem", { name: "Masquer la colonne" }))
    expect(onColumnVisibilityChange).toHaveBeenLastCalledWith(expect.objectContaining({ qty: false }))
    expect(screen.queryByRole("columnheader", { name: /Qté/ })).toBeNull()
  })

  it("never offers to hide the first column", async () => {
    const user = userEvent.setup()
    render(<Kept />)
    await user.click(target(0, 0))
    expect(await screen.findByRole("menuitem", { name: "Trier croissant" })).toBeInTheDocument()
    expect(screen.queryByRole("menuitem", { name: "Masquer la colonne" })).toBeNull()
  })

  it("Alt+Right and Alt+Left change a column's width by 16px, said and kept, never under its minWidth", async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Kept />)
    const width = () => (document.querySelectorAll("colgroup col")[2] as HTMLElement).style.width
    expect(width()).toBe("96px")
    act(() => target(0, 2).focus())
    await user.keyboard("{Alt>}{ArrowRight}{/Alt}")
    expect(width()).toBe("112px")
    expect(screen.getAllByRole("status").some((region) => region.textContent?.startsWith("Qté : 112 px"))).toBe(true)
    expect(JSON.parse(window.localStorage.getItem("ud-grid-widths:test-costs")!)).toEqual({ qty: 112 })
    await user.keyboard("{Alt>}{ArrowLeft}{ArrowLeft}{ArrowLeft}{/Alt}")
    expect(width()).toBe("80px")
    unmount()
    render(<Kept />)
    expect(width()).toBe("80px")
  })
})

describe("the row's menu", () => {
  it("Shift+F10 opens it; Supprimer la ligne confirms first", async () => {
    const user = userEvent.setup()
    render(<Kept />)
    act(() => cell(2, 2).focus())
    await user.keyboard("{Shift>}{F10}{/Shift}")
    const remove = await screen.findByRole("menuitem", { name: "Supprimer la ligne" })
    await user.click(remove)
    const dialog = await screen.findByRole("alertdialog")
    expect(within(dialog).getByText("Supprimer la ligne « Impression dos »")).toBeInTheDocument()
    await user.click(within(dialog).getByRole("button", { name: "Supprimer la ligne" }))
    await waitFor(() => expect(screen.queryByText("Impression dos")).toBeNull())
    expect(screen.getAllByRole("rowheader")).toHaveLength(3)
  })

  it("Dupliquer adds a copy and moves the cursor to it", async () => {
    const user = userEvent.setup()
    render(<Kept />)
    await user.click(screen.getByRole("button", { name: "Actions pour Broderie poitrine" }))
    await user.click(await screen.findByRole("menuitem", { name: "Dupliquer" }))
    await waitFor(() => expect(screen.getAllByText("Broderie poitrine")).toHaveLength(2))
    await waitFor(() => expect(cell(4, 0)).toHaveFocus())
  })

  it("Ajouter une ligne adds one and edits its first cell", async () => {
    const user = userEvent.setup()
    render(<Kept />)
    await user.click(screen.getByRole("button", { name: "Ajouter une ligne" }))
    await waitFor(() => expect(within(cell(4, 0)).getByRole("textbox")).toHaveFocus())
  })
})

describe("in English", () => {
  it("speaks English with lang en", async () => {
    render(<Kept lang="en" />)
    expect(screen.getByRole("button", { name: "Add a line" })).toBeInTheDocument()
    // The labels are the page's own; the grid's words are English.
    expect(target(0, 3)).toHaveAccessibleName("Coût unitaire column options")
    expect(cell(1, 3)).toHaveTextContent("$4.50")
  })

  it("money: the field starts with 0.035 in English (Δ-258)", async () => {
    const user = userEvent.setup()
    render(<Kept lang="en" initial={[{ ...LINES[0], unit: 0.035 }]} />)
    act(() => cell(1, 3).focus())
    await user.keyboard("{F2}")
    expect((within(cell(1, 3)).getByRole("textbox") as HTMLInputElement).value).toBe("0.035")
  })
})

describe("under 768px", () => {
  const phone = () => vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))

  it("is a list: the row header as the title, the summed column as meta, the totals under it", () => {
    phone()
    render(<Kept />)
    expect(screen.queryByRole("grid")).toBeNull()
    const list = screen.getByRole("list", { name: "Coûts" })
    const items = within(list).getAllByRole("listitem")
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveTextContent("Broderie poitrine")
    expect(items[0].textContent!.replace(/\s/g, " ")).toContain("108,00 $")
    const totals = screen.getByRole("region", { name: "Totaux" })
    expect(totals.textContent!.replace(/\s/g, " ")).toContain("293,00 $")
  })

  it("opens a line in a full Drawer of its properties, with the same commit and undo", async () => {
    phone()
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(
      <>
        <Toaster />
        <Kept onCommit={onCommit} />
      </>,
    )
    await user.click(screen.getByRole("button", { name: "Impression dos" }))
    const drawer = await screen.findByRole("dialog")
    expect(within(drawer).getByRole("heading", { name: "Impression dos" })).toBeInTheDocument()
    expect(within(drawer).getByRole("combobox", { name: "Méthode" })).toHaveValue("dtf")
    expect(within(drawer).getByRole("switch", { name: "Facturable" })).toBeInTheDocument()
    await user.click(within(drawer).getByRole("button", { name: /Qté/ }))
    const field = within(drawer).getByRole("textbox")
    await user.clear(field)
    await user.type(field, "30{Enter}")
    await waitFor(() => expect(onCommit).toHaveBeenCalledWith(expect.objectContaining({ rowId: "b", columnId: "qty", value: 30, previous: 24 })))
    expect(await screen.findByText("Qté : 30")).toBeInTheDocument()
    await user.selectOptions(within(drawer).getByRole("combobox", { name: "Méthode" }), "serigraphie")
    await waitFor(() => expect(onCommit).toHaveBeenLastCalledWith(expect.objectContaining({ columnId: "method", value: "serigraphie" })))
  })

  // Kaleb, question 69: "Count it at once", on the phone as on the desk.
  it("counts a saving figure in the line's meta and the totals at once", async () => {
    phone()
    const user = userEvent.setup()
    let settle!: () => void
    render(<Kept onCommit={() => new Promise<void>((resolve) => (settle = resolve))} />)
    const list = screen.getByRole("list", { name: "Coûts" })
    // The open drawer hides the page from the accessibility tree, so the list and the totals are read
    // with hidden: true.
    const totals = () => screen.getByRole("region", { name: "Totaux", hidden: true }).textContent!.replace(/\s/g, " ")
    expect(totals()).toContain("293,00 $")
    await user.click(screen.getByRole("button", { name: "Impression dos" }))
    const drawer = await screen.findByRole("dialog")
    await user.click(within(drawer).getByRole("button", { name: /Qté/ }))
    const field = within(drawer).getByRole("textbox")
    await user.clear(field)
    await user.type(field, "30{Enter}")
    // 30 x 6,25 = 187,50 $ while it saves; the totals 293,00 - 150,00 + 187,50.
    await waitFor(() => expect(totals()).toContain("330,50 $"))
    expect(within(list).getAllByRole("listitem", { hidden: true })[1].textContent!.replace(/\s/g, " ")).toContain("187,50 $")
    await act(async () => settle())
  })

  it("shows a locked line's values read only, with the lock's reason", async () => {
    phone()
    const user = userEvent.setup()
    render(<Kept />)
    // The lock shows; its reason is in the title's description.
    const title = screen.getByRole("button", { name: "Mise en place" })
    expect(title).toHaveAccessibleDescription(/Facturée sur F-1042/)
    await user.click(title)
    const drawer = await screen.findByRole("dialog")
    expect(within(drawer).queryByRole("textbox")).toBeNull()
    expect(within(drawer).getAllByText("Facturée sur F-1042").length).toBeGreaterThan(0)
  })

  it("pages past 25 lines with the phone Pagination", async () => {
    phone()
    const many = Array.from({ length: 30 }, (_, index) => ({ id: `l${index}`, line: `Ligne ${index + 1}`, method: "dtf", qty: 1, unit: 1, billable: true }))
    render(<Kept initial={many} />)
    expect(within(screen.getByRole("list", { name: "Coûts" })).getAllByRole("listitem")).toHaveLength(25)
    expect(screen.getByRole("navigation", { name: "Pagination" }).querySelector(".ud-pagination-page")).toHaveTextContent("Page 1 sur 2")
  })
})

describe("a figure on the phone (the skeptic's pass)", () => {
  it("an invalid figure keeps the drawer's field open with its message; nothing saves; the field is 16px and decimal", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(
      <>
        <Toaster />
        <Kept onCommit={onCommit} />
      </>,
    )
    await user.click(screen.getByRole("button", { name: "Impression dos" }))
    const drawer = await screen.findByRole("dialog")
    await user.click(within(drawer).getByRole("button", { name: /Qté/ }))
    const field = within(drawer).getByRole("textbox")
    expect(field).toHaveAttribute("inputmode", "decimal")
    expect(field.className).toContain("max-md:[font-size:max(1rem,1em)]")
    await user.clear(field)
    await user.type(field, "-3{Enter}")
    // The field stays, marked, with the column's own words; the typing stays.
    expect(within(drawer).getByRole("textbox")).toHaveValue("-3")
    expect(within(drawer).getByRole("textbox")).toHaveAttribute("aria-invalid", "true")
    expect(within(drawer).getByText("Pas de quantité négative")).toBeInTheDocument()
    expect(onCommit).not.toHaveBeenCalled()
    expect(screen.queryByText("Qté : non enregistré")).toBeNull()
    // A figure it cannot read, the same.
    await user.clear(within(drawer).getByRole("textbox"))
    await user.type(within(drawer).getByRole("textbox"), "beaucoup{Enter}")
    expect(within(drawer).getByRole("textbox")).toHaveAttribute("aria-invalid", "true")
    expect(within(drawer).getByText("Nombre invalide")).toBeInTheDocument()
    // Corrected, it saves.
    await user.clear(within(drawer).getByRole("textbox"))
    await user.type(within(drawer).getByRole("textbox"), "30{Enter}")
    await waitFor(() => expect(onCommit).toHaveBeenCalledWith(expect.objectContaining({ rowId: "b", columnId: "qty", value: 30 })))
  })

  // Δ-258 on the phone: an untouched field in the drawer saves nothing. Since Δ-286 it starts from the
  // exact figure (EditableText's editValue), below.
  it("money: an untouched field in the drawer saves nothing (Δ-258)", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} initial={[{ ...LINES[1], unit: 0.035 }]} />)
    await user.click(screen.getByRole("button", { name: "Impression dos" }))
    const drawer = await screen.findByRole("dialog")
    await user.click(within(drawer).getByRole("button", { name: /Coût unitaire/ }))
    expect(within(drawer).getByRole("textbox")).toHaveFocus()
    await user.keyboard("{Enter}")
    expect(within(drawer).queryByRole("textbox")).toBeNull()
    await user.click(within(drawer).getByRole("button", { name: /Coût unitaire/ }))
    await user.tab()
    expect(within(drawer).queryByRole("textbox")).toBeNull()
    expect(onCommit).not.toHaveBeenCalled()
  })

  // Δ-286: the drawer's field starts with the exact figure, as the desk's does (Δ-258), while the
  // drawer still shows the rounded one; left as it started, it saves nothing.
  it("money: the drawer's field starts with the exact figure while the drawer shows the rounded one (Δ-286)", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept onCommit={onCommit} initial={[{ ...LINES[1], unit: 0.035, qty: 0.0000001 }]} />)
    await user.click(screen.getByRole("button", { name: "Impression dos" }))
    const drawer = await screen.findByRole("dialog")
    const unit = within(drawer).getByRole("button", { name: /Coût unitaire/ })
    expect(unit).toHaveTextContent("0,04 $")
    await user.click(unit)
    expect(within(drawer).getByRole("textbox")).toHaveValue("0,035")
    await user.keyboard("{Enter}")
    expect(within(drawer).getByRole("button", { name: /Coût unitaire/ })).toHaveTextContent("0,04 $")
    await user.click(within(drawer).getByRole("button", { name: /Qté/ }))
    expect(within(drawer).getByRole("textbox")).toHaveValue("0,0000001")
    await user.keyboard("{Escape}")
    expect(onCommit).not.toHaveBeenCalled()
  })

  it("gives a text field no inputmode", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    const user = userEvent.setup()
    render(<Kept />)
    await user.click(screen.getByRole("button", { name: "Impression dos" }))
    const drawer = await screen.findByRole("dialog")
    await user.click(within(drawer).getByRole("button", { name: /Ligne/ }))
    expect(within(drawer).getByRole("textbox")).not.toHaveAttribute("inputmode")
  })
})

describe("the refusal on the phone", () => {
  it("says it once, through EditableText", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    const user = userEvent.setup()
    render(
      <>
        <Toaster />
        <Kept onCommit={() => Promise.reject(new Error("Refusé."))} />
      </>,
    )
    await user.click(screen.getByRole("button", { name: "Impression dos" }))
    const drawer = await screen.findByRole("dialog")
    await user.click(within(drawer).getByRole("button", { name: /Coût unitaire/ }))
    await user.type(within(drawer).getByRole("textbox"), "{Control>}a{/Control}9{Enter}")
    expect(await screen.findByText("Coût unitaire : non enregistré")).toBeInTheDocument()
    expect(screen.getAllByText("Coût unitaire : non enregistré")).toHaveLength(1)
    fireEvent.keyDown(window, { key: "z", ctrlKey: true })
    expect(undoStack.size).toBe(0)
  })
})
