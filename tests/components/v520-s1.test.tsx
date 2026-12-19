import fs from "node:fs"
import path from "node:path"
import * as React from "react"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { BulkBar } from "@/components/ui/bulk-bar"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable, dataTableColumns, type DataTableMobileContext, type DataTableProps } from "@/components/ui/data-table"
import { EditGrid, editGridColumns } from "@/components/ui/edit-grid"
import { ListRow, ListRowMeta } from "@/components/ui/list-row"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useSelection } from "@/components/ui/use-selection"

// v5.2.0 slice s1, selection and tables (ECH-527; docs/research/2026-12-components/v5.2.0-review).
// The class and stylesheet rules here; what the browser paints is tests/e2e/v520-s1.spec.ts.

const root = path.resolve(__dirname, "../..")
const css = fs.readFileSync(path.join(root, "css/components.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim(), body: m[2] }))
/** A selector list's selectors: split at its own commas, not those inside :is() or :has(). */
const selectors = (list: string) => {
  const out: string[] = []
  let depth = 0
  let current = ""
  for (const char of list) {
    if (char === "(") depth += 1
    if (char === ")") depth -= 1
    if (char === "," && depth === 0) {
      out.push(current.trim())
      current = ""
    } else current += char
  }
  return [...out, current.trim()]
}
/** Every declaration of the rules whose selector list holds this selector exactly. */
const body = (selector: string) =>
  rules
    .filter((r) => selectors(r.selector).includes(selector))
    .map((r) => r.body)
    .join(";")

// P-01 and Q-05 (amends D-84): a ticked box is ink, not the accent. A tick is a state, repeated down a
// column or a list, and a repeated element never carries the accent (D-09).
describe("P-01: a ticked checkbox fills with ink", () => {
  it("draws the ticked and the mixed box in --foreground, the tick in --background, never the accent", () => {
    render(
      <>
        <Checkbox aria-label="Facturable" defaultChecked />
        <Checkbox aria-label="Tout sélectionner" checked="indeterminate" />
      </>,
    )
    for (const name of ["Facturable", "Tout sélectionner"]) {
      const box = screen.getByRole("checkbox", { name }).querySelector('[data-slot="checkbox-box"]')!
      expect(box.className).toContain("group-data-[checked]:bg-[var(--foreground)]")
      expect(box.className).toContain("group-data-[checked]:border-[var(--foreground)]")
      expect(box.className).toContain("group-data-[indeterminate]:bg-[var(--foreground)]")
      expect(box.className).toContain("text-[var(--background)]")
      expect(box.className).not.toMatch(/--primary/)
    }
  })

  it("steps its hover and its press on ink, not on the accent's steps", () => {
    render(<Checkbox aria-label="Facturable" defaultChecked />)
    const button = screen.getByRole("checkbox", { name: "Facturable" })
    expect(button.className).not.toMatch(/--primary/)
    expect(button.className).toContain("[--checkbox-ink-hover:color-mix(in_oklab,var(--foreground)_88%,var(--background))]")
    expect(button.className).toContain("[--checkbox-ink-pressed:color-mix(in_oklab,var(--foreground)_80%,var(--background))]")
    expect(button.className).toContain("hover:[&:enabled:not(:active)[data-checked]>span]:bg-[var(--checkbox-ink-hover)]")
    expect(button.className).toContain("[&[data-checked]:enabled:active>span]:bg-[var(--checkbox-ink-pressed)]")
  })

  it("the static ud-checkbox is ink too, its steps the same mixes", () => {
    const base = body(".ud-checkbox")
    expect(base).toMatch(/--checkbox-ink-hover:\s*color-mix\(in oklab, var\(--foreground\) 88%, var\(--background\)\)/)
    expect(base).toMatch(/--checkbox-ink-pressed:\s*color-mix\(in oklab, var\(--foreground\) 80%, var\(--background\)\)/)
    expect(base).toMatch(/(^|;|\s)color:\s*var\(--background\)/)
    const ticked = body(".ud-checkbox:checked")
    expect(ticked).toMatch(/--checkbox-fill:\s*var\(--foreground\)/)
    expect(ticked).toMatch(/--checkbox-edge:\s*var\(--foreground\)/)
    expect(ticked).toMatch(/--checkbox-hover:\s*var\(--checkbox-ink-hover\)/)
    expect(ticked).toMatch(/--checkbox-press:\s*var\(--checkbox-ink-pressed\)/)
    expect(body(".ud-checkbox:indeterminate")).toBe(ticked)
    for (const rule of rules.filter((r) => /\.ud-checkbox(?![-\w])/.test(r.selector))) expect(rule.body, rule.selector).not.toMatch(/--primary/)
  })
})

// A small production table for the DataTable findings.
type Job = { code: string; client: string; qty: number; status: "waiting" | "production" | "ready" }
const STATUS_ORDER = ["waiting", "production", "ready"] as const
const LABELS = { waiting: "En attente", production: "En production", ready: "Prêt" }
const JOBS: Job[] = Array.from({ length: 6 }, (_, index) => ({
  code: `UD-${2041 + index}`,
  client: ["Brasserie", "Atelier", "Club"][index % 3],
  qty: 10 + ((index * 17) % 90),
  status: STATUS_ORDER[(index * 2) % 3],
}))
const col = dataTableColumns<Job>()
const COLUMNS = col.columns([
  col.accessor("code", { header: "Travail", meta: { width: 112 } }),
  col.accessor("client", { header: "Client" }),
  col.accessor("qty", { header: "Qté", meta: { numeric: true, label: "Quantité" } }),
  col.accessor("status", { header: "Étape", enableSorting: false, meta: { groupOrder: STATUS_ORDER, groupLabel: (value) => LABELS[value as Job["status"]] } }),
])

function Jobs({ rows = JOBS, ...props }: { rows?: Job[] } & Partial<DataTableProps<Job>>) {
  const selection = useSelection({ ids: rows.map((row) => row.code) })
  return <DataTable data={rows} columns={COLUMNS} getRowId={(row) => row.code} rowLabel={(row) => row.code} scrollLabel="Travaux" rowTitle="code" selection={selection} {...props} />
}

// P-03 (extends Δ-215 from lists to tables): on a mouse from 768px no empty box shows at rest. A row's
// check shows on the row pointed at or holding the focus, and on every row once one is ticked; the
// header's on the table pointed at or holding it. The column keeps its width, so nothing moves.
const MOUSE_DESK = "[@media(hover:hover)_and_(pointer:fine)_and_(min-width:768px)]"
describe("P-03: the table's checks hide at rest", () => {
  it("wraps each check in a box that hides at rest on a mouse from 768px and fades in on fast", () => {
    const { container } = render(<Jobs />)
    const rowBoxes = container.querySelectorAll('tbody [data-slot="data-table-check"] > [data-slot="data-table-check-box"]')
    expect(rowBoxes).toHaveLength(JOBS.length)
    for (const box of rowBoxes) {
      expect(box.className).toContain(`${MOUSE_DESK}:[[data-slot=data-table]:not([data-selecting])_tbody_tr:not(:hover):not(:focus-within)_&]:opacity-0`)
      expect(box.className).toContain("transition-opacity")
      expect(box.className).toContain("duration-[var(--motion-duration-fast)]")
      expect(box.querySelector('[role="checkbox"]')).not.toBeNull()
    }
    const head = container.querySelector('thead [data-slot="data-table-check-box"]')!
    expect(head.className).toContain(`${MOUSE_DESK}:[[data-slot=data-table]:not([data-selecting])_table:not(:hover)_thead_tr:not(:focus-within)_&]:opacity-0`)
  })

  it("marks the table data-selecting while a row is ticked, so every check shows", async () => {
    const user = userEvent.setup()
    const { container } = render(<Jobs />)
    const root = container.querySelector('[data-slot="data-table"]')!
    expect(root).not.toHaveAttribute("data-selecting")
    await user.click(screen.getByRole("checkbox", { name: "Sélectionner UD-2042" }))
    expect(root).toHaveAttribute("data-selecting")
    await user.click(screen.getByRole("checkbox", { name: "Sélectionner UD-2042" }))
    expect(root).not.toHaveAttribute("data-selecting")
  })
})

// P-21: a loading table draws its number columns' bars at the figures' side, so nothing jumps when they
// come; a loading or empty table draws no select-all box, only the check column's hidden name.
describe("P-21: loading and empty tables", () => {
  it("puts a number column's skeleton bar at the end of its cell", () => {
    const { container } = render(<Jobs loading />)
    const row = container.querySelector('tbody tr[data-row="skeleton"]')!
    const cells = [...row.querySelectorAll("td")]
    // The check cell, then Travail, Client, Qté (a number) and Étape.
    const qty = cells[3]
    expect(qty.className).toContain("text-right")
    expect(qty.querySelector('[data-slot="skeleton"]')!.className).toContain("ml-auto")
    expect(cells[1].querySelector('[data-slot="skeleton"]')!.className).not.toContain("ml-auto")
  })

  it.each([
    ["loading", { loading: true }],
    ["empty", { rows: [] as Job[], empty: { cause: "no-results" as const, onClear: () => undefined } }],
  ])("draws no select-all box on a %s table, and keeps the column", (_, props) => {
    const { container } = render(<Jobs {...props} />)
    expect(screen.queryByRole("checkbox")).toBeNull()
    const head = container.querySelector("thead th")!
    expect(head.className).toContain("w-[calc(max(0px,calc(var(--cell-padding-x,1rem)_-_(var(--control-height)_-_1.25rem)_/_2))_+_var(--control-height))]")
    expect(head).toHaveTextContent("Sélection")
    expect(head.querySelector(".sr-only")).not.toBeNull()
  })

  it("draws the select-all box again once rows come", () => {
    const { rerender } = render(<Jobs loading />)
    expect(screen.queryByRole("checkbox", { name: "Sélectionner les lignes affichées" })).toBeNull()
    rerender(<Jobs />)
    expect(screen.getByRole("checkbox", { name: "Sélectionner les lignes affichées" })).toBeEnabled()
  })
})

// P-20: on a phone a grouped table keeps its groups. The rows sit under ListRowGroup headings, in the
// desk's group order, 25 rows a page (a heading takes no place in the count, and a group cut by a page
// starts the next page under its heading again); the heading folds the group as the desk's does; the
// phone row hears which column is the heading (mobile's second argument), so it leaves it out.
describe("P-20: the phone list keeps the table's groups", () => {
  const narrow = () => vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
  const many = (n: number): Job[] =>
    Array.from({ length: n }, (_, index) => ({ code: `UD-${3001 + index}`, client: "Club", qty: 10 + index, status: STATUS_ORDER[(index * 2) % 3] }))
  const phoneRow = (row: Job, context: DataTableMobileContext) => (
    <ListRow value={row.code} title={row.code} onOpen={() => undefined} meta={context.grouping === "status" ? undefined : <ListRowMeta>{LABELS[row.status]}</ListRowMeta>} />
  )
  const headings = (container: HTMLElement) => [...container.querySelectorAll('[data-slot="data-table-phone"] [data-slot="list-row-group-toggle"]')].map((toggle) => toggle.textContent)
  const groupRows = (container: HTMLElement) =>
    [...container.querySelectorAll('[data-slot="data-table-phone"] [data-slot="list-row-group"]')].map((group) => [...group.querySelectorAll('[data-slot="list-row"]')].map((row) => row.getAttribute("data-value")))

  afterEach(() => vi.unstubAllGlobals())

  it("draws a heading per group, in the groups' order, each over its rows, its count after it", () => {
    narrow()
    const rows = many(12)
    const { container } = render(<Jobs rows={rows} grouping="status" mobile={phoneRow} />)
    expect(headings(container)).toEqual(STATUS_ORDER.map((status) => `${LABELS[status]}${rows.filter((row) => row.status === status).length}`))
    expect(groupRows(container)).toEqual(STATUS_ORDER.map((status) => rows.filter((row) => row.status === status).map((row) => row.code)))
    for (const status of STATUS_ORDER) expect(screen.getByRole("list", { name: new RegExp(`^${LABELS[status]}`) })).toBeInTheDocument()
  })

  it("tells the phone row which column the headings name, so the row leaves it out", () => {
    narrow()
    const seen: (string | null)[] = []
    render(<Jobs rows={many(3)} grouping="status" mobile={(row, context) => (seen.push(context.grouping), phoneRow(row, context))} />)
    expect(new Set(seen)).toEqual(new Set(["status"]))
    expect(screen.queryByText(LABELS.waiting, { selector: '[data-slot="list-row-meta"]' })).toBeNull()
    seen.length = 0
    const { container } = render(<Jobs rows={many(3)} mobile={(row, context) => (seen.push(context.grouping), phoneRow(row, context))} />)
    expect(new Set(seen)).toEqual(new Set([null]))
    expect(container.querySelector('[data-slot="data-table-phone"] [data-slot="list-row-group"]')).toBeNull()
  })

  it("pages 25 rows, the headings apart; a group cut by the page starts the next page under its heading", async () => {
    narrow()
    Element.prototype.scrollIntoView ??= () => undefined
    const user = userEvent.setup()
    const rows = many(40)
    const { container } = render(<Jobs rows={rows} grouping="status" mobile={phoneRow} />)
    const order = STATUS_ORDER.flatMap((status) => rows.filter((row) => row.status === status).map((row) => row.code))
    expect(groupRows(container).flat()).toEqual(order.slice(0, 25))
    await user.click(within(screen.getByRole("navigation", { name: "Pagination" })).getByRole("button", { name: "Suivant" }))
    expect(groupRows(container).flat()).toEqual(order.slice(25))
    // The page starts inside the second group: its heading leads the page again, with the group's whole count.
    const second = rows.filter((row) => row.status === STATUS_ORDER[1]).length
    expect(headings(container)[0]).toBe(`${LABELS[STATUS_ORDER[1]]}${second}`)
  })

  it("heads each group at h2, under the page's h1, or at the level groupHeadingLevel gives", () => {
    narrow()
    const { container, unmount } = render(<Jobs rows={many(6)} grouping="status" mobile={phoneRow} />)
    const levels = () => [...container.querySelectorAll('[data-slot="data-table-phone"] [data-slot="list-row-group"] :is(h2, h3, h4)')].map((heading) => heading.tagName)
    expect(levels()).toEqual(["H2", "H2", "H2"])
    unmount()
    const again = render(<Jobs rows={many(6)} grouping="status" mobile={phoneRow} groupHeadingLevel={3} />)
    expect([...again.container.querySelectorAll('[data-slot="data-table-phone"] [data-slot="list-row-group"] :is(h2, h3, h4)')].map((heading) => heading.tagName)).toEqual(["H3", "H3", "H3"])
  })

  it("folds a group from its heading, as the desk's fold does", async () => {
    narrow()
    const user = userEvent.setup()
    const onFoldedChange = vi.fn()
    const { container } = render(<Jobs rows={many(9)} grouping="status" mobile={phoneRow} onFoldedChange={onFoldedChange} />)
    const toggle = container.querySelector<HTMLButtonElement>('[data-slot="list-row-group-toggle"]')!
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    await user.click(toggle)
    expect(onFoldedChange).toHaveBeenCalledWith(["waiting"])
    expect(container.querySelector<HTMLButtonElement>('[data-slot="list-row-group-toggle"]')).toHaveAttribute("aria-expanded", "false")
    expect(groupRows(container)[0]).toEqual([])
  })
})

type GridLine = { id: string; line: string; qty: number | null }
const gridCol = editGridColumns<GridLine>()
const GRID_COLUMNS = gridCol.columns([
  gridCol.accessor("line", { meta: { label: "Ligne", kind: "text", width: 200 } }),
  gridCol.accessor("qty", { meta: { label: "Qté", kind: "number", width: 96 } }),
])

// P-08 (tables and the grid; the nav chevrons are slice s3's): only the sorted column's arrow shows at
// rest. On a mouse an unsorted header's glyph appears on hover or focus, the grid's chevron also while
// its menu is open; the glyph only fades, so the label never moves. Touch keeps them shown.
describe("P-08: a header's glyph shows on hover or focus, the sorted arrow always", () => {
  const atRest = "[@media(hover:hover)]:opacity-0"

  it("hides the unsorted header's ⇅ at rest and keeps the sorted arrow", () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead sort="none" onSort={() => undefined}>
              Client
            </TableHead>
            <TableHead sort="ascending" onSort={() => undefined}>
              Qté
            </TableHead>
          </TableRow>
        </TableHeader>
      </Table>,
    )
    const client = screen.getByRole("button", { name: "Client" })
    expect(client.className).toContain("group/head")
    const glyph = client.querySelector("svg")!
    for (const name of [atRest, "group-hover/head:opacity-100", "group-focus-visible/head:opacity-100", "transition-opacity"]) expect(glyph.getAttribute("class")).toContain(name)
    expect(screen.getByRole("button", { name: "Qté" }).querySelector("svg")!.getAttribute("class")).not.toContain("opacity-0")
  })

  it("hides the grid header's chevron at rest, and keeps it while the menu is open", () => {
    render(
      <EditGrid<GridLine>
        aria-label="Coûts"
        data={[{ id: "a", line: "Broderie poitrine", qty: 24 }]}
        columns={GRID_COLUMNS}
        getRowId={(line) => line.id}
        onCommit={() => undefined}
      />,
    )
    const trigger = screen.getByRole("button", { name: /Ligne/ })
    expect(trigger.className).toContain("group/head")
    const chevron = [...trigger.querySelectorAll("svg")].at(-1)!
    for (const name of [atRest, "group-hover/head:opacity-60", "group-focus-visible/head:opacity-60", "group-data-[popup-open]/head:opacity-60", "transition-opacity"])
      expect(chevron.getAttribute("class")).toContain(name)
  })

  it("hides the static ud-table-sort's ⇅ at rest on a mouse, never the sorted arrow", () => {
    const hidden = body('th:not([aria-sort="ascending"]):not([aria-sort="descending"]) > .ud-table-sort:not(:hover):not(:focus-visible)::after')
    expect(hidden).toMatch(/opacity:\s*0/)
    expect(css).toMatch(/@media \(hover: hover\) \{\s*th:not\(\[aria-sort="ascending"\]\):not\(\[aria-sort="descending"\]\) > \.ud-table-sort:not\(:hover\):not\(:focus-visible\)::after/)
    expect(body(".ud-table-sort::after")).toMatch(/transition:\s*opacity/)
  })
})

// P-14: on a desk the floating bar's resting place keeps room for its own sticky offset, so the end of
// the list scrolls clear of it with a --space-4 gap; the bar in a header (placement "bar") is unchanged.
describe("P-14: the floating bulk bar leaves the last row in view", () => {
  function Ticked({ placement }: { placement?: "float" | "bar" }) {
    const selection = useSelection({ ids: ["J-1", "J-2"] })
    React.useEffect(() => selection.toggle("J-1"), []) // eslint-disable-line react-hooks/exhaustive-deps
    return <BulkBar selection={selection} actions={[{ id: "archive", label: "Archiver", onSelect: () => undefined }]} placement={placement} />
  }

  it("adds its sticky offset below itself from 768px", () => {
    const { container, unmount } = render(<Ticked />)
    const bar = container.querySelector('[data-slot="bulk-bar"]')!
    expect(bar.className).toContain("sticky bottom-[calc(var(--space-4)+var(--safe-area-bottom,0px))]")
    expect(bar.className).toContain("md:mb-[calc(var(--space-4)+var(--safe-area-bottom,0px))]")
    unmount()
    const { container: header } = render(<Ticked placement="bar" />)
    expect(header.querySelector('[data-slot="bulk-bar"]')!.className).not.toContain("md:mb-")
  })
})

// P-06: a row's check draws its ring round the 20px square, not the 44px target, so on a phone it no
// longer touches the title or falls off the screen's edge; and where the row stacks (the list under
// 40rem), the check sits on the title's line, not between the title and the meta.
describe("P-06: a row's check rings its square and sits on the title's line", () => {
  const check = '.ud-list-row > .ud-list-row-check:not([data-check="custom"])'

  it("takes the ring off the target and draws it round the square, React's and the static box's", () => {
    expect(body(`${check} :focus-visible`)).toMatch(/outline-style:\s*none/)
    for (const square of [`${check} :focus-visible > [data-slot="checkbox-box"]`, `${check} .ud-checkbox:focus-visible::before`]) {
      expect(body(square), square).toMatch(/outline:\s*var\(--focus-ring-width, 2px\) solid var\(--interactive-focus\)/)
      expect(body(square), square).toMatch(/outline-offset:\s*var\(--focus-ring-offset, 2px\)/)
    }
  })

  it("puts the check on the title's line where a row stacks, under the phone's row divider too", () => {
    const stacked = css.match(/@container ud-list-rows \(max-width: 39\.99rem\) \{([^{}]*\{[^{}]*\})*[^{}]*\}/g)?.join("\n") ?? ""
    const twoLines = '.ud-list-row:has(> :is(.ud-list-row-meta, .ud-list-row-controls, .ud-list-row-unselectable)) > .ud-list-row-check:not([data-check="custom"])'
    expect(stacked).toContain(twoLines)
    const rule = body(twoLines)
    expect(rule).toMatch(/inset-block:\s*0 auto/)
    // The box as tall as the row's top padding, the title's line and as much again: centred on the line.
    expect(rule).toMatch(/block-size:\s*calc\(var\(--space-2\) \* 2 \+ 1lh\)/)
    const divided = '.ud-list-row + .ud-list-row:has(> :is(.ud-list-row-meta, .ud-list-row-controls)) > .ud-list-row-check:not([data-check="custom"])'
    expect(stacked).toContain(divided)
    expect(body(divided)).toMatch(/block-size:\s*calc\(\(var\(--space-2\) - var\(--row-divider-width, 1px\)\) \* 2 \+ 1lh\)/)
  })
})

// The ticked row's tag (the review's trivial line, after P-01): on a ticked row or a selected table row
// a tag's tint nearly merged into the selected fill ("Waiting on payment", warning, on the accent wash;
// a brand tag is the same colour). There the tag sits on --card, its words in its tone's text. The
// solid tag and the icon status keep their look.
describe("the ticked row's tag sits on the card", () => {
  const ticked = ['.ud-list-row[data-ticked]', ".ud-list-row:has(> .ud-list-row-check :checked)", '.ud-table tbody tr[data-state="selected"]']
  it("puts a subtle tag, React's and the static one, on --card in a ticked list row and a selected static table row", () => {
    for (const row of ticked) {
      for (const tag of ['[data-slot="badge"][data-variant="subtle"]', ".ud-badge:not(.ud-badge-solid):not(.ud-badge-icon)"]) {
        expect(body(`${row} ${tag}`), `${row} ${tag}`).toMatch(/background:\s*var\(--card\)/)
      }
    }
  })

  it("does the same in the React table's selected row", () => {
    const { container } = render(
      <Table>
        <TableBody>
          <TableRow data-state="selected">
            <TableCell>UD-2041</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )
    expect(container.querySelector('[data-slot="table-row"]')!.className).toContain("[&[data-state=selected]_[data-slot=badge][data-variant=subtle]]:bg-[var(--card)]")
  })
})

// P-15 (handed over by slice s2; the code is EditGrid's): the cost grid. A locked row's words start
// where every row's do, the lock at the cell's end (a figure's at its start, so the figures keep their
// edge); a computed total is a figure to read, in the text colour at weight 500; on a phone the lock is
// trailing meta, so a locked row does not indent; the grid fills its pane, its last column taking the
// rest (the widths stay minimums).
describe("P-15: the cost grid", () => {
  type CostLine = { id: string; line: string; qty: number | null; unit: number | null; invoice?: string }
  const costCol = editGridColumns<CostLine>()
  const COST_COLUMNS = costCol.columns([
    costCol.accessor("line", { meta: { label: "Ligne", kind: "text", width: 200 } }),
    costCol.accessor("qty", { meta: { label: "Qté", kind: "number", width: 96 } }),
    costCol.accessor((line) => (line.qty ?? 0) * (line.unit ?? 0), { id: "total", meta: { label: "Total", kind: "computed", format: "money", width: 128 } }),
  ])
  const LINES: CostLine[] = [
    { id: "a", line: "Broderie poitrine", qty: 24, unit: 4.5 },
    { id: "b", line: "Mise en place", qty: 1, unit: 35, invoice: "F-1042" },
  ]
  const Costs = () => (
    <EditGrid<CostLine>
      aria-label="Coûts"
      data={LINES}
      columns={COST_COLUMNS}
      getRowId={(line) => line.id}
      locked={(line) => (line.invoice ? `Facturée sur ${line.invoice}` : null)}
      onCommit={() => undefined}
    />
  )
  const desk = () => vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("min-width: 768px"), media: query, addEventListener() {}, removeEventListener() {} }))
  const gridCell = (row: number, column: number) => document.querySelector<HTMLElement>(`[data-grid-row="${row}"][data-grid-col="${column}"]`)!

  afterEach(() => vi.unstubAllGlobals())

  it("puts the row's lock after its words, at the cell's end; before a figure, so the figures keep their edge", () => {
    desk()
    const { unmount } = render(<Costs />)
    // The lock is the row heading's, the first cell's.
    const text = gridCell(2, 0)
    const value = text.querySelector("[data-grid-value]")!
    const lock = within(text).getByRole("button", { name: "Facturée sur F-1042" })
    expect(value.compareDocumentPosition(lock) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(lock.className).toContain("ml-auto")
    expect(lock.className).not.toContain("-ml-2")
    unmount()
    // A grid whose row heading is a figure: the lock takes the cell's start.
    render(
      <EditGrid<CostLine>
        aria-label="Coûts"
        data={LINES}
        columns={costCol.columns([costCol.accessor("qty", { meta: { label: "Qté", kind: "number", width: 96 } }), costCol.accessor("line", { meta: { label: "Ligne", kind: "text", width: 200 } })])}
        getRowId={(line) => line.id}
        locked={(line) => (line.invoice ? `Facturée sur ${line.invoice}` : null)}
        onCommit={() => undefined}
      />,
    )
    const figure = within(gridCell(2, 0)).getByRole("button", { name: "Facturée sur F-1042" })
    expect(figure.className).toContain("order-first")
    expect(figure.className).toContain("mr-auto")
  })

  it("draws a computed total in the text colour at weight 500, never muted", () => {
    desk()
    render(<Costs />)
    const total = gridCell(1, 2)
    expect(total).toHaveAttribute("data-kind", "computed")
    expect(total.className).toContain("font-medium")
    expect(total.className).not.toContain("text-[var(--muted-foreground)]")
  })

  it("lets the grid fill its pane, the last column taking the rest, the widths as minimums", () => {
    desk()
    render(<Costs />)
    const table = document.querySelector<HTMLElement>("table[data-edit-grid]")!
    expect(table.style.width).toBe("100%")
    expect(table.style.minWidth).toBe("424px")
    const cols = [...document.querySelectorAll<HTMLElement>("colgroup col")]
    expect(cols.map((col) => col.style.width)).toEqual(["200px", "96px", ""])
  })

  it("on a phone puts the lock in the row's trailing meta, not before its title", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    const { container } = render(<Costs />)
    const rows = [...container.querySelectorAll('[data-slot="edit-grid-list"] [data-slot="list-row"]')]
    expect(rows).toHaveLength(2)
    const locked = rows[1]
    expect(locked.querySelector(".ud-list-row-lead")).toBeNull()
    expect(locked.querySelector('[data-slot="list-row-meta"] svg.lucide-lock')).not.toBeNull()
    expect(screen.getByRole("button", { name: "Mise en place" })).toHaveAccessibleDescription(/Facturée sur F-1042/)
  })
})
