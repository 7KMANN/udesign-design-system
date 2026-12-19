import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import axe from "axe-core"

import { LinkTab, LinkTabs } from "@/components/ui/link-tabs"
import { Search } from "@/components/ui/search"
import { Tabs, TabsContent, TabsList, TabsTrigger, keepInView } from "@/components/ui/tabs"

// Search (W3-19, D-95 proposed), underline Tabs (W3-21) and LinkTabs (W3-22, D-92 proposed): each
// renders its static twin's classes, so the React and the static forms read one stylesheet. The
// width that does not move on select, and Left and Right, are measured in a browser:
// tests/e2e/filters-and-views.spec.ts.

afterEach(() => {
  document.documentElement.lang = "fr-CA"
})

describe("Search (W3-19)", () => {
  it("is a named search landmark around a type=search field, the static twin's classes", () => {
    render(<Search label="Chercher un travail" />)
    const form = screen.getByRole("search", { name: "Chercher un travail" })
    expect(form).toHaveClass("ud-search")
    const field = screen.getByRole("searchbox", { name: "Chercher un travail" })
    expect(field).toHaveClass("ud-input")
    expect(field).toHaveAttribute("placeholder", "Chercher un travail")
    expect(form.querySelector(".ud-search-clear")).toBeNull()
  })

  it("shows the clear button while it holds text; the clear empties it and keeps the focus", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    function Controlled() {
      const [q, setQ] = React.useState("")
      return (
        <Search
          label="Chercher un travail"
          value={q}
          onValueChange={(next) => {
            onValueChange(next)
            setQ(next)
          }}
        />
      )
    }
    render(<Controlled />)
    const field = screen.getByRole("searchbox")
    await user.type(field, "cas")
    expect(onValueChange).toHaveBeenLastCalledWith("cas")
    const clear = screen.getByRole("button", { name: "Effacer la recherche" })
    expect(clear).toHaveClass("ud-search-clear")
    expect(clear).toHaveAttribute("type", "button")
    await user.click(clear)
    expect(field).toHaveValue("")
    expect(field).toHaveFocus()
    expect(screen.queryByRole("button", { name: "Effacer la recherche" })).toBeNull()
  })

  it("empties on Escape and stops there; an empty field lets the page have Escape", () => {
    const page = vi.fn()
    document.addEventListener("keydown", page)
    render(<Search label="Search jobs" defaultValue="caps" />)
    const field = screen.getByRole("searchbox")
    fireEvent.keyDown(field, { key: "Escape" })
    expect(field).toHaveValue("")
    expect(page).not.toHaveBeenCalled()
    fireEvent.keyDown(field, { key: "Escape" })
    expect(page).toHaveBeenCalledTimes(1)
    document.removeEventListener("keydown", page)
  })

  it("never reloads on Enter, and says its words in English on an English page", () => {
    document.documentElement.lang = "en"
    const onSubmit = vi.fn()
    render(<Search label="Search jobs" defaultValue="caps" onSubmit={onSubmit} />)
    const submitted = fireEvent.submit(screen.getByRole("search"))
    expect(submitted).toBe(false)
    expect(onSubmit).toHaveBeenCalledWith("caps")
    expect(screen.getByRole("button", { name: "Clear search" })).toBeInTheDocument()
  })

  it("shows no clear button while held", () => {
    render(<Search label="Search jobs" defaultValue="caps" disabled />)
    expect(screen.queryByRole("button")).toBeNull()
  })
})

