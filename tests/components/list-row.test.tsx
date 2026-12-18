import * as React from "react"
import { act, fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { ListRow, ListRowGroup, ListRowMeta, ListRows, ListRowsSelectAll, type ListRowLinkProps, type ListRowsProps } from "@/components/ui/list-row"
import { useSelection, type UseSelectionResult } from "@/components/ui/use-selection"

// ListRow (W3-05, D-86 proposed; Kaleb, Q2: "Title opens, controls work (Recommended)"). The title
// is the one press; the controls on top work in place; the list is one Tab stop; J and K move a
// highlight apart from the ticks. The geometry (the stretched press, the ring inside the row, 375)
// is measured in the browser: tests/e2e/list-row.spec.ts.

const JOBS = [
  { id: "J-1", title: "24 casquettes brodées", due: "En retard, 12 déc." },
  { id: "J-2", title: "48 t-shirts DTF", due: "Pour le 18 déc." },
  { id: "J-3", title: "60 tuques", due: "Pour le 20 déc." },
  { id: "J-4", title: "36 cotons ouatés", due: "Pour le 22 déc." },
]

let latest: UseSelectionResult | null = null

function Queue({
  jobs = JOBS,
  onOpen = () => undefined,
  onControl = () => undefined,
  ticks = true,
  ...props
}: { jobs?: typeof JOBS; onOpen?: (id: string) => void; onControl?: () => void; ticks?: boolean } & Partial<ListRowsProps>) {
  const selection = useSelection({ ids: jobs.map((job) => job.id) })
  latest = selection
  const [highlight, setHighlight] = React.useState<string | null>(null)
  return (
    <>
      <ListRows aria-label="Travaux" selection={ticks ? selection : undefined} highlight={highlight} onHighlightChange={setHighlight} {...props}>
        {jobs.map((job) => (
          <ListRow
            key={job.id}
            value={job.id}
            title={job.title}
            onOpen={() => onOpen(job.id)}
            meta={<ListRowMeta>{job.due}</ListRowMeta>}
            controls={
              <button type="button" onClick={onControl}>
                Statut : En production
              </button>
            }
          />
        ))}
      </ListRows>
      <output data-testid="highlight">{highlight ?? ""}</output>
      <button type="button">Après la liste</button>
    </>
  )
}

const titles = () => screen.getAllByRole("button").filter((node) => node.getAttribute("data-slot") === "list-row-title")
const rowOf = (title: string) => screen.getByText(title).closest("li")!
const key = (keyName: string, init: KeyboardEventInit = {}, target: Element = document.activeElement ?? document.body) =>
  act(() => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key: keyName, bubbles: true, cancelable: true, ...init }))
  })

afterEach(() => {
  latest = null
  document.documentElement.removeAttribute("data-single-keys")
  document.documentElement.lang = "fr-CA"
})

