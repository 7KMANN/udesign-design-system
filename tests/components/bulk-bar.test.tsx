import * as React from "react"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { BulkBar, type BulkAction } from "@/components/ui/bulk-bar"
import { ListRow, ListRows } from "@/components/ui/list-row"
import { useSelection, type UseSelectionResult } from "@/components/ui/use-selection"

// BulkBar (W3-06, D-87 proposed; Kaleb, Q3: "Apply now, 8s Annuler toast (Recommended)"): shown only
// while rows are ticked; the count, "Select all 312", up to 3 ghost actions on a desk (1 on a phone),
// "•••" with the rest and the destructive ones last; a named group that never takes the focus, and
// the focus back on the list when an action ends the selection. The floating geometry and the toast
// inset on a phone are measured in the browser: tests/e2e/list-row.spec.ts.

const IDS = ["J-1", "J-2", "J-3", "J-4"]
let latest: UseSelectionResult | null = null

function Screen({ actions, total, phone = false }: { actions: BulkAction[]; total?: number; phone?: boolean }) {
  const selection = useSelection({ ids: IDS, total })
  latest = selection
  return (
    <>
      <ListRows id="liste" aria-label="Travaux" selection={selection} keys="none">
        {IDS.map((id) => (
          <ListRow key={id} value={id} title={`Travail ${id}`} onOpen={() => undefined} />
        ))}
      </ListRows>
      <BulkBar selection={selection} actions={actions} listId="liste" visible={phone ? { desk: 1, phone: 1 } : undefined} />
    </>
  )
}

const plain = (id: string, label: string, onSelect = vi.fn()): BulkAction => ({ id, label, onSelect })

afterEach(() => {
  latest = null
  document.documentElement.lang = "fr-CA"
})

