import fs from "node:fs"
import path from "node:path"
import { render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { EditGrid, editGridColumns } from "@/components/ui/edit-grid"

// v5.2.0, the lead's work where two slices met (ECH-527; the slices' records in
// docs/research/2026-12-components/v5.2.0/): what one slice left for another's file. What the browser
// paints is tests/e2e/v520-lead.spec.ts.

const root = path.resolve(__dirname, "../..")
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")

afterEach(() => {
  vi.unstubAllGlobals()
})

// P-10 (slice 3's finding, in slice 2's page and slice 1's part): the cost page added its own 16px
// around a list whose rows keep their own 16 (ban 29), and the phone row's 44px "•••" made the title's
// line 44 high, so a row was 82px; a stacked row is 70.
describe("P-10: the cost lines on a phone", () => {
  it("the page gives the list no inset of its own under 768px: the rows keep theirs", () => {
    const css = read("showcase/src/pages/ops/ops-costs.css")
    expect(css).toMatch(/@media \(max-width: 767\.98px\) \{\s*\.oc-costs \{ padding-inline: 0; \}\s*\}/)
  })

  it("the row's ••• is a 32px box whose 44px target is its ::before, so the title's line is 32 high, not 44", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    type Line = { id: string; line: string; total: number }
    const col = editGridColumns<Line>()
    const columns = col.columns([
      col.accessor("line", { meta: { label: "Ligne", kind: "text", width: 200 } }),
      col.accessor("total", { meta: { label: "Total", kind: "money", sum: true, width: 128 } }),
    ])
    render(<EditGrid<Line> aria-label="Coûts" data={[{ id: "a", line: "Broderie", total: 108 }]} columns={columns} getRowId={(row) => row.id} onCommit={() => undefined} onDeleteRow={() => undefined} />)
    const list = screen.getByRole("list", { name: "Coûts" })
    const more = within(list).getByRole("button", { name: "Actions pour Broderie", hidden: true })
    // The box: 32px, no touch floor of its own; the target: a ::before 6px out all round, 44px.
    expect(more).toHaveClass("size-8", "min-h-0", "min-w-0", "before:absolute", "before:-inset-1.5", "before:content-['']")
    expect(more.className).not.toMatch(/size-\[var\(--control-height\)\]|min-h-\[var\(--touch-target-min\)\]/)
  })
})