describe("ListRow (D-86)", () => {
  it("is a list of real buttons: the title names the row, the meta and the controls describe it, the check names the row", () => {
    render(<Queue />)
    const list = screen.getByRole("list", { name: "Travaux" })
    expect(within(list).getAllByRole("listitem")).toHaveLength(4)
    const first = titles()[0]
    expect(first).toHaveAccessibleName("24 casquettes brodées")
    expect(first).toHaveAccessibleDescription("En retard, 12 déc. Statut : En production")
    expect(screen.getByRole("checkbox", { name: "Sélectionner 24 casquettes brodées" })).toBeInTheDocument()
    expect(rowOf("24 casquettes brodées")).toHaveClass("ud-list-row")
    expect(first).toHaveClass("ud-list-row-title")
  })

  it("opens on a press on the title, and a press on a control never opens the row", async () => {
    const onOpen = vi.fn()
    const onControl = vi.fn()
    render(<Queue onOpen={onOpen} onControl={onControl} />)
    await userEvent.click(within(rowOf("48 t-shirts DTF")).getByText("Statut : En production"))
    expect(onControl).toHaveBeenCalledTimes(1)
    expect(onOpen).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole("checkbox", { name: "Sélectionner 48 t-shirts DTF" }))
    expect(onOpen).not.toHaveBeenCalled()
    expect(latest!.isSelected("J-2")).toBe(true)
    await userEvent.click(screen.getByText("48 t-shirts DTF"))
    expect(onOpen).toHaveBeenCalledWith("J-2")
    expect(screen.getByTestId("highlight")).toHaveTextContent("J-2")
  })

  it("is one Tab stop, the highlighted row's title; the check and the controls are out of the Tab order", async () => {
    render(<Queue />)
    const stops = () => titles().filter((node) => node.tabIndex === 0)
    expect(stops()).toEqual([titles()[0]])
    for (const control of screen.getAllByText("Statut : En production")) expect(control).toHaveAttribute("tabindex", "-1")
    for (const check of screen.getAllByRole("checkbox")) expect(check).toHaveAttribute("tabindex", "-1")
    await userEvent.tab()
    expect(document.activeElement).toBe(titles()[0])
    await userEvent.tab()
    expect(document.activeElement).toHaveTextContent("Après la liste")
  })

  it("moves the highlight and the focus with J, K and the arrows; never ticks", () => {
    render(<Queue />)
    act(() => titles()[0].focus())
    key("j")
    expect(document.activeElement).toBe(titles()[1])
    expect(screen.getByTestId("highlight")).toHaveTextContent("J-2")
    expect(rowOf("48 t-shirts DTF")).toHaveAttribute("data-highlighted")
    key("ArrowDown")
    expect(document.activeElement).toBe(titles()[2])
    key("k")
    key("ArrowUp")
    expect(document.activeElement).toBe(titles()[0])
    key("End")
    expect(document.activeElement).toBe(titles()[3])
    key("Home")
    expect(document.activeElement).toBe(titles()[0])
    expect(latest!.count).toBe(0)
    expect(titles().filter((node) => node.tabIndex === 0)).toEqual([titles()[0]])
  })

  it("ticks with X and Space, ranges with Shift+X and Shift+J, ticks the page with Ctrl+A", () => {
    render(<Queue />)
    act(() => titles()[0].focus())
    key("x")
    expect(latest!.selectedIds).toEqual(["J-1"])
    key("j")
    key("j")
    key("x", { shiftKey: true })
    expect(latest!.selectedIds).toEqual(["J-1", "J-2", "J-3"])
    key(" ")
    expect(latest!.selectedIds).toEqual(["J-1", "J-2"])
    key("j", { shiftKey: true })
    expect(latest!.isSelected("J-4")).toBe(false)
    act(() => latest!.clear())
    key("a", { ctrlKey: true })
    expect(latest!.count).toBe(4)
  })

  it("ranges with Shift+click and toggles with Ctrl+click, without opening", () => {
    const onOpen = vi.fn()
    render(<Queue onOpen={onOpen} />)
    fireEvent.click(screen.getByRole("checkbox", { name: "Sélectionner 24 casquettes brodées" }))
    fireEvent.click(screen.getByText("60 tuques"), { shiftKey: true })
    expect(latest!.selectedIds).toEqual(["J-1", "J-2", "J-3"])
    fireEvent.click(screen.getByText("48 t-shirts DTF"), { ctrlKey: true })
    expect(latest!.selectedIds).toEqual(["J-1", "J-3"])
    expect(onOpen).not.toHaveBeenCalled()
    // The Ctrl+click made J-2 the anchor, unticked: a Shift tick from it gives the range its state.
    fireEvent.click(screen.getByRole("checkbox", { name: "Sélectionner 36 cotons ouatés" }), { shiftKey: true })
    expect(latest!.selectedIds).toEqual(["J-1"])
  })

  it("Escape takes the page's step first (its peek), then clears the ticks, one per press", () => {
    let peek = true
    const onEscape = vi.fn(() => {
      if (!peek) return false
      peek = false
      return true
    })
    render(<Queue onEscape={onEscape} />)
    act(() => titles()[0].focus())
    key("x")
    key("Escape")
    expect(onEscape).toHaveBeenCalledTimes(1)
    expect(latest!.count).toBe(1)
    key("Escape")
    expect(latest!.count).toBe(0)
  })

  it("stands its letter keys down with single keys off; the arrows still move", () => {
    render(<Queue />)
    act(() => titles()[0].focus())
    document.documentElement.setAttribute("data-single-keys", "off")
    key("j")
    key("x")
    expect(document.activeElement).toBe(titles()[0])
    expect(latest!.count).toBe(0)
    key("ArrowDown")
    expect(document.activeElement).toBe(titles()[1])
  })

  it("moves the highlight to the next row when the highlighted one leaves, else the previous", () => {
    const { rerender } = render(<Queue />)
    act(() => titles()[1].focus())
    expect(screen.getByTestId("highlight")).toHaveTextContent("J-2")
    rerender(<Queue jobs={JOBS.filter((job) => job.id !== "J-2")} />)
    expect(screen.getByTestId("highlight")).toHaveTextContent("J-3")
    // J-3 and every row after it leave: the previous row takes the highlight.
    rerender(<Queue jobs={JOBS.filter((job) => job.id === "J-1")} />)
    expect(screen.getByTestId("highlight")).toHaveTextContent("J-1")
  })

  it("says the count once per change in a polite region", () => {
    render(<Queue />)
    act(() => titles()[0].focus())
    const status = within(screen.getByRole("list", { name: "Travaux" }).parentElement!).getByRole("status")
    expect(status).toHaveTextContent("")
    key("x")
    expect(status).toHaveTextContent("1 sélectionnée")
    key("j")
    key("x")
    expect(status).toHaveTextContent("2 sélectionnées")
    key("Escape")
    expect(status).toHaveTextContent("Sélection effacée")
  })

  it("makes the check the Tab stop with tabStop='check' (the task tool); Enter on it opens the row", () => {
    const onOpen = vi.fn()
    render(<Queue tabStop="check" onOpen={onOpen} />)
    const checks = screen.getAllByRole("checkbox")
    expect(checks.filter((node) => node.tabIndex === 0)).toEqual([checks[0]])
    expect(titles().every((node) => node.tabIndex === -1)).toBe(true)
    act(() => checks[0].focus())
    key("ArrowDown")
    expect(document.activeElement).toBe(checks[1])
    key("Enter")
    expect(onOpen).toHaveBeenCalledWith("J-2")
  })

  // Δ-179 (the wave 3 skeptic's finding 1): a tick never moves the highlight, nor the peek that follows it.
  it("a press on a check, a Shift+click and a Ctrl+click tick without moving the highlight", async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    render(<Queue onOpen={onOpen} />)
    await user.click(screen.getByText("24 casquettes brodées"))
    expect(onOpen).toHaveBeenCalledWith("J-1")
    expect(screen.getByTestId("highlight")).toHaveTextContent("J-1")
    await user.click(screen.getByRole("checkbox", { name: "Sélectionner 60 tuques" }))
    expect(latest!.selectedIds).toEqual(["J-3"])
    expect(screen.getByTestId("highlight")).toHaveTextContent("J-1")
    await user.keyboard("{Shift>}")
    await user.click(screen.getByText("36 cotons ouatés"))
    await user.keyboard("{/Shift}")
    expect(latest!.selectedIds).toEqual(["J-3", "J-4"])
    await user.keyboard("{Control>}")
    await user.click(screen.getByText("48 t-shirts DTF"))
    await user.keyboard("{/Control}")
    expect(latest!.selectedIds).toEqual(["J-2", "J-3", "J-4"])
    expect(screen.getByTestId("highlight")).toHaveTextContent("J-1")
    expect(rowOf("24 casquettes brodées")).toHaveAttribute("data-highlighted")
    expect(onOpen).toHaveBeenCalledTimes(1)
  })

  it("tabStop='check': Tab onto the first check highlights its row, so the first J moves to the second", async () => {
    render(<Queue tabStop="check" />)
    await userEvent.tab()
    const checks = screen.getAllByRole("checkbox")
    expect(document.activeElement).toBe(checks[0])
    expect(screen.getByTestId("highlight")).toHaveTextContent("J-1")
    key("j")
    expect(document.activeElement).toBe(checks[1])
    expect(screen.getByTestId("highlight")).toHaveTextContent("J-2")
  })

  it("a custom check (the task tool's TaskCheck) takes the highlight from Tab but not from a press", async () => {
    const user = userEvent.setup()
    function Tasks() {
      const [highlight, setHighlight] = React.useState<string | null>(null)
      const [done, setDone] = React.useState<string[]>([])
      return (
        <>
          <ListRows aria-label="Tâches" tabStop="check" keys="list" highlight={highlight} onHighlightChange={setHighlight}>
            {JOBS.map((job) => (
              <ListRow
                key={job.id}
                value={job.id}
                title={job.title}
                onOpen={() => undefined}
                check={({ tabIndex }) => (
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={done.includes(job.id)}
                    aria-label={`Terminer ${job.title}`}
                    tabIndex={tabIndex}
                    onClick={() => setDone((list) => (list.includes(job.id) ? list.filter((id) => id !== job.id) : [...list, job.id]))}
                  />
                )}
              />
            ))}
          </ListRows>
          <output data-testid="highlight">{highlight ?? ""}</output>
        </>
      )
    }
    render(<Tasks />)
    await user.tab()
    const checks = screen.getAllByRole("checkbox")
    expect(document.activeElement).toBe(checks[0])
    expect(screen.getByTestId("highlight")).toHaveTextContent("J-1")
    key("j")
    expect(document.activeElement).toBe(checks[1])
    expect(screen.getByTestId("highlight")).toHaveTextContent("J-2")
    await user.click(checks[3])
    expect(checks[3]).toHaveAttribute("aria-checked", "true")
    expect(screen.getByTestId("highlight")).toHaveTextContent("J-2")
  })

  it("opens a link title as a link; Ctrl+click on it keeps the browser's new tab", () => {
    function Links() {
      const selection = useSelection({ ids: ["J-1"] })
      latest = selection
      return (
        <ListRows aria-label="Commandes" selection={selection}>
          <ListRow value="J-1" title="Commande 1042" href="#c1042" />
        </ListRows>
      )
    }
    render(<Links />)
    const link = screen.getByRole("link", { name: "Commande 1042" })
    expect(link).toHaveAttribute("href", "#c1042")
    const event = new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true })
    act(() => {
      link.dispatchEvent(event)
    })
    expect(event.defaultPrevented).toBe(false)
    expect(latest!.count).toBe(0)
  })

  it("groups: the heading folds its rows, sits in the J and K order, and T folds the highlighted row's group", () => {
    function Grouped() {
      const [open, setOpen] = React.useState({ a: true, b: true })
      const shown = [...(open.a ? ["J-1", "J-2"] : []), ...(open.b ? ["J-3"] : [])]
      const selection = useSelection({ ids: shown })
      return (
        <ListRows aria-label="Travaux" grouped selection={selection}>
          <ListRowGroup value="g-a" label="En production" count={2} open={open.a} onOpenChange={(next) => setOpen((prev) => ({ ...prev, a: next }))}>
            <ListRow value="J-1" title="24 casquettes brodées" onOpen={() => undefined} />
            <ListRow value="J-2" title="48 t-shirts DTF" onOpen={() => undefined} />
          </ListRowGroup>
          <ListRowGroup value="g-b" label="Prêt" count={1} open={open.b} onOpenChange={(next) => setOpen((prev) => ({ ...prev, b: next }))}>
            <ListRow value="J-3" title="60 tuques" onOpen={() => undefined} />
          </ListRowGroup>
        </ListRows>
      )
    }
    render(<Grouped />)
    const toggle = screen.getByRole("button", { name: /En production/ })
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    expect(toggle).toHaveAttribute("tabindex", "0")
    expect(screen.getByRole("list", { name: /En production/ })).toBeInTheDocument()
    act(() => toggle.focus())
    key("j")
    expect(document.activeElement).toHaveTextContent("24 casquettes brodées")
    key("t")
    expect(toggle).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByText("24 casquettes brodées")).toBeNull()
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute("aria-expanded", "true")
  })
})