describe("BulkBar (D-87)", () => {
  it("shows only while rows are ticked, named for the count, with the count and a close", async () => {
    render(<Screen actions={[plain("archive", "Archiver")]} />)
    expect(screen.queryByRole("group")).toBeNull()
    await userEvent.click(screen.getByRole("checkbox", { name: "Sélectionner Travail J-1" }))
    await userEvent.click(screen.getByRole("checkbox", { name: "Sélectionner Travail J-2" }))
    const bar = screen.getByRole("group", { name: "Actions pour 2 sélectionnées" })
    expect(within(bar).getByText("2 sélectionnées")).toBeInTheDocument()
    // It never takes the focus when it shows: the check keeps it.
    expect(bar.contains(document.activeElement)).toBe(false)
    await userEvent.click(within(bar).getByRole("button", { name: "Effacer la sélection" }))
    expect(latest!.count).toBe(0)
    expect(screen.queryByRole("group")).toBeNull()
  })

  // Δ-179 (the wave 3 skeptic's finding 2): the floating bar keeps its room on its list while it shows.
  it("sets --bulk-bar-room on its list while it floats, and removes it when it goes", async () => {
    render(<Screen actions={[plain("archive", "Archiver")]} />)
    const list = document.getElementById("liste")!
    expect(list.style.getPropertyValue("--bulk-bar-room")).toBe("")
    await userEvent.click(screen.getByRole("checkbox", { name: "Sélectionner Travail J-1" }))
    expect(list.style.getPropertyValue("--bulk-bar-room")).toMatch(/^calc\(\d+px \+ 2 \* var\(--space-4, 1rem\) \+ var\(--safe-area-bottom, 0px\)\)$/)
    await userEvent.click(screen.getByRole("button", { name: "Effacer la sélection" }))
    expect(list.style.getPropertyValue("--bulk-bar-room")).toBe("")
  })

  // Δ-249: --toaster-inset-bottom is the page's (a standing bottom bar's height); the bar never
  // writes it, and lifts the toasts by its own --bulk-bar-inset, which the Toaster weighs against it.
  it("on a phone, lifts the toasts by its own --bulk-bar-inset and leaves the page's --toaster-inset-bottom alone (Δ-249)", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("max-width: 767"), media: query, addEventListener() {}, removeEventListener() {} }))
    const style = document.documentElement.style
    style.setProperty("--toaster-inset-bottom", "56px")
    try {
      render(<Screen actions={[plain("archive", "Archiver")]} phone />)
      await userEvent.click(screen.getByRole("checkbox", { name: "Sélectionner Travail J-1" }))
      expect(style.getPropertyValue("--bulk-bar-inset")).toMatch(/^\d+px$/)
      expect(style.getPropertyValue("--toaster-inset-bottom")).toBe("56px")
      style.setProperty("--toaster-inset-bottom", "80px") // the page's bar grows while the bulk bar shows
      await userEvent.click(screen.getByRole("button", { name: "Effacer la sélection" }))
      expect(style.getPropertyValue("--bulk-bar-inset")).toBe("")
      expect(style.getPropertyValue("--toaster-inset-bottom")).toBe("80px")
    } finally {
      style.removeProperty("--toaster-inset-bottom")
      style.removeProperty("--bulk-bar-inset")
      vi.unstubAllGlobals()
    }
  })

  it("draws a plain action's icon at 16px, as the Pickers beside it, and hides it from a screen reader", async () => {
    render(<Screen actions={[{ ...plain("archive", "Archiver"), icon: <svg data-testid="archive-icon" /> }]} />)
    await userEvent.click(screen.getByRole("checkbox", { name: "Sélectionner Travail J-1" }))
    const button = within(screen.getByRole("group")).getByRole("button", { name: "Archiver" })
    const box = within(button).getByTestId("archive-icon").parentElement!
    expect(box).toHaveAttribute("aria-hidden", "true")
    expect(box.className).toMatch(/\bsize-4\b/)
    expect(box.className).toContain("[&_svg]:size-4")
  })

  it("offers Select all 312 once every loaded row is ticked and the query finds more", async () => {
    render(<Screen actions={[plain("archive", "Archiver")]} total={312} />)
    await userEvent.click(screen.getByRole("checkbox", { name: "Sélectionner Travail J-1" }))
    expect(screen.queryByRole("button", { name: "Sélectionner les 312" })).toBeNull()
    act(() => latest!.selectPage())
    await userEvent.click(screen.getByRole("button", { name: "Sélectionner les 312" }))
    expect(latest!.state.mode).toBe("all")
    expect(screen.getByRole("group", { name: "Actions pour 312 sélectionnées" })).toBeInTheDocument()
    expect(latest!.action).toEqual({ mode: "all", except: [] })
  })

  it("shows 3 actions on a desk and 1 on a phone; the rest and the destructive ones go in •••, last after a separator", async () => {
    const actions = [plain("move", "Déplacer"), plain("assign", "Attribuer"), plain("label", "Étiqueter"), plain("archive", "Archiver"), { ...plain("delete", "Supprimer"), destructive: true }]
    const { unmount } = render(<Screen actions={actions} />)
    act(() => latest!.toggle("J-1"))
    const bar = screen.getByRole("group")
    expect(within(bar).getAllByRole("button").map((button) => button.textContent || button.getAttribute("aria-label"))).toEqual([
      "Déplacer",
      "Attribuer",
      "Étiqueter",
      "Plus d’actions",
      "Effacer la sélection",
    ])
    await userEvent.click(within(bar).getByRole("button", { name: "Plus d’actions" }))
    const menu = await screen.findByRole("menu", { name: "Plus d’actions" })
    expect(within(menu).getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Archiver", "Supprimer"])
    expect(within(menu).getByRole("separator")).toBeInTheDocument()
    unmount()

    render(<Screen actions={actions} phone />)
    act(() => latest!.toggle("J-1"))
    expect(within(screen.getByRole("group")).getAllByRole("button").map((button) => button.textContent || button.getAttribute("aria-label"))).toEqual([
      "Déplacer",
      "Plus d’actions",
      "Effacer la sélection",
    ])
  })

  it("never uses the accent: every action is ghost", () => {
    render(<Screen actions={[plain("move", "Déplacer"), plain("archive", "Archiver")]} />)
    act(() => latest!.toggle("J-1"))
    for (const button of within(screen.getByRole("group")).getAllByRole("button")) expect(button).toHaveAttribute("data-variant", "ghost")
  })

  it("runs an action, and when the action ends the selection with the focus in the bar, the focus goes back to the list", async () => {
    const onSelect = vi.fn(() => latest!.clear())
    render(<Screen actions={[plain("archive", "Archiver", onSelect)]} />)
    act(() => latest!.toggle("J-2"))
    await userEvent.click(within(screen.getByRole("group")).getByRole("button", { name: "Archiver" }))
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("group")).toBeNull()
    await waitFor(() => expect(document.activeElement).toHaveTextContent("Travail J-1"))
  })

  it("says its words in English on an English page", () => {
    document.documentElement.lang = "en"
    render(<Screen actions={[plain("archive", "Archive")]} />)
    act(() => latest!.toggle("J-1"))
    const bar = screen.getByRole("group", { name: "Actions for 1 selected" })
    expect(within(bar).getByRole("button", { name: "Clear selection" })).toBeInTheDocument()
  })

  // Δ-159: a bar wider than its pane moves its actions into "•••", one at a time, until it fits. jsdom
  // lays nothing out, so the bar's widths are given: each ghost action in the bar adds 60px past its
  // 300px, so it fits once none is left.
  it("moves actions into ••• until the bar fits its pane", async () => {
    const scroll = vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (this: HTMLElement) {
      if (this.dataset.slot !== "bulk-bar") return 0
      return 300 + 60 * this.querySelectorAll('[data-testid^="bulk-"]:not([data-testid="bulk-more"])').length
    })
    const client = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.dataset.slot === "bulk-bar" ? 300 : 0
    })
    try {
      render(<Screen actions={[plain("move", "Déplacer"), plain("assign", "Attribuer"), plain("archive", "Archiver")]} />)
      await userEvent.click(screen.getByRole("checkbox", { name: "Sélectionner Travail J-1" }))
      const bar = screen.getByRole("group", { name: "Actions pour 1 sélectionnée" })
      await waitFor(() => expect(within(bar).queryAllByRole("button", { name: /Déplacer|Attribuer|Archiver/ })).toHaveLength(0))
      await userEvent.click(within(bar).getByRole("button", { name: "Plus d’actions" }))
      expect((await screen.findAllByRole("menuitem")).map((item) => item.textContent)).toEqual(["Déplacer", "Attribuer", "Archiver"])
    } finally {
      scroll.mockRestore()
      client.mockRestore()
    }
  })

  it("moves Select all into ••• last, when the bar still does not fit with no action in it", async () => {
    const scroll = vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (this: HTMLElement) {
      if (this.dataset.slot !== "bulk-bar") return 0
      return 300 + 60 * this.querySelectorAll('[data-testid^="bulk-"]:not([data-testid="bulk-more"]), [data-slot="bulk-bar-select-all"]').length
    })
    const client = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.dataset.slot === "bulk-bar" ? 300 : 0
    })
    try {
      render(<Screen actions={[plain("archive", "Archiver")]} total={312} />)
      act(() => latest!.selectPage())
      const bar = await screen.findByRole("group", { name: "Actions pour 4 sélectionnées" })
      await waitFor(() => expect(within(bar).queryByRole("button", { name: "Sélectionner les 312" })).toBeNull())
      await userEvent.click(within(bar).getByRole("button", { name: "Plus d’actions" }))
      expect((await screen.findAllByRole("menuitem")).map((item) => item.textContent)).toEqual(["Sélectionner les 312", "Archiver"])
      await userEvent.click(screen.getByRole("menuitem", { name: "Sélectionner les 312" }))
      expect(latest!.state.mode).toBe("all")
    } finally {
      scroll.mockRestore()
      client.mockRestore()
    }
  })
})
