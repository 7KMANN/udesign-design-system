import fs from "node:fs"
import path from "node:path"
import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Checkbox } from "@/components/ui/checkbox"
import { DataTable, dataTableColumns, type DataTableProps } from "@/components/ui/data-table"
import { useSelection } from "@/components/ui/use-selection"

// v5.2.0 slice s1, selection and tables (ECH-527; docs/research/2026-12-components/v5.2.0-review).
// The class and stylesheet rules here; what the browser paints is tests/e2e/v520-s1.spec.ts.

const root = path.resolve(__dirname, "../..")
const css = fs.readFileSync(path.join(root, "css/components.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim(), body: m[2] }))
/** Every declaration of the rules whose selector list holds this selector exactly. */
const body = (selector: string) =>
  rules
    .filter((r) => r.selector.split(",").map((s) => s.trim()).includes(selector))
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