// v5.1.0 (Δ-262, list-row-router-link, ban 17): with a router, the title is the router's link, so an
// open never reloads the page. linkAs gets every prop the plain <a> title gets, and its ref.
describe("ListRow linkAs (list-row-router-link, Δ-262)", () => {
  const FakeLink = React.forwardRef<HTMLAnchorElement, ListRowLinkProps>((props, ref) => <a ref={ref} data-router="" {...props} />)
  FakeLink.displayName = "FakeLink"

  function RouterRows({ onNavigate }: { onNavigate?: (href: string) => void }) {
    const selection = useSelection({ ids: ["J-1", "J-2"] })
    latest = selection
    const Link = React.useMemo(
      () =>
        React.forwardRef<HTMLAnchorElement, ListRowLinkProps>(({ onClick, ...props }, ref) => (
          <FakeLink
            ref={ref}
            {...props}
            onClick={(event) => {
              onClick?.(event)
              if (event.defaultPrevented || event.ctrlKey || event.metaKey) return
              event.preventDefault()
              onNavigate?.(props.href)
            }}
          />
        )),
      [onNavigate],
    )
    return (
      <ListRows aria-label="Travaux" selection={selection}>
        <ListRow value="J-1" title="24 casquettes brodées" href="/jobs/J-1" linkAs={Link} meta={<ListRowMeta>Pour le 18 déc.</ListRowMeta>} />
        <ListRow value="J-2" title="48 t-shirts DTF" href="/jobs/J-2" linkAs={Link} />
      </ListRows>
    )
  }

  it("renders the router's link with the title's href, focus and keys (list-row-router-link, ban 17, Δ-262)", async () => {
    const onNavigate = vi.fn()
    render(<RouterRows onNavigate={onNavigate} />)
    const first = screen.getByRole("link", { name: /24 casquettes/ })
    expect(first).toHaveAttribute("data-router")
    expect(first).toHaveAttribute("href", "/jobs/J-1")
    expect(first).toHaveAttribute("tabindex", "0")
    expect(first).toHaveAttribute("data-slot", "list-row-title")
    expect(first).toHaveClass("ud-list-row-title")
    expect(first).toHaveAccessibleDescription("Pour le 18 déc.")
    // J moves the focus to the second row's link, which is the router's too.
    act(() => first.focus())
    key("j")
    const second = screen.getByRole("link", { name: /48 t-shirts/ })
    expect(document.activeElement).toBe(second)
    expect(second).toHaveAttribute("data-router")
    // Ctrl+click on a link title ticks nothing (the browser's new tab); a plain click goes through the router.
    fireEvent.click(second, { ctrlKey: true })
    expect(latest!.count).toBe(0)
    await userEvent.click(first)
    expect(onNavigate).toHaveBeenCalledWith("/jobs/J-1")
  })

  it("is read only with href: an onOpen row keeps its button", () => {
    render(
      <ListRows aria-label="Travaux">
        <ListRow value="J-1" title="24 casquettes brodées" onOpen={() => undefined} linkAs={FakeLink} />
      </ListRows>,
    )
    expect(screen.getByRole("button", { name: "24 casquettes brodées" })).not.toHaveAttribute("data-router")
  })
})

