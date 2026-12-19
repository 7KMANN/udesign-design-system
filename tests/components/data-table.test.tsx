import * as React from "react"
import { act, fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { afterEach, describe, expect, it, vi } from "vitest"

import { DataTable, dataTableColumns, type DataTableEmpty, type DataTableProps, type SortingState } from "@/components/ui/data-table"
import { ListRow } from "@/components/ui/list-row"
import { MenuItem } from "@/components/ui/menu"
import { useSelection, type UseSelectionResult } from "@/components/ui/use-selection"

// DataTable (W3-09, W3-10, D-89 proposed). The behaviour here; the geometry (the sticky header and
// column, 36 and 44, 10,000 virtual rows, 375) is measured in the browser: tests/e2e/data-table.spec.ts.

type Job = { code: string; client: string; qty: number; total: number; status: "waiting" | "production" | "ready" }
const STATUS_ORDER = ["waiting", "production", "ready"] as const
const LABELS = { waiting: "En attente", production: "En production", ready: "Prêt" }

function jobs(n: number): Job[] {
  return Array.from({ length: n }, (_, index) => ({
    code: `UD-${2041 + index}`,
    client: ["Brasserie", "Atelier", "Club"][index % 3],
    qty: 10 + ((index * 17) % 90),
    total: 100 * (index + 1),
    status: STATUS_ORDER[(index * 2) % 3],
  }))
}

const col = dataTableColumns<Job>()
const COLUMNS = col.columns([
  col.accessor("code", { header: "Travail", meta: { sticky: "start", width: 112 } }),
  col.accessor("client", { header: "Client" }),
  col.accessor("qty", { header: "Qté", meta: { numeric: true, aggregate: "sum", label: "Quantité" } }),
  col.accessor("total", { header: "Total", meta: { numeric: true, aggregate: "sum", label: "Total", formatAggregate: (value) => `${value} $` } }),
  col.accessor("status", { header: "Étape", enableSorting: false, meta: { groupOrder: STATUS_ORDER, groupLabel: (value) => LABELS[value as Job["status"]] } }),
])

let latest: UseSelectionResult | null = null

function Jobs({ rows = jobs(6), ticks = true, ...props }: { rows?: Job[]; ticks?: boolean } & Partial<DataTableProps<Job>>) {
  const selection = useSelection({ ids: rows.map((row) => row.code) })
  latest = selection
  return (
    <DataTable
      data={rows}
      columns={COLUMNS}
      getRowId={(row) => row.code}
      rowLabel={(row) => row.code}
      scrollLabel="Travaux"
      rowTitle="code"
      selection={ticks ? selection : undefined}
      {...props}
    />
  )
}

const bodyRows = (container: HTMLElement) => [...container.querySelectorAll<HTMLTableRowElement>("tbody tr[data-row-id]")]
const codes = (container: HTMLElement) => bodyRows(container).map((row) => row.dataset.rowId)

afterEach(() => {
  latest = null
  vi.unstubAllGlobals()
})

describe("DataTable", () => {
  it("draws its rows with Table, the check column, the title cell and the sticky leading column", () => {
    const { container } = render(<Jobs onOpen={() => undefined} />)
    const table = container.querySelector("table")!
    expect(screen.getByRole("region", { name: "Travaux" })).toContainElement(table)
    expect(table).toHaveAttribute("data-sticky-header")
    expect(table).toHaveAttribute("data-sticky-columns")
    expect(codes(container)).toEqual(["UD-2041", "UD-2042", "UD-2043", "UD-2044", "UD-2045", "UD-2046"])
    // The leading column sticks after the check column; it is the last sticky one, so it draws the edge.
    const head = screen.getByRole("columnheader", { name: /Travail/ })
    expect(head).toHaveAttribute("data-sticky", "start")
    expect(head).toHaveAttribute("data-sticky-edge")
    expect(head.style.insetInlineStart).toContain("var(--control-height)")
    const check = container.querySelector('[data-slot="data-table-check"]')!
    expect(check).toHaveAttribute("data-sticky", "start")
    expect(within(check as HTMLElement).getByRole("checkbox", { name: "Sélectionner UD-2041" })).toHaveClass("size-[var(--control-height)]")
    // No aria-rowcount on a short table: every row is in the page.
    expect(table).not.toHaveAttribute("aria-rowcount")
  })

  it("opens a row from its title cell only: a button with onOpen, a link with rowHref", async () => {
    const onOpen = vi.fn()
    const user = userEvent.setup()
    const { rerender, container } = render(<Jobs onOpen={onOpen} />)
    await user.click(screen.getAllByRole("cell", { name: "Brasserie" })[0])
    expect(onOpen).not.toHaveBeenCalled()
    const title = screen.getByRole("button", { name: "UD-2042" })
    expect(title).toHaveAttribute("data-slot", "data-table-title")
    expect(title).toHaveClass("active:scale-[var(--motion-press-scale)]")
    await user.click(title)
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ code: "UD-2042" }))
    rerender(<Jobs rowHref={(row) => `?job=${row.code}`} />)
    expect(screen.getByRole("link", { name: "UD-2043" })).toHaveAttribute("href", "?job=UD-2043")
    // A row is never a press: no role, no tabindex, no click handler on the <tr>.
    expect(bodyRows(container)[0]).not.toHaveAttribute("tabindex")
    expect(bodyRows(container)[0]).not.toHaveAttribute("role")
  })

  it("sorts one column at a time; a numeric column starts highest first; the groups keep their order", async () => {
    const user = userEvent.setup()
    const { container } = render(<Jobs defaultSorting={[{ id: "code", desc: false }]} />)
    expect(screen.getByRole("columnheader", { name: /Travail/ })).toHaveAttribute("aria-sort", "ascending")
    await user.click(screen.getByRole("button", { name: "Total" }))
    expect(screen.getByRole("columnheader", { name: /Total/ })).toHaveAttribute("aria-sort", "descending")
    expect(screen.getByRole("columnheader", { name: /Travail/ })).not.toHaveAttribute("aria-sort")
    expect(codes(container)[0]).toBe("UD-2046")
    await user.click(screen.getByRole("button", { name: "Total" }))
    expect(screen.getByRole("columnheader", { name: /Total/ })).toHaveAttribute("aria-sort", "ascending")
    expect(codes(container)[0]).toBe("UD-2041")
    // A column with enableSorting: false has no sort button.
    expect(within(screen.getByRole("columnheader", { name: "Étape" })).queryByRole("button")).toBeNull()
  })

  it("reports a controlled sort and draws what it is given", async () => {
    const onSortingChange = vi.fn()
    const user = userEvent.setup()
    const sorting: SortingState = [{ id: "qty", desc: true }]
    render(<Jobs sorting={sorting} onSortingChange={onSortingChange} />)
    await user.click(screen.getByRole("button", { name: "Client" }))
    expect(onSortingChange).toHaveBeenCalledWith([{ id: "client", desc: false }])
    expect(screen.getByRole("columnheader", { name: /Qté/ })).toHaveAttribute("aria-sort", "descending")
  })

  it("hides the columns visibility turns off", () => {
    render(<Jobs columnVisibility={{ client: false }} />)
    expect(screen.queryByRole("columnheader", { name: /Client/ })).toBeNull()
    expect(screen.queryByText("Brasserie")).toBeNull()
  })

  it("groups by one column: a heading row per group in groupOrder, its fold, count and sums; the column hides", async () => {
    const user = userEvent.setup()
    const { container } = render(<Jobs rows={jobs(6)} grouping="status" />)
    expect(screen.queryByRole("columnheader", { name: "Étape" })).toBeNull()
    const headings = screen.getAllByRole("rowheader")
    expect(headings.map((heading) => heading.textContent)).toEqual(["En attente2 lignes", "En production2 lignes", "Prêt2 lignes"])
    for (const heading of headings) {
      expect(heading).toHaveAttribute("scope", "rowgroup")
      expect(heading.parentElement).toHaveAttribute("data-row", "group")
    }
    // The sums sit in their columns, each with its hidden name: UD-2041 and UD-2044 wait (100 + 400).
    const waiting = headings[0].parentElement!
    expect(within(waiting).getByText("500 $").parentElement ?? waiting).toBeTruthy()
    expect(waiting.textContent).toContain("Total 500 $")
    const fold = within(headings[0]).getByRole("button")
    expect(fold).toHaveAttribute("aria-expanded", "true")
    expect(document.getElementById(fold.getAttribute("aria-controls")!)).toContainElement(headings[0])
    await user.click(fold)
    expect(fold).toHaveAttribute("aria-expanded", "false")
    expect(codes(container)).not.toContain("UD-2041")
    expect(codes(container)).toHaveLength(4)
  })

  it("ticks rows from the check column, ranges with Shift, ticks the shown rows from the header, and clears on Escape", async () => {
    const user = userEvent.setup()
    const { container } = render(<Jobs />)
    await user.click(screen.getByRole("checkbox", { name: "Sélectionner UD-2042" }))
    expect(latest!.selectedIds).toEqual(["UD-2042"])
    expect(bodyRows(container)[1]).toHaveAttribute("data-state", "selected")
    await user.keyboard("{Shift>}")
    await user.click(screen.getByRole("checkbox", { name: "Sélectionner UD-2045" }))
    await user.keyboard("{/Shift}")
    expect(latest!.selectedIds).toEqual(["UD-2042", "UD-2043", "UD-2044", "UD-2045"])
    const all = screen.getByRole("checkbox", { name: "Sélectionner les lignes affichées" })
    expect(all).toHaveAttribute("aria-checked", "mixed")
    await user.click(all)
    expect(latest!.count).toBe(6)
    expect(all).toHaveAttribute("aria-checked", "true")
    fireEvent.keyDown(screen.getByRole("checkbox", { name: "Sélectionner UD-2041" }), { key: "Escape" })
    expect(latest!.count).toBe(0)
  })

  it('fills the trailing "•••" with the row\'s actions, named for the row, built only when it opens', async () => {
    const user = userEvent.setup()
    const rowActions = vi.fn((row: Job) => <MenuItem>Archiver {row.code}</MenuItem>)
    render(<Jobs rowActions={rowActions} />)
    // A long table builds no menu items for its rows at rest (W3-14: they cost the scroll).
    expect(rowActions).not.toHaveBeenCalled()
    const more = screen.getByRole("button", { name: "Actions pour UD-2043" })
    await user.click(more)
    expect(await screen.findByRole("menuitem", { name: "Archiver UD-2043" })).toBeInTheDocument()
    expect(rowActions.mock.calls.every(([row]) => row.code === "UD-2043")).toBe(true)
    expect(screen.getByRole("columnheader", { name: "Actions" })).toBeInTheDocument()
  })

  it("renders a row again only when its row, its tick or its callbacks change", async () => {
    const user = userEvent.setup()
    const rowProps = vi.fn(() => ({}))
    // Stable callbacks, as a page passes them (module functions or useCallback): a tick then draws
    // only its row. A new function each render draws every row again, which is correct but slower.
    const getRowId = (row: Job) => row.code
    const rowLabel = (row: Job) => row.code
    function Stable() {
      const rows = React.useMemo(() => jobs(6), [])
      const selection = useSelection({ ids: React.useMemo(() => rows.map((row) => row.code), [rows]) })
      return <DataTable data={rows} columns={COLUMNS} getRowId={getRowId} rowLabel={rowLabel} rowProps={rowProps} scrollLabel="Travaux" selection={selection} />
    }
    render(<Stable />)
    const first = rowProps.mock.calls.length
    expect(first).toBe(6)
    await user.click(screen.getByRole("checkbox", { name: "Sélectionner UD-2042" }))
    expect(rowProps.mock.calls.length - first).toBe(1)
  })

  it("draws skeleton rows while loading and says so once", () => {
    const { container } = render(<Jobs loading loadingRows={4} rowActions={(row) => <MenuItem>Archiver {row.code}</MenuItem>} />)
    expect(container.querySelector("table")).toHaveAttribute("aria-busy", "true")
    expect(screen.getByRole("status")).toHaveTextContent("Chargement")
    expect(container.querySelectorAll('tbody tr[data-row="skeleton"]')).toHaveLength(4)
    expect(bodyRows(container)).toHaveLength(0)
    // Δ-180: the bars are --secondary, off every table surface; the check and "•••" cells stay empty.
    for (const row of container.querySelectorAll('tbody tr[data-row="skeleton"]')) {
      const cells = [...row.children]
      expect(cells[0].querySelector('[data-slot="skeleton"]')).toBeNull()
      expect(cells[cells.length - 1].querySelector('[data-slot="skeleton"]')).toBeNull()
      const bars = row.querySelectorAll('[data-slot="skeleton"]')
      expect(bars).toHaveLength(cells.length - 2)
      for (const bar of bars) expect(bar.className).toContain("bg-[var(--secondary)]")
    }
  })

  it.each<[DataTableEmpty, string, string]>([
    [{ cause: "no-results", onClear: () => undefined }, "Aucun résultat", "Effacer les filtres"],
    [{ cause: "error", onRetry: () => undefined }, "Chargement impossible", "Réessayer"],
  ])("draws the empty state by its cause: %o", async (empty, title, action) => {
    const handler = vi.fn()
    const user = userEvent.setup()
    const { container } = render(<Jobs rows={[]} empty={{ ...empty, onClear: empty.onClear && handler, onRetry: empty.onRetry && handler }} />)
    expect(container.querySelector(`[data-cause="${empty.cause}"]`)).toBeInTheDocument()
    expect(screen.getByText(title)).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: action }))
    expect(handler).toHaveBeenCalledOnce()
    // The empty row spans every column, the check included.
    expect(container.querySelector('tr[data-row="empty"] td')).toHaveAttribute("colspan", "6")
  })

  it("puts Pagination under the table with page and pageCount, or a load-more button", async () => {
    const onPageChange = vi.fn()
    const onLoadMore = vi.fn()
    const user = userEvent.setup()
    const { rerender } = render(<Jobs page={2} pageCount={5} onPageChange={onPageChange} />)
    const nav = screen.getByRole("navigation", { name: "Pagination" })
    expect(nav.closest('[data-slot="data-table-footer"]')).toBeInTheDocument()
    await user.click(within(nav).getByRole("button", { name: "Suivant" }))
    expect(onPageChange).toHaveBeenCalledWith(3)
    rerender(<Jobs onLoadMore={onLoadMore} />)
    await user.click(screen.getByRole("button", { name: "Afficher 100 de plus" }))
    expect(onLoadMore).toHaveBeenCalledOnce()
  })

  it("speaks English with lang", () => {
    render(<Jobs lang="en" />)
    expect(screen.getByRole("checkbox", { name: "Select all shown rows" })).toBeInTheDocument()
    expect(screen.getByRole("checkbox", { name: "Select UD-2041" })).toBeInTheDocument()
  })

  it("past virtualizeAt on a fine pointer from 768px, renders only the rows in view with their place", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("pointer: fine"), media: query, addEventListener() {}, removeEventListener() {} }))
    // jsdom lays nothing out: the region is given a 440px height and each row 44px, as a browser would.
    const height = vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(440)
    const width = vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(1000)
    const row = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(44)
    const { container } = render(<Jobs rows={jobs(1500)} ticks={false} />)
    for (const spy of [height, width, row]) spy.mockRestore()
    const table = container.querySelector("table")!
    expect(table).toHaveAttribute("data-virtual")
    expect(table).toHaveAttribute("aria-rowcount", "1501")
    expect(table).toHaveClass("[table-layout:fixed]")
    expect(container.querySelector("colgroup")).toBeInTheDocument()
    const rendered = bodyRows(container)
    expect(rendered.length).toBeGreaterThan(0)
    expect(rendered.length).toBeLessThan(80)
    expect(rendered[0]).toHaveAttribute("aria-rowindex", "2")
    expect(container.querySelector('thead tr')).toHaveAttribute("aria-rowindex", "1")
    // The rows not in view are a spacer row, hidden from assistive technology.
    const spacer = container.querySelector("tbody tr[data-spacer]")
    expect(spacer).toHaveAttribute("aria-hidden", "true")
  })

  it("past virtualizeAt on a coarse pointer, pages 100 rows at a time instead", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    const user = userEvent.setup()
    const { container } = render(<Jobs rows={jobs(1050)} ticks={false} />)
    const table = container.querySelector("table")!
    expect(table).not.toHaveAttribute("data-virtual")
    expect(table).toHaveAttribute("aria-rowcount", "1051")
    expect(bodyRows(container)).toHaveLength(100)
    const nav = screen.getByRole("navigation", { name: "Pagination" })
    await user.click(within(nav).getByRole("button", { name: "11" }))
    expect(bodyRows(container)).toHaveLength(50)
    expect(bodyRows(container)[0]).toHaveAttribute("aria-rowindex", "1002")
  })

  it("under 768px with mobile, mounts only the phone list: ListRows, 25 a page, the phone Pagination", async () => {
    let wide = true
    const listeners: Array<() => void> = []
    vi.stubGlobal("matchMedia", (query: string) => ({
      get matches() {
        return wide && query.includes("min-width: 768px")
      },
      media: query,
      addEventListener: (_: string, listener: () => void) => listeners.push(listener),
      removeEventListener() {},
    }))
    const user = userEvent.setup()
    const { container } = render(<Jobs rows={jobs(30)} mobile={(row) => <ListRow value={row.code} title={row.client} titleText={row.code} onOpen={() => undefined} />} />)
    expect(container.querySelector("table")).toBeInTheDocument()
    expect(container.querySelector('[data-slot="data-table-phone"]')).toBeNull()
    act(() => {
      wide = false
      listeners.forEach((listener) => listener())
    })
    expect(container.querySelector("table")).toBeNull()
    const list = screen.getByRole("list", { name: "Travaux" })
    expect(within(list).getAllByRole("listitem")).toHaveLength(25)
    const nav = screen.getByRole("navigation", { name: "Pagination" })
    expect(nav.querySelector(".ud-pagination-page")).toHaveTextContent("Page 1 sur 2")
    Element.prototype.scrollIntoView ??= () => undefined
    await user.click(within(nav).getByRole("button", { name: "Suivant" }))
    expect(within(screen.getByRole("list", { name: "Travaux" })).getAllByRole("listitem")).toHaveLength(5)
  })

  // Δ-180 (the wave 3 skeptic's findings 6 and 7): the phone list keeps the desk's group order, then
  // the sort, and a page can hold its page number (the production table keeps it as pg). Since v5.2.0
  // (P-20) the rows sit under their groups' headings, one list per group: read across them.
  it("under 768px, grouped: the phone list follows the groups' order, then the sort; mobilePage controls its page", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    Element.prototype.scrollIntoView ??= () => undefined
    const user = userEvent.setup()
    const onMobilePageChange = vi.fn()
    const rows = jobs(30)
    const { rerender } = render(
      <Jobs rows={rows} grouping="status" mobilePage={1} onMobilePageChange={onMobilePageChange} mobile={(row) => <ListRow value={row.code} title={`${row.code} ${row.status}`} onOpen={() => undefined} />} />,
    )
    const titles = () => [...document.querySelectorAll('[data-slot="data-table-phone"] [data-slot="list-row"]')].map((item) => item.textContent ?? "")
    const order = STATUS_ORDER.flatMap((status) => rows.filter((row) => row.status === status).map((row) => `${row.code} ${row.status}`))
    expect(titles()).toEqual(order.slice(0, 25))
    await user.click(within(screen.getByRole("navigation", { name: "Pagination" })).getByRole("button", { name: "Suivant" }))
    expect(onMobilePageChange).toHaveBeenCalledWith(2)
    // Controlled: the page stays until the owner moves it.
    expect(titles()).toEqual(order.slice(0, 25))
    rerender(
      <Jobs rows={rows} grouping="status" mobilePage={2} onMobilePageChange={onMobilePageChange} mobile={(row) => <ListRow value={row.code} title={`${row.code} ${row.status}`} onOpen={() => undefined} />} />,
    )
    expect(titles()).toEqual(order.slice(25))
    expect(screen.getByRole("navigation", { name: "Pagination" }).querySelector(".ud-pagination-page")).toHaveTextContent("Page 2 sur 2")
  })

  it("renders without axe violations: ticks, a grouped table, the actions and the pages", async () => {
    const { container } = render(
      <main>
        <Jobs grouping="status" onOpen={() => undefined} rowActions={(row) => <MenuItem>Archiver {row.code}</MenuItem>} page={1} pageCount={3} onPageChange={() => undefined} />
      </main>,
    )
    expect((await axe.run(container)).violations).toEqual([])
  })

  it("forwards its ref and its attributes to the root", () => {
    const ref = React.createRef<HTMLDivElement>()
    render(<Jobs ref={ref} data-testid="jobs" className="flex-1" />)
    expect(ref.current).toBe(screen.getByTestId("jobs"))
    expect(ref.current).toHaveAttribute("data-slot", "data-table")
    expect(ref.current).toHaveClass("flex-1")
  })

  it("names its table, not only its scroll region (Δ-256)", () => {
    render(<Jobs />)
    expect(screen.getByRole("table", { name: "Travaux" })).toBeInTheDocument()
  })

  it("names the title by its cell and the row label when the cell does not hold the label (Δ-256)", () => {
    render(<Jobs rowTitle="client" onOpen={() => undefined} />)
    expect(screen.getByRole("button", { name: "Brasserie, UD-2041" })).toBeInTheDocument()
  })

  it("adds the label to a numeric or an empty title, and nothing when the cell already shows it (Δ-256)", () => {
    // A bare figure: jobs(6)[0].qty is 10, so the title alone would read "10".
    const { unmount } = render(<Jobs rowTitle="qty" onOpen={() => undefined} />)
    expect(screen.getByRole("button", { name: "10, UD-2041" })).toBeInTheDocument()
    unmount()
    // A figure that only appears inside the label ("20" in "UD-2041") is not the label: it is held as a whole word or not at all.
    const inside = render(<Jobs rowTitle="qty" onOpen={() => undefined} rows={[{ ...jobs(1)[0], qty: 20 }]} />)
    expect(screen.getByRole("button", { name: "20, UD-2041" })).toBeInTheDocument()
    inside.unmount()
    // An empty cell: the label alone, with no comma.
    const empty = render(<Jobs rowTitle="client" onOpen={() => undefined} rows={[{ ...jobs(1)[0], client: null as unknown as string }]} />)
    expect(screen.getByRole("button", { name: "UD-2041" })).toBeInTheDocument()
    empty.unmount()
    // The cell already shows the label: named as before.
    render(<Jobs onOpen={() => undefined} />)
    expect(screen.getByRole("button", { name: "UD-2041" })).toBeInTheDocument()
  })

  it("adds nothing, and never a stray comma, when the row label is empty (Δ-256)", () => {
    render(<Jobs rowTitle="qty" onOpen={() => undefined} rowLabel={() => ""} rows={jobs(1)} />)
    expect(screen.getByRole("button", { name: "10" })).toBeInTheDocument()
  })

  // v5.1.0 (data-table-current-row, Δ-268): the row a Peek shows, as ListRow's current.
  it("currentRow marks the open row's title aria-current and its row data-current, on the desk and in the phone list (data-table-current-row, Δ-268)", () => {
    const desk = render(<Jobs onOpen={() => undefined} currentRow="UD-2043" />)
    const current = desk.container.querySelector<HTMLTableRowElement>('tr[data-row-id="UD-2043"]')!
    expect(current).toHaveAttribute("data-current")
    expect(within(current).getByRole("button", { name: "UD-2043" })).toHaveAttribute("aria-current", "true")
    expect(desk.container.querySelectorAll("[aria-current]")).toHaveLength(1)
    expect(desk.container.querySelectorAll("tr[data-current]")).toHaveLength(1)
    // It keeps the hover tone, over the sticky columns' surface, and a selected row keeps its fill.
    expect(current.className).toContain("[&[data-current]:not([data-state=selected])]:bg-[var(--interactive-hover)]")
    expect(current.className).toContain("forced-colors:[&[data-current]]:outline-[color:Highlight]")
    // Moved to another row, or to none.
    desk.rerender(<Jobs onOpen={() => undefined} currentRow="UD-2041" />)
    expect(desk.container.querySelector('tr[data-row-id="UD-2043"]')).not.toHaveAttribute("data-current")
    expect(within(desk.container.querySelector<HTMLElement>('tr[data-row-id="UD-2041"]')!).getByRole("button", { name: "UD-2041" })).toHaveAttribute("aria-current", "true")
    desk.rerender(<Jobs onOpen={() => undefined} currentRow={null} />)
    expect(desk.container.querySelectorAll("[aria-current], tr[data-current]")).toHaveLength(0)
    desk.unmount()

    // A phone width, as the file's other phone tests set it: the ListRow of UD-2043 has aria-current on its title.
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    const phone = render(<Jobs currentRow="UD-2043" mobile={(row) => <ListRow value={row.code} title={row.client} titleText={row.code} onOpen={() => undefined} />} />)
    expect(phone.container.querySelector("table")).toBeNull()
    const list = screen.getByRole("list", { name: "Travaux" })
    expect(list.querySelectorAll('[aria-current="true"]')).toHaveLength(1)
    expect(within(list).getAllByRole("listitem")[2].querySelector(".ud-list-row-title")).toHaveAttribute("aria-current", "true")
  })

  it("currentRow leaves a ListRow the page marked itself alone, and marks nothing without a row (Δ-268)", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    render(<Jobs rows={jobs(3)} mobile={(row) => <ListRow value={row.code} title={row.client} titleText={row.code} onOpen={() => undefined} current={row.code === "UD-2042"} />} />)
    const items = within(screen.getByRole("list", { name: "Travaux" })).getAllByRole("listitem")
    expect(items.map((item) => item.querySelector(".ud-list-row-title")!.getAttribute("aria-current"))).toEqual([null, "true", null])
  })

  // The final review: the clone took any element, so a mobile that wrapped its ListRow put current on
  // the wrapper (React warned) and the phone row lost its mark. Only a ListRow is cloned now.
  it("currentRow clones only a ListRow: a wrapped mobile row is left alone with no React warning, and passes current itself (Δ-268)", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined)
    try {
      const wrapped = render(
        <Jobs
          rows={jobs(3)}
          currentRow="UD-2042"
          mobile={(row) => (
            <>
              <ListRow value={row.code} title={row.client} titleText={row.code} onOpen={() => undefined} />
            </>
          )}
        />,
      )
      expect(errors).not.toHaveBeenCalled()
      expect(screen.getByRole("list", { name: "Travaux" }).querySelectorAll("[aria-current]")).toHaveLength(0)
      wrapped.unmount()
      render(
        <Jobs
          rows={jobs(3)}
          currentRow="UD-2042"
          mobile={(row) => (
            <>
              <ListRow value={row.code} title={row.client} titleText={row.code} onOpen={() => undefined} current={row.code === "UD-2042"} />
            </>
          )}
        />,
      )
      expect(errors).not.toHaveBeenCalled()
      const items = within(screen.getByRole("list", { name: "Travaux" })).getAllByRole("listitem")
      expect(items.map((item) => item.querySelector(".ud-list-row-title")!.getAttribute("aria-current"))).toEqual([null, "true", null])
    } finally {
      errors.mockRestore()
    }
  })
})
