import fs from "node:fs"
import path from "node:path"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"

import { EditGrid, editGridColumns } from "@/components/ui/edit-grid"
import App from "../../showcase/src/App"

// v5.2.0, the lead's work where two slices met (ECH-527; the slices' records in
// docs/research/2026-12-components/v5.2.0/): what one slice left for another's file. What the browser
// paints is tests/e2e/v520-lead.spec.ts.

const root = path.resolve(__dirname, "../..")
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")

const open = (search: string) => window.history.replaceState(null, "", `/${search}`)

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: query.includes("min-width") || query.includes("fine") || query.includes("hover: hover"),
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
})

afterEach(() => {
  vi.unstubAllGlobals()
  open("")
})

// P-10 (slice 3's finding, in slice 2's page and slice 1's part): the cost page added its own 16px
// around a list whose rows keep their own 16 (ban 29), and the phone row's 44px "•••" made the title's
// line 44 high, so a row was 82px; a stacked row is 70.
describe("P-10: the cost lines on a phone", () => {
  it("the page gives the list no inset of its own under 768px: the rows keep theirs", () => {
    const css = read("showcase/src/pages/ops/ops-costs.css")
    expect(css).toMatch(/@media \(max-width: 767\.98px\) \{\s*\.oc-costs \{ padding-inline: 0; \}\s*\}/)
  })

  it("the row's ••• keeps its 44px box and reaches 6px into the row's space above and below, so the title's line is 32 high, not 44", () => {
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
    // The box is the icon button's own, the control's height (44 on a phone, ban 20, as the pages
    // spec measures every control); a 6px negative margin above and below leaves 32 on the title's
    // line, as the row's controls reach into its space (W4-34). No smaller box with a ::before target.
    expect(more).toHaveClass("-my-1.5")
    expect(more.className).not.toMatch(/\bsize-8\b|min-h-0|min-w-0|before:/)
  })
})

// P-22 (slice 2's part, slice 3's page): the job queue wrote its own "Clear filters" under a search
// that left nothing with no filter set. EmptyState now says what its action clears; the page says
// which is set, and the part writes the word.
describe("P-22: the job queue's empty state says what it clears", () => {
  it("a search alone that leaves nothing offers Clear search, which empties the search", async () => {
    const user = userEvent.setup()
    open("?page=ops-queue&q=zzz")
    render(<App />)
    await screen.findByRole("heading", { level: 1, name: "Job queue" })
    await screen.findByText("No jobs match")
    expect(screen.queryByRole("button", { name: "Clear filters" })).toBeNull()
    await user.click(screen.getByRole("button", { name: "Clear search" }))
    expect(screen.queryByText("No jobs match")).toBeNull()
    expect(new URLSearchParams(window.location.search).get("q")).toBeNull()
  })

  it.each([
    ["a filter alone", "?page=ops-queue&status=picked-up"],
    ["a filter and a search", "?page=ops-queue&status=ready&q=zzz"],
  ])("%s that leaves nothing offers Clear filters", async (_, search) => {
    open(search)
    render(<App />)
    await screen.findByText("No jobs match")
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull()
  })
})

// P-14 (slice 1, in slice 3's page) beside P-10 and P-04 (slice 3): the queue's list takes the pane's
// free height and the bulk bar keeps its own 16 above, so it rests at the pane's foot with the last row
// clear of it; the rows, the view bar, the filter bar and the count start at the page's inset; the
// count shows only once a search or a filter narrows the view, and no keycap legend sits above the rows.
describe("P-14 with P-10 and P-04: the job queue keeps both slices' changes", () => {
  it("the list grows, the bar keeps its own margin, one inset runs down the page, the count only when narrowed", async () => {
    const user = userEvent.setup()
    open("?page=ops-queue")
    const { container } = render(<App />)
    await screen.findByRole("heading", { level: 1, name: "Job queue" })
    const list = container.querySelector("#queue-list") as HTMLElement
    expect(list).toHaveClass("grow")
    expect(list).toHaveAttribute("aria-keyshortcuts", "J K X Enter Escape")
    expect(container.querySelector('[data-testid="queue-count"]')).toBeNull()
    expect(container.querySelectorAll('[data-slot="kbd"]')).toHaveLength(0)
    expect(container.querySelector(".oq-view-bar")).toHaveClass("px-[var(--surface-padding,1rem)]")
    expect(read("showcase/src/pages/ops/ops-queue.css")).toMatch(/#queue-list \{\s*--list-row-padding-x: var\(--surface-padding, 1rem\);/)
    const search = screen.getAllByRole("searchbox", { name: /Search jobs/ })[0]
    await user.click(search)
    await user.paste("embroidered")
    expect(container.querySelector('[data-testid="queue-count"]')).toHaveClass("px-[var(--surface-padding,1rem)]")
    const first = container.querySelector('#queue-list [data-slot="list-row"]') as HTMLElement
    await user.click(within(first).getByRole("checkbox"))
    const bar = await screen.findByTestId("queue-bulk-bar")
    expect(bar.className).not.toMatch(/(?:^|\s)mt-auto(?:\s|$)/)
    expect(bar).toHaveClass("mb-[var(--space-4)]")
  })
})