// v5.1.0 (Δ-263, row-unselectable-reason): a row a bulk action cannot apply to (an unpaid line) says
// why beside its disabled check, and still opens. The caller leaves its id out of useSelection's ids,
// so Ctrl+A, Shift ranges and "Select all 312" skip it.
describe("A row that cannot be ticked (row-unselectable-reason, Δ-263)", () => {
  function Unpaid({ onOpen = () => undefined, ...props }: { onOpen?: (id: string) => void } & Partial<ListRowsProps>) {
    const selection = useSelection({ ids: JOBS.filter((job) => job.id !== "J-2").map((job) => job.id) })
    latest = selection
    const [highlight, setHighlight] = React.useState<string | null>(null)
    return (
      <ListRows aria-label="Travaux" selection={selection} highlight={highlight} onHighlightChange={setHighlight} {...props}>
        {JOBS.map((job) => (
          <ListRow
            key={job.id}
            value={job.id}
            title={job.title}
            onOpen={() => onOpen(job.id)}
            meta={<ListRowMeta>{job.due}</ListRowMeta>}
            unselectable={job.id === "J-2" ? "Non payée" : undefined}
          />
        ))}
      </ListRows>
    )
  }
  const status = () => within(screen.getByRole("list", { name: "Travaux" }).parentElement!).getByRole("status")

  it("disables its check, describes it by the reason, and its title still opens", async () => {
    const onOpen = vi.fn()
    render(<Unpaid onOpen={onOpen} />)
    const check = screen.getByRole("checkbox", { name: "Sélectionner 48 t-shirts DTF" })
    expect(check).toHaveAttribute("data-disabled")
    expect(check).toHaveAccessibleDescription("Non payée")
    const reason = rowOf("48 t-shirts DTF").querySelector('[data-slot="list-row-unselectable"]')
    expect(reason).toHaveClass("ud-list-row-unselectable")
    expect(reason).toHaveTextContent("Non payée")
    expect(rowOf("48 t-shirts DTF")).toHaveAttribute("data-unselectable")
    // The other rows' checks are as they were.
    expect(screen.getByRole("checkbox", { name: "Sélectionner 60 tuques" })).not.toHaveAttribute("data-disabled")
    expect(rowOf("60 tuques").querySelector('[data-slot="list-row-unselectable"]')).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: /48 t-shirts DTF/ }))
    expect(onOpen).toHaveBeenCalledWith("J-2")
  })

  it("X, Space and a tap in selection mode tick nothing and say the reason", () => {
    render(<Unpaid defaultSelecting />)
    act(() => titles()[1].focus())
    key("x")
    expect(latest!.count).toBe(0)
    expect(status()).toHaveTextContent("Non payée")
    key(" ")
    key("x", { shiftKey: true })
    expect(latest!.count).toBe(0)
    // A Ctrl or Shift press on its title ticks nothing either.
    fireEvent.click(titles()[1], { ctrlKey: true })
    fireEvent.click(titles()[1], { shiftKey: true })
    expect(latest!.count).toBe(0)
    // In selection mode a tap toggles a row; on this one it ticks nothing and says why.
    fireEvent.click(titles()[0], { detail: 1 })
    expect(latest!.selectedIds).toEqual(["J-1"])
    fireEvent.click(titles()[1], { detail: 1 })
    expect(latest!.selectedIds).toEqual(["J-1"])
    expect(status()).toHaveTextContent("Non payée")
  })

  it("Shift+J ranges over the rows that can be ticked and steps over this one", () => {
    render(<Unpaid />)
    act(() => titles()[0].focus())
    key("x")
    key("j", { shiftKey: true })
    expect(document.activeElement).toBe(titles()[1])
    expect(latest!.isSelected("J-2")).toBe(false)
    expect(latest!.count).toBe(1)
    key("j", { shiftKey: true })
    expect(latest!.selectedIds).toEqual(["J-1", "J-3"])
    expect(latest!.isSelected("J-2")).toBe(false)
    expect(latest!.count).toBe(2)
  })

  // The final review: with tabStop="check" its Tab stop was its disabled check, which takes no focus, so
  // J or K onto it left the focus behind and the list had no Tab stop. Its title takes both instead.
  it("with tabStop='check', J onto it focuses its title, the list's one Tab stop, and Tab comes back to it (Δ-263)", async () => {
    const user = userEvent.setup()
    render(
      <>
        <Unpaid tabStop="check" />
        <button type="button">Après la liste</button>
      </>,
    )
    await user.tab()
    const checks = screen.getAllByRole("checkbox")
    expect(document.activeElement).toBe(checks[0])
    key("j")
    const title = titles()[1]
    expect(document.activeElement).toBe(title)
    expect(title).toHaveAttribute("tabindex", "0")
    expect(checks[1]).toHaveAttribute("tabindex", "-1")
    expect([...document.querySelectorAll('[data-slot="list-rows"] [tabindex="0"]')]).toEqual([title])
    await user.tab()
    expect(screen.getByRole("button", { name: "Après la liste" })).toHaveFocus()
    await user.tab({ shift: true })
    expect(document.activeElement).toBe(title)
    // The next row's check is its Tab stop again.
    key("j")
    expect(document.activeElement).toBe(checks[2])
    expect(title).toHaveAttribute("tabindex", "-1")
  })

  it("Ctrl+A ticks every other row when its id is left out of useSelection's ids", () => {
    render(<Unpaid />)
    act(() => titles()[0].focus())
    key("a", { ctrlKey: true })
    expect(latest!.selectedIds).toEqual(["J-1", "J-3", "J-4"])
    expect(screen.getByRole("checkbox", { name: "Sélectionner 48 t-shirts DTF" })).not.toBeChecked()
  })

  it("a long press on it ticks nothing and does not enter selection mode", () => {
    vi.useFakeTimers()
    try {
      render(<Unpaid />)
      const press = (type: string) => {
        const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientX: 10, clientY: 10 })
        Object.defineProperty(event, "pointerType", { value: "touch" })
        Object.defineProperty(event, "isPrimary", { value: true })
        Object.defineProperty(event, "pointerId", { value: 1 })
        act(() => void titles()[1].dispatchEvent(event))
      }
      press("pointerdown")
      act(() => void vi.advanceTimersByTime(600))
      press("pointerup")
      expect(latest!.count).toBe(0)
      expect(document.querySelector('[data-slot="list-rows"]')).not.toHaveAttribute("data-selecting")
      expect(status()).toHaveTextContent("Non payée")
    } finally {
      vi.useRealTimers()
    }
  })
})

