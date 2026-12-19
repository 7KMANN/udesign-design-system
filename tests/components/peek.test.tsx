import * as React from "react"
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { hydrateRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"

import { ListRow, ListRows } from "@/components/ui/list-row"
import { Peek, PeekBody, PeekSection, PeekTitle, usePeek, type PeekProps } from "@/components/ui/peek"
import { PEEK_WIDTH_KEY } from "@/components/ui/peek-core"
import { memoryAddress } from "@/components/ui/view-state"

// Wave 4 slice 2 (W4-11; D-96, Δ-196 to Δ-198 proposed): the Peek beside a list. Never modal: an aside
// named by its title; a press opens it and focuses the title, Enter opens it and says the title, Enter
// on the row it shows opens the page; Escape closes it and the focus goes back to the row; J and K
// carry it along; the separator's keys set a width that is kept. The browser half (the docked column,
// the floating panel at 1000, the drawer and Back at 375, a reload) is tests/e2e/peek.spec.ts.

const JOBS = [
  { id: "J-1", title: "24 casquettes brodées" },
  { id: "J-2", title: "48 t-shirts DTF" },
  { id: "J-3", title: "60 tuques" },
]

afterEach(() => {
  window.localStorage.clear()
  vi.useRealTimers()
})

type HarnessProps = { initial?: string; onOpenPage?: (id: string) => void; mode?: PeekProps["mode"]; address?: ReturnType<typeof memoryAddress> }

function Harness({ initial = "", onOpenPage, mode = "docked", address: given }: HarnessProps) {
  const address = React.useMemo(() => given ?? memoryAddress(initial), [given, initial])
  const ids = JOBS.map((job) => job.id)
  const peek = usePeek({ ids, address, onOpenPage, listId: "jobs" })
  const [highlight, setHighlight] = React.useState<string | null>(peek.item)
  const job = JOBS.find((item) => item.id === peek.item) ?? null
  return (
    <>
      <ListRows
        id="jobs"
        aria-label="Travaux"
        highlight={highlight}
        onHighlightChange={(value) => {
          setHighlight(value)
          peek.follow(value)
        }}
        onEscape={peek.escape}
      >
        {JOBS.map((item) => (
          <ListRow key={item.id} value={item.id} title={item.title} current={peek.item === item.id} onOpen={(event) => peek.openFromRow(item.id, event)} />
        ))}
      </ListRows>
      <Peek {...peek.props} open={job !== null} mode={mode} label="Travaux" lang="fr">
        {job ? (
          <PeekBody>
            <PeekTitle code={job.id}>{job.title}</PeekTitle>
            <PeekSection title="Détails">
              <p>Client exemple</p>
            </PeekSection>
          </PeekBody>
        ) : null}
      </Peek>
      <output data-testid="address">{address.read().toString()}</output>
    </>
  )
}

const title = (text: string) => screen.getByText(text, { selector: '[data-slot="list-row-title"]' })
const aside = () => document.querySelector<HTMLElement>('[data-slot="peek"]')
const frames = async () => {
  await act(async () => {
    await new Promise((resolve) => window.requestAnimationFrame(() => resolve(undefined)))
    await new Promise((resolve) => window.requestAnimationFrame(() => resolve(undefined)))
  })
}

describe("Peek: the aside (D-96)", () => {
  it("is a complementary landmark named by its title, never a dialog, with its header in French", () => {
    render(<Harness initial="?item=J-2" />)
    const peek = screen.getByRole("complementary", { name: "48 t-shirts DTF" })
    expect(peek).toBe(aside())
    expect(peek.tagName).toBe("ASIDE")
    expect(peek).toHaveAttribute("data-mode", "docked")
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(peek.querySelector('[data-slot="peek-position"]')).toHaveTextContent("2 sur 3 · Travaux")
    for (const name of ["Élément précédent", "Élément suivant", "Copier le lien", "Fermer l'aperçu"]) expect(screen.getByRole("button", { name })).toBeInTheDocument()
    // The code in mono above the title; the title an h2 that takes the focus a press gives it.
    expect(peek.querySelector('[data-slot="peek-code"]')).toHaveTextContent("J-2")
    const heading = screen.getByRole("heading", { level: 2, name: "48 t-shirts DTF" })
    expect(heading).toHaveAttribute("tabindex", "-1")
    expect(screen.getByRole("heading", { level: 3, name: "Détails" })).toBeInTheDocument()
  })

  it("has a separator to resize it, valued in px between 360 and 720, a Tab stop", () => {
    render(<Harness initial="?item=J-1" />)
    const handle = screen.getByRole("separator", { name: "Largeur de l'aperçu" })
    expect(handle).toHaveAttribute("aria-orientation", "vertical")
    expect(handle).toHaveAttribute("aria-valuemin", "360")
    expect(handle).toHaveAttribute("aria-valuemax", "720")
    expect(handle).toHaveAttribute("tabindex", "0")
  })

  it("floating keeps the aside and drops the separator", () => {
    render(<Harness initial="?item=J-1" mode="floating" />)
    expect(aside()).toHaveAttribute("data-mode", "floating")
    expect(screen.queryByRole("separator")).toBeNull()
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  it("under 768 it is a full-height Drawer, whose title is the peek's", async () => {
    render(<Harness initial="?item=J-3" mode="drawer" />)
    const dialog = await screen.findByRole("dialog", { name: "60 tuques" })
    expect(dialog).toHaveAttribute("data-size", "full")
    expect(dialog.querySelector('[data-slot="peek"]')).toHaveAttribute("data-mode", "drawer")
  })

  it("says nothing and shows nothing while closed", () => {
    render(<Harness />)
    expect(aside()).toBeNull()
    expect(screen.queryByRole("complementary")).toBeNull()
  })
})

describe("usePeek: opening, the address and the focus (D-96, Δ-197, Δ-198)", () => {
  it("a press on a row opens it, pushes ?item= and puts the focus on its title", async () => {
    const address = memoryAddress("")
    render(<Harness address={address} />)
    fireEvent.click(title("48 t-shirts DTF"), { detail: 1 })
    await frames()
    expect(address.entries).toEqual(["", "item=J-2"])
    expect(screen.getByRole("heading", { level: 2 })).toHaveFocus()
    expect(title("48 t-shirts DTF")).toHaveAttribute("aria-current", "true")
  })

  it("Enter opens it, keeps the focus on the row and says the title once; Enter again opens the page", async () => {
    const opened: string[] = []
    render(<Harness onOpenPage={(id) => opened.push(id)} />)
    const row = title("24 casquettes brodées")
    act(() => row.focus())
    fireEvent.click(row, { detail: 0 })
    await waitFor(() => expect(document.querySelector('[data-slot="peek-status"]')).toHaveTextContent("Aperçu : 24 casquettes brodées"))
    expect(row).toHaveFocus()
    expect(opened).toEqual([])
    fireEvent.click(row, { detail: 0 })
    expect(opened).toEqual(["J-1"])
    // A press on the row it shows does not open the page: only the keyboard's second Enter does.
    fireEvent.click(row, { detail: 1 })
    expect(opened).toEqual(["J-1"])
  })

  it("Escape in the list closes it, and the focus goes back to its row", async () => {
    const address = memoryAddress("")
    render(<Harness address={address} />)
    fireEvent.click(title("60 tuques"), { detail: 1 })
    await frames()
    act(() => title("60 tuques").focus())
    fireEvent.keyDown(title("60 tuques"), { key: "Escape" })
    await frames()
    expect(address.read().get("item")).toBeNull()
    // The close went back the entry the press pushed.
    expect(address.entries[0]).toBe("")
    expect(title("60 tuques")).toHaveFocus()
  })

  it("Escape inside the aside closes it and sends the focus back to the row", async () => {
    render(<Harness />)
    fireEvent.click(title("48 t-shirts DTF"), { detail: 1 })
    await frames()
    const heading = screen.getByRole("heading", { level: 2 })
    expect(heading).toHaveFocus()
    fireEvent.keyDown(heading, { key: "Escape" })
    await frames()
    expect(title("48 t-shirts DTF")).toHaveFocus()
  })

  it("Close returns the focus to the row too", async () => {
    render(<Harness />)
    fireEvent.click(title("24 casquettes brodées"), { detail: 1 })
    await frames()
    fireEvent.click(screen.getByRole("button", { name: "Fermer l'aperçu" }))
    await frames()
    expect(title("24 casquettes brodées")).toHaveFocus()
  })

  it("Previous and Next replace the item and stop at the ends", () => {
    const address = memoryAddress("?item=J-2")
    render(<Harness address={address} />)
    fireEvent.click(screen.getByRole("button", { name: "Élément suivant" }))
    expect(address.entries).toEqual(["item=J-3"])
    expect(screen.getByRole("button", { name: "Élément suivant" })).toBeDisabled()
    fireEvent.click(screen.getByRole("button", { name: "Élément précédent" }))
    fireEvent.click(screen.getByRole("button", { name: "Élément précédent" }))
    expect(address.entries).toEqual(["item=J-1"])
    expect(screen.getByRole("button", { name: "Élément précédent" })).toBeDisabled()
  })

  it("follows J and K while it shows, with no new entry", async () => {
    const address = memoryAddress("?item=J-1")
    render(<Harness address={address} />)
    act(() => title("24 casquettes brodées").focus())
    fireEvent.keyDown(title("24 casquettes brodées"), { key: "j" })
    await waitFor(() => expect(address.read().get("item")).toBe("J-2"))
    expect(address.entries).toHaveLength(1)
    expect(screen.getByRole("complementary", { name: "48 t-shirts DTF" })).toBeInTheDocument()
  })

  it("Back closes it", async () => {
    const address = memoryAddress("")
    render(<Harness address={address} />)
    fireEvent.click(title("60 tuques"), { detail: 1 })
    expect(aside()).not.toBeNull()
    act(() => address.back())
    await waitFor(() => expect(screen.queryByRole("complementary")).toBeNull())
  })
})

describe("the width (D-96)", () => {
  it("the arrows step it by 16 and 64, Home and End bound it, Enter resets it; ud-peek-width keeps it", () => {
    render(<Harness initial="?item=J-1" />)
    const handle = screen.getByRole("separator")
    // jsdom lays nothing out: no default width, so the steps start from the 360 floor.
    fireEvent.keyDown(handle, { key: "ArrowLeft" })
    expect(handle).toHaveAttribute("aria-valuenow", "376")
    expect(window.localStorage.getItem(PEEK_WIDTH_KEY)).toBe("376")
    fireEvent.keyDown(handle, { key: "ArrowLeft", shiftKey: true })
    expect(handle).toHaveAttribute("aria-valuenow", "440")
    expect(aside()!.style.width).toBe("440px")
    fireEvent.keyDown(handle, { key: "End" })
    expect(handle).toHaveAttribute("aria-valuenow", "720")
    fireEvent.keyDown(handle, { key: "Home" })
    expect(handle).toHaveAttribute("aria-valuenow", "360")
    fireEvent.keyDown(handle, { key: "Enter" })
    expect(window.localStorage.getItem(PEEK_WIDTH_KEY)).toBeNull()
    // The default is the token, held to the 360 floor (presentation's 20rem would crowd the header).
    expect(aside()!.style.width).toBe("max(360px, var(--peek-width, 20rem))")
  })

  it("reads the kept width back", async () => {
    window.localStorage.setItem(PEEK_WIDTH_KEY, "500")
    render(<Harness initial="?item=J-1" />)
    await waitFor(() => expect(aside()!.style.width).toBe("500px"))
  })

  it("a given width wins and is not stored", () => {
    const changes: (number | null)[] = []
    render(
      <Peek open onClose={() => undefined} mode="docked" width={600} onWidthChange={(next) => changes.push(next)} lang="en">
        <PeekTitle>One job</PeekTitle>
      </Peek>,
    )
    const handle = screen.getByRole("separator", { name: "Preview width" })
    fireEvent.keyDown(handle, { key: "ArrowRight" })
    expect(changes).toEqual([584])
    expect(window.localStorage.getItem(PEEK_WIDTH_KEY)).toBeNull()
  })
})

describe("the header's actions", () => {
  it("Open the page is a link with href, a button with onOpenPage; link={null} hides Copy link; more sits before Close", () => {
    const { rerender } = render(
      <Peek open onClose={() => undefined} mode="docked" href="/jobs/J-1" link={null} more={<button type="button">Plus</button>} lang="en">
        <PeekTitle>One job</PeekTitle>
      </Peek>,
    )
    expect(screen.getByRole("link", { name: "Open the page" })).toHaveAttribute("href", "/jobs/J-1")
    expect(screen.queryByRole("button", { name: "Copy link" })).toBeNull()
    const buttons = [...document.querySelectorAll('[data-slot="peek-header"] button')].map((node) => node.textContent || node.getAttribute("aria-label"))
    expect(buttons.slice(-2)).toEqual(["Plus", "Close the preview"])
    const opened = vi.fn()
    rerender(
      <Peek open onClose={() => undefined} mode="docked" onOpenPage={opened} lang="en">
        <PeekTitle>One job</PeekTitle>
      </Peek>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Open the page" }))
    expect(opened).toHaveBeenCalledTimes(1)
    expect(screen.getByRole("button", { name: "Copy link" })).toBeInTheDocument()
  })
})

// v5.1.0 (Δ-265, peek-two-lists): two lists on one page share one peek, one usePeek above both with
// listId naming both. One hook means one history entry: a row of the second list opened while the
// first's shows replaces it, so one Back closes the peek and no history.back() races a push.
describe("one peek for two lists (peek-two-lists, Δ-265)", () => {
  const LIST_A = [
    { id: "A-1", title: "24 casquettes brodées" },
    { id: "A-2", title: "48 t-shirts DTF" },
  ]
  const LIST_B = [{ id: "B-1", title: "Brodeuse Brother PR1050X" }]

  function TwoLists({ address }: { address: ReturnType<typeof memoryAddress> }) {
    const peek = usePeek({ ids: [...LIST_A, ...LIST_B].map((row) => row.id), address, listId: ["list-a", "list-b"] })
    const shown = [...LIST_A, ...LIST_B].find((row) => row.id === peek.item) ?? null
    const list = (id: string, label: string, rows: typeof LIST_A) => (
      <ListRows id={id} aria-label={label} onEscape={peek.escape}>
        {rows.map((row) => (
          <ListRow key={row.id} value={row.id} title={row.title} current={peek.item === row.id} onOpen={(event) => peek.openFromRow(row.id, event)} />
        ))}
      </ListRows>
    )
    return (
      <>
        {/* Another list on the page, not the peek's, holds a row of the same value first: the title is
            looked up in the peek's lists only. */}
        <ListRows id="recent" aria-label="Récents" keys="none">
          <ListRow value="B-1" title="Brodeuse (récents)" />
        </ListRows>
        {list("list-a", "Travaux", LIST_A)}
        {list("list-b", "Machines", LIST_B)}
        <Peek {...peek.props} open={shown !== null} mode="docked" label="Aperçu" lang="fr">
          {shown ? (
            <PeekBody>
              <PeekTitle code={shown.id}>{shown.title}</PeekTitle>
            </PeekBody>
          ) : null}
        </Peek>
      </>
    )
  }

  it("opening a row of the second list while the first's row shows replaces the entry, and one Back closes the peek", async () => {
    const address = memoryAddress("")
    render(<TwoLists address={address} />)
    fireEvent.click(title("24 casquettes brodées"), { detail: 1 })
    await frames()
    expect(address.entries).toEqual(["", "item=A-1"])
    fireEvent.click(title("Brodeuse Brother PR1050X"), { detail: 1 })
    await frames()
    // Still two entries: the switch replaced the peek's own.
    expect(address.entries).toEqual(["", "item=B-1"])
    expect(screen.getByRole("complementary", { name: "Brodeuse Brother PR1050X" })).toBeInTheDocument()
    act(() => address.back())
    expect(address.read().get("item")).toBeNull()
    await waitFor(() => expect(screen.queryByRole("complementary")).toBeNull())
  })

  it("Escape gives the focus back to the open row's title in whichever list holds it", async () => {
    render(<TwoLists address={memoryAddress("")} />)
    fireEvent.click(title("Brodeuse Brother PR1050X"), { detail: 1 })
    await frames()
    const heading = screen.getByRole("heading", { level: 2 })
    expect(heading).toHaveFocus()
    fireEvent.keyDown(heading, { key: "Escape" })
    await frames()
    const inListB = document.getElementById("list-b")!.querySelector('[data-value="B-1"] [data-slot="list-row-title"]')
    expect(document.activeElement).toBe(inListB)
    // The first list's rows are found too.
    fireEvent.click(title("48 t-shirts DTF"), { detail: 1 })
    await frames()
    fireEvent.keyDown(screen.getByRole("heading", { level: 2 }), { key: "Escape" })
    await frames()
    expect(title("48 t-shirts DTF")).toHaveFocus()
  })
})

// v5.1.0 review (ECH-527): a row that leaves the list moves the peek to a neighbour still in it; with
// none left, or for an item that was never in the list, the peek closes instead of showing a missing
// item. A list still empty (loading) keeps an item from the address until its rows arrive.
describe("an item the list does not hold (usePeek, ECH-527)", () => {
  function Changing({ ids, address }: { ids: string[]; address: ReturnType<typeof memoryAddress> }) {
    const peek = usePeek({ ids, address, listId: "jobs" })
    return <output data-testid="item">{peek.item ?? "none"}</output>
  }
  const shown = () => screen.getByTestId("item").textContent

  it("a row that leaves still steps to its neighbour", () => {
    const address = memoryAddress("?item=J-2")
    const { rerender } = render(<Changing ids={["J-1", "J-2", "J-3"]} address={address} />)
    rerender(<Changing ids={["J-1", "J-3"]} address={address} />)
    expect(shown()).toBe("J-3")
  })

  it("closes when the open row leaves and none of its old neighbours is left", () => {
    const address = memoryAddress("?item=J-2")
    const { rerender } = render(<Changing ids={["J-1", "J-2", "J-3"]} address={address} />)
    expect(shown()).toBe("J-2")
    rerender(<Changing ids={["J-7", "J-8"]} address={address} />)
    expect(shown()).toBe("none")
    expect(address.read().get("item")).toBeNull()
  })

  it("closes an item that was never in the list", () => {
    const address = memoryAddress("?item=J-9")
    render(<Changing ids={["J-1", "J-2", "J-3"]} address={address} />)
    expect(shown()).toBe("none")
    expect(address.read().get("item")).toBeNull()
  })

  it("keeps an item from the address while the list is empty, and keeps it when its row arrives", () => {
    const address = memoryAddress("?item=J-9")
    const { rerender } = render(<Changing ids={[]} address={address} />)
    expect(shown()).toBe("J-9")
    rerender(<Changing ids={["J-9", "J-1"]} address={address} />)
    expect(shown()).toBe("J-9")
  })

  it("closes an item from the address when the rows arrive without it", () => {
    const address = memoryAddress("?item=J-9")
    const { rerender } = render(<Changing ids={[]} address={address} />)
    expect(shown()).toBe("J-9")
    rerender(<Changing ids={["J-1"]} address={address} />)
    expect(shown()).toBe("none")
  })

  // The v5.1.0 fix batch's review: a list the server reads for the address lands after Back or Forward
  // has moved the address. The item that came back with the address waits for that list; it is not
  // closed against the list still in hand, which would also take it out of the entry Back returned to.
  // A caller that writes its ids inline passes a new array of the same rows each render: still waiting.
  it("after Back, an item the list in hand does not hold waits for the list read for it", () => {
    const address = memoryAddress("?item=W-1")
    address.write(new URLSearchParams("status=done"), "push")
    const { rerender } = render(<Changing ids={["W-7", "W-8"]} address={address} />)
    expect(shown()).toBe("none")
    act(() => address.back())
    expect(shown()).toBe("W-1")
    rerender(<Changing ids={["W-7", "W-8"]} address={address} />)
    expect(shown()).toBe("W-1")
    expect(address.read().get("item")).toBe("W-1")
    rerender(<Changing ids={["W-1", "W-2"]} address={address} />)
    expect(shown()).toBe("W-1")
  })

  it("after Back, closes the item once the list read for it lands without it", () => {
    const address = memoryAddress("?item=W-1")
    address.write(new URLSearchParams("status=done"), "push")
    const { rerender } = render(<Changing ids={["W-7", "W-8"]} address={address} />)
    act(() => address.back())
    expect(shown()).toBe("W-1")
    rerender(<Changing ids={["W-2", "W-3"]} address={address} />)
    expect(shown()).toBe("none")
    expect(address.read().get("item")).toBeNull()
  })

  // v5.2.0 (GlobalVision, on v5.1.0): a page the server rendered. Hydration reads the server's snapshot,
  // which holds no item, so the hook's first render has none, and the address's item comes on the
  // render after. The first check waits for that item, instead of being spent on the render with none.
  describe("on a page the server rendered", () => {
    let host: HTMLDivElement | null = null
    let root: Root | null = null
    afterEach(() => {
      act(() => root?.unmount())
      host?.remove()
      host = root = null
    })
    /** Renders on the server (no item), then hydrates against the address the browser has. */
    function hydrate(ids: string[], address: ReturnType<typeof memoryAddress>) {
      host = document.createElement("div")
      host.innerHTML = renderToString(<Changing ids={ids} address={memoryAddress()} />)
      document.body.appendChild(host)
      expect(host.textContent).toBe("none")
      act(() => {
        root = hydrateRoot(host!, <Changing ids={ids} address={address} />)
      })
      return (next: string[]) => act(() => root!.render(<Changing ids={next} address={address} />))
    }

    it("closes an item from the address the list never held", () => {
      const address = memoryAddress("?item=J-9")
      hydrate(["J-1", "J-2"], address)
      expect(shown()).toBe("none")
      expect(address.read().get("item")).toBeNull()
    })

    it("keeps an item from the address the list holds", () => {
      const address = memoryAddress("?item=J-2")
      const rerender = hydrate(["J-1", "J-2"], address)
      expect(shown()).toBe("J-2")
      rerender(["J-1", "J-2"])
      expect(shown()).toBe("J-2")
    })

    it("keeps an item while the list is empty, and closes it when the rows arrive without it", () => {
      const address = memoryAddress("?item=J-9")
      const rerender = hydrate([], address)
      expect(shown()).toBe("J-9")
      rerender(["J-1"])
      expect(shown()).toBe("none")
    })

    it("an address with no item spends the first check: after Back, an item waits for the list read for it", () => {
      const address = memoryAddress("?item=W-1")
      address.write(new URLSearchParams("status=done"), "push")
      const rerender = hydrate(["W-7", "W-8"], address)
      expect(shown()).toBe("none")
      act(() => address.back())
      expect(shown()).toBe("W-1")
      rerender(["W-7", "W-8"])
      expect(shown()).toBe("W-1")
      rerender(["W-1", "W-2"])
      expect(shown()).toBe("W-1")
    })
  })
})

// v5.2.0 (P-13, Q-10): the header's bottom edge. Docked beside a list, the header band carries the
// header divider, so the line under the list's tabs runs on across the seam. In the drawer the header
// sticks over the body: it draws an edge only once the body has scrolled under it (a sentinel above
// the header, watched in the drawer's scroll box), never at rest, so text is not sliced by an invisible
// line. Floating, it sits over the list with no seam to meet: no edge.
describe("the header's edge (v5.2.0, P-13, Q-10)", () => {
  const header = () => document.querySelector<HTMLElement>('[data-slot="peek-header"]')!

  it("docked, the header draws the header divider under it; floating, none", () => {
    const { unmount } = render(<Harness initial="?item=J-1" mode="docked" />)
    expect(header().className).toMatch(/border-b(\s|$)/)
    expect(header().className).toContain("border-[var(--header-divider)]")
    unmount()
    render(<Harness initial="?item=J-1" mode="floating" />)
    expect(header().className).not.toMatch(/border-b(\s|$)/)
  })

  it("in the drawer, the edge shows once the body scrolls under the header, and goes at the top", async () => {
    const observers: { callback: IntersectionObserverCallback; options?: IntersectionObserverInit; targets: Element[]; disconnected: boolean }[] = []
    class FakeObserver {
      record: (typeof observers)[number]
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        this.record = { callback, options, targets: [], disconnected: false }
        observers.push(this.record)
      }
      observe(target: Element) {
        this.record.targets.push(target)
      }
      unobserve() {}
      disconnect() {
        this.record.disconnected = true
      }
      takeRecords() {
        return []
      }
    }
    vi.stubGlobal("IntersectionObserver", FakeObserver)
    try {
      render(<Harness initial="?item=J-3" mode="drawer" />)
      await screen.findByRole("dialog", { name: "60 tuques" })
      await frames()
      const watching = observers.find((observer) => observer.targets.some((target) => target.getAttribute("data-slot") === "peek-sentinel"))
      expect(watching, "a sentinel is watched").toBeTruthy()
      const sentinel = watching!.targets[0]
      // The sentinel sits above the header, in the drawer's scroll box, which is the observer's root.
      expect(sentinel.nextElementSibling).toBe(header())
      expect(watching!.options?.root).toBe(sentinel.closest('[data-slot="drawer-body"]'))
      expect(header()).not.toHaveAttribute("data-scrolled")
      const tell = (isIntersecting: boolean) =>
        act(() => watching!.callback([{ isIntersecting, target: sentinel } as unknown as IntersectionObserverEntry], watching as unknown as IntersectionObserver))
      tell(false)
      expect(header()).toHaveAttribute("data-scrolled", "")
      expect(header().className).toContain("data-[scrolled]:border-b")
      tell(true)
      expect(header()).not.toHaveAttribute("data-scrolled")
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it("without IntersectionObserver the drawer's header stays without an edge", async () => {
    const saved = (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver
    vi.stubGlobal("IntersectionObserver", undefined)
    try {
      render(<Harness initial="?item=J-3" mode="drawer" />)
      await screen.findByRole("dialog", { name: "60 tuques" })
      await frames()
      expect(header()).not.toHaveAttribute("data-scrolled")
    } finally {
      vi.unstubAllGlobals()
      if (saved) (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = saved
    }
  })
})

// v5.2.0 (P-23): the title takes the focus a press or the address gives it (tabindex -1), so a screen
// reader starts there, but a person cannot act on a heading: it draws no ring, which at 1px from the
// letters looked like an error. WCAG 2.4.7 covers the parts a keyboard operates; the title is not one.
describe("the title's focus (v5.2.0, P-23)", () => {
  it("takes the focus with no ring, docked and in the drawer", async () => {
    const { unmount } = render(<Harness initial="?item=J-1" mode="docked" />)
    const docked = document.querySelector<HTMLElement>('[data-slot="peek-title"]')!
    expect(docked).toHaveAttribute("tabindex", "-1")
    // A transparent outline, which wins over the browser's own ring, and none drawn on focus.
    expect(docked.className).toContain("[outline:2px_solid_transparent]")
    expect(docked.className).not.toContain("focus-visible:[outline")
    unmount()
    render(<Harness initial="?item=J-3" mode="drawer" />)
    await screen.findByRole("dialog", { name: "60 tuques" })
    const drawer = document.querySelector<HTMLElement>('[data-slot="peek-title"]')!
    expect(drawer.className).toContain("[outline:2px_solid_transparent]")
    expect(drawer.className).not.toContain("focus-visible:[outline")
  })
})