describe("TabsList variant=underline (W3-21)", () => {
  function Sections({ variant }: { variant?: "track" | "underline" }) {
    return (
      <Tabs defaultValue="overview">
        <TabsList variant={variant} aria-label="Record sections">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
          <TabsTrigger value="history" disabled>
            History
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview">Line items</TabsContent>
        <TabsContent value="files">Proofs</TabsContent>
        <TabsContent value="history">Log</TabsContent>
      </Tabs>
    )
  }

  // v5.2.0 (Q-03): the underline is the default, the look D-92 names for a page's sections; a TabsList
  // with no variant no longer draws the track, a third look close to segmented.
  it("takes the underline look by default", () => {
    render(<Sections />)
    const list = screen.getByRole("tablist")
    expect(list).toHaveClass("ud-link-tabs")
    expect(list).toHaveAttribute("data-variant", "underline")
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveClass("ud-link-tabs-item")
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveAttribute("data-text", "Overview")
  })

  it("keeps the track look while it is asked for, deprecated for one release", () => {
    render(<Sections variant="track" />)
    expect(screen.getByRole("tablist")).not.toHaveClass("ud-link-tabs")
    expect(screen.getByRole("tablist")).toHaveAttribute("data-variant", "track")
    expect(screen.getByRole("tab", { name: "Overview" })).not.toHaveClass("ud-link-tabs-item")
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveClass("data-[active]:bg-[var(--interactive-selected)]")
  })

  it("wears the link tabs' classes, with each label in data-text for the held width", () => {
    render(<Sections variant="underline" />)
    const list = screen.getByRole("tablist", { name: "Record sections" })
    expect(list).toHaveClass("ud-link-tabs")
    expect(list).toHaveAttribute("data-variant", "underline")
    const overview = screen.getByRole("tab", { name: "Overview" })
    expect(overview).toHaveClass("ud-link-tabs-item")
    expect(overview).toHaveAttribute("data-text", "Overview")
    expect(overview).toHaveAttribute("aria-selected", "true")
    // v5 (W5-07): Base UI keeps a disabled tab focusable, as the ARIA practices advise for a tab
    // list, so it is marked aria-disabled and data-disabled, not with the disabled attribute.
    expect(screen.getByRole("tab", { name: "History" })).toHaveAttribute("aria-disabled", "true")
    expect(screen.getByRole("tab", { name: "History" })).toHaveAttribute("data-disabled")
    // Never the accent.
    expect(list.outerHTML).not.toMatch(/--primary\b/)
  })

  // v5 (W5-07): the arrows now stop on a disabled tab, which never activates (Base UI and the ARIA
  // practices); v4 on Radix skipped it.
  it("moves and activates with Left and Right, stopping on a disabled tab without opening it", async () => {
    const user = userEvent.setup()
    render(<Sections variant="underline" />)
    await user.click(screen.getByRole("tab", { name: "Overview" }))
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("tab", { name: "Files" })).toHaveFocus()
    expect(screen.getByRole("tab", { name: "Files" })).toHaveAttribute("aria-selected", "true")
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Proofs")
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("tab", { name: "History" })).toHaveFocus()
    expect(screen.getByRole("tab", { name: "History" })).toHaveAttribute("aria-selected", "false")
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Proofs")
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveFocus()
    await user.keyboard("{ArrowLeft}")
    expect(screen.getByRole("tab", { name: "History" })).toHaveFocus()
  })

  it("scrolls a bar sideways to keep an item in view, never down", () => {
    const bar = document.createElement("div")
    const item = document.createElement("button")
    bar.append(item)
    Object.defineProperty(bar, "scrollWidth", { value: 600 })
    Object.defineProperty(bar, "clientWidth", { value: 300 })
    Object.defineProperty(item, "offsetWidth", { value: 80 })
    bar.getBoundingClientRect = () => ({ left: 0, right: 300, top: 0, bottom: 44, width: 300, height: 44, x: 0, y: 0, toJSON: () => ({}) })
    item.getBoundingClientRect = () => ({ left: 400, right: 480, top: 0, bottom: 44, width: 80, height: 44, x: 400, y: 0, toJSON: () => ({}) })
    keepInView(bar, item)
    expect(bar.scrollLeft).toBe(180)
    expect(bar.scrollTop).toBe(0)
  })
})

describe("LinkTabs (W3-22)", () => {
  it("is a nav of links, the current one aria-current=page, the static twin's classes", () => {
    render(
      <LinkTabs aria-label="Sections">
        <LinkTab href="?tab=overview" current>
          Aperçu
        </LinkTab>
        <LinkTab href="?tab=files">Fichiers</LinkTab>
      </LinkTabs>,
    )
    const nav = screen.getByRole("navigation", { name: "Sections" })
    expect(nav).toHaveClass("ud-link-tabs")
    const current = screen.getByRole("link", { name: "Aperçu" })
    expect(current).toHaveClass("ud-link-tabs-item")
    expect(current).toHaveAttribute("aria-current", "page")
    expect(current).toHaveAttribute("data-text", "Aperçu")
    expect(screen.getByRole("link", { name: "Fichiers" })).not.toHaveAttribute("aria-current")
  })

  it("renders a router's link through render, and a disabled section does nothing on press", () => {
    const onClick = vi.fn()
    render(
      <LinkTabs aria-label="Sections">
        <LinkTab current render={<a href="/fichiers" data-router="" />}>
            Fichiers
        </LinkTab>
        <LinkTab href="/historique" disabled onClick={onClick}>
          Historique
        </LinkTab>
      </LinkTabs>,
    )
    const routed = screen.getByRole("link", { name: "Fichiers" })
    expect(routed).toHaveAttribute("data-router")
    expect(routed).toHaveClass("ud-link-tabs-item")
    expect(routed).toHaveAttribute("data-text", "Fichiers")
    const held = screen.getByRole("link", { name: "Historique" })
    expect(held).toHaveAttribute("aria-disabled", "true")
    const pressed = fireEvent.click(held)
    expect(pressed).toBe(false)
    expect(onClick).not.toHaveBeenCalled()
  })

  it("has no axe violation", async () => {
    const { container } = render(
      <>
        <LinkTabs aria-label="Sections">
          <LinkTab href="#a" current>
            Aperçu
          </LinkTab>
          <LinkTab href="#b">Fichiers</LinkTab>
        </LinkTabs>
        <Search label="Chercher" defaultValue="x" />
      </>,
    )
    const result = await axe.run(container, { rules: { "color-contrast": { enabled: false } } })
    expect(result.violations.map((violation) => violation.id)).toEqual([])
  })
})