// v5.1.0 (Δ-264, select-all): a visible "Tout sélectionner" beside the count, once a row is ticked,
// ticks the page, as Ctrl or Cmd+A does; a page partly ticked shows it mixed.
describe("ListRowsSelectAll (select-all, Δ-264)", () => {
  function Headed({ ids = JOBS.map((job) => job.id), lang }: { ids?: string[]; lang?: "fr" | "en" }) {
    const selection = useSelection({ ids })
    latest = selection
    return (
      <div>
        <ListRowsSelectAll selection={selection} lang={lang} />
        <ListRows aria-label="Travaux" selection={selection}>
          {JOBS.filter((job) => ids.includes(job.id)).map((job) => (
            <ListRow key={job.id} value={job.id} title={job.title} onOpen={() => undefined} />
          ))}
        </ListRows>
      </div>
    )
  }

  // Kaleb's answer to v510-select-all, 2026-12-18: "once-ticked", "Shown only once a row is ticked,
  // beside the count". Nothing ticked, nothing drawn; the first tick shows it, mixed.
  it("shows only once a row is ticked (once-ticked, Kaleb 2026-12-18)", async () => {
    render(<Headed />)
    expect(screen.queryByRole("checkbox", { name: "Tout sélectionner" })).toBeNull()
    await userEvent.click(screen.getByRole("checkbox", { name: "Sélectionner 48 t-shirts DTF" }))
    const all = screen.getByRole("checkbox", { name: "Tout sélectionner" })
    expect(all).toHaveAttribute("aria-checked", "mixed")
  })

  it("ticks the page, shows some as mixed, and clears the page", async () => {
    render(<Headed />)
    await userEvent.click(screen.getByRole("checkbox", { name: "Sélectionner 48 t-shirts DTF" }))
    const all = screen.getByRole("checkbox", { name: "Tout sélectionner" })
    expect(all).toHaveAttribute("aria-checked", "mixed")
    await userEvent.click(all)
    expect(latest!.page).toBe("all")
    expect(all).toBeChecked()
    await userEvent.click(screen.getByRole("checkbox", { name: "Sélectionner 48 t-shirts DTF" }))
    expect(latest!.page).toBe("some")
    expect(all).toHaveAttribute("aria-checked", "mixed")
    await userEvent.click(all)
    expect(latest!.page).toBe("all")
    await userEvent.click(all)
    expect(latest!.page).toBe("none")
    // Cleared from the box itself, it stays while it holds the focus, so the focus is not lost; it
    // goes when the focus leaves it.
    expect(all).toHaveFocus()
    expect(all).not.toBeChecked()
    await userEvent.tab()
    expect(screen.queryByRole("checkbox", { name: "Tout sélectionner" })).toBeNull()
  })

  it("its visible label presses it, as the box does", async () => {
    render(<Headed />)
    await userEvent.click(screen.getByRole("checkbox", { name: "Sélectionner 48 t-shirts DTF" }))
    await userEvent.click(screen.getByText("Tout sélectionner"))
    expect(latest!.page).toBe("all")
  })

  it("says Select all in English, and with no rows nothing is drawn", async () => {
    const { unmount } = render(<Headed lang="en" />)
    // The fixture's rows stay French; only the box takes lang.
    await userEvent.click(screen.getByRole("checkbox", { name: "Sélectionner 48 t-shirts DTF" }))
    expect(screen.getByRole("checkbox", { name: "Select all" })).not.toHaveAttribute("data-disabled")
    unmount()
    render(<Headed ids={[]} />)
    expect(screen.queryByRole("checkbox", { name: "Tout sélectionner" })).toBeNull()
  })

  // Nothing is drawn until a row is ticked, so the language of the place it sits in is read when it
  // shows, not at mount, when there is no label to read it from.
  it("takes the language of where it sits once it shows, with no lang of its own", async () => {
    render(
      <div lang="en">
        <Headed />
      </div>,
    )
    expect(screen.queryByRole("checkbox", { name: /Select all|Tout sélectionner/ })).toBeNull()
    await userEvent.click(screen.getByRole("checkbox", { name: "Select 48 t-shirts DTF" }))
    expect(screen.getByRole("checkbox", { name: "Select all" })).toBeInTheDocument()
  })

  // The final review: selectAll is optional, so a v5.0.1 words record still types; a record without it
  // takes LIST_ROW_WORDS' label.
  it("words without selectAll keep the language's label (Δ-264)", () => {
    function Unworded() {
      const selection = useSelection({ ids: ["J-1"], defaultValue: { mode: "some", ids: new Set(["J-1"]), anchor: "J-1" } })
      return <ListRowsSelectAll selection={selection} words={{ selectAll: undefined }} />
    }
    render(<Unworded />)
    expect(screen.getByRole("checkbox", { name: "Tout sélectionner" })).toBeInTheDocument()
  })
})

// v5.1.0 (Δ-261, list-row-static): a row with no href and no onOpen, such as a machine with its
// switch, has nothing to open. Its title is text in the Tab order, with the same keys; no press.
describe("A row with nothing to open (list-row-static, Δ-261)", () => {
  const MACHINES = [
    { id: "m1", name: "Brother PR1050X" },
    { id: "m2", name: "Epson F2100" },
  ]
  function Machines({ onSwitch = () => undefined }: { onSwitch?: (id: string) => void }) {
    const selection = useSelection({ ids: MACHINES.map((machine) => machine.id) })
    latest = selection
    return (
      <ListRows aria-label="Machines" selection={selection}>
        {MACHINES.map((machine) => (
          <ListRow
            key={machine.id}
            value={machine.id}
            title={machine.name}
            meta={<ListRowMeta>En marche</ListRowMeta>}
            controls={
              <button type="button" onClick={() => onSwitch(machine.id)}>
                Arrêter
              </button>
            }
          />
        ))}
      </ListRows>
    )
  }

  it("draws its title as text in the Tab order, with no button and no link", () => {
    render(
      <ListRows aria-label="Machines">
        <ListRow value="m1" title="Brother PR1050X" controls={<button type="button">Arrêter</button>} />
      </ListRows>,
    )
    const title = screen.getByText("Brother PR1050X")
    expect(title.tagName).toBe("SPAN")
    expect(title).toHaveAttribute("data-slot", "list-row-title")
    expect(title).toHaveClass("ud-list-row-title")
    expect(title).toHaveAttribute("tabindex", "0")
    expect(title.closest("li")).toHaveAttribute("data-static")
    expect(screen.queryByRole("button", { name: "Brother PR1050X" })).toBeNull()
    expect(screen.queryByRole("link", { name: "Brother PR1050X" })).toBeNull()
    // Its control is described to a screen reader as a button title's is.
    expect(title).toHaveAttribute("aria-describedby")
  })

  it("Enter and O open nothing, and J and K still move the highlight", () => {
    const onSwitch = vi.fn()
    render(<Machines onSwitch={onSwitch} />)
    const [first, second] = MACHINES.map((machine) => screen.getByText(machine.name))
    act(() => first.focus())
    key("Enter")
    key("o")
    expect(onSwitch).not.toHaveBeenCalled()
    key("j")
    expect(document.activeElement).toBe(second)
    expect(second.closest("li")).toHaveAttribute("data-highlighted")
    key("k")
    expect(document.activeElement).toBe(first)
    // The ticks work as on any row: X ticks the highlighted one.
    key("x")
    expect(latest!.selectedIds).toEqual(["m1"])
  })

  it("its control works in place, and a row with a button or a link title is not static", async () => {
    const onSwitch = vi.fn()
    render(<Machines onSwitch={onSwitch} />)
    await userEvent.click(within(screen.getByText("Epson F2100").closest("li")!).getByRole("button", { name: "Arrêter" }))
    expect(onSwitch).toHaveBeenCalledWith("m2")
    render(<Queue />)
    expect(rowOf("24 casquettes brodées")).not.toHaveAttribute("data-static")
  })
})
