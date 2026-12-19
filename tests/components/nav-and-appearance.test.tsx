import * as React from "react"
import axe from "axe-core"
import { act, render, renderHook, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { AppShell, AppShellPane, AppShellPanes, AppShellSidebar, AppShellToolbar } from "@/components/ui/app-shell"
import { Counter } from "@/components/ui/counter"
import { NavGroup, NavItem, SIDEBAR_STORAGE_KEY, SidebarToggle, sidebarFolded, useSidebarMode } from "@/components/ui/nav-item"
import { appearanceScript, useAppearance } from "@/components/ui/use-appearance"

import { applyTailwind } from "./tailwind"

// Wave 1, slice 2 (W1-10, W1-11, W1-14): the work panel, the sidebar's navigation and the
// Appearance setting. Classes are read here; the browser tests measure the rendered geometry.

describe("AppShell, the work panel (W1-10, D-69)", () => {
  const screenOf = () => (
    <AppShell>
      <AppShellSidebar>
        <nav aria-label="Main">
          <NavItem current>Production</NavItem>
        </nav>
      </AppShellSidebar>
      <AppShellToolbar>
        <h1>Production</h1>
        <button type="button">Filter</button>
      </AppShellToolbar>
      <AppShellPanes>
        <AppShellPane aria-label="Jobs">Jobs</AppShellPane>
      </AppShellPanes>
    </AppShell>
  )

  it("sets the body size on itself and draws the toolbar and panes as one inset, rounded, clipped panel from md", () => {
    const { container } = render(screenOf())
    const shell = container.firstElementChild as HTMLElement
    expect(shell).toHaveClass("text-[length:var(--text-body)]", "leading-[var(--text-body-leading,1.25rem)]")
    const toolbar = shell.querySelector('[data-slot="app-shell-toolbar"]') as HTMLElement
    expect(toolbar).toHaveClass(
      "border-b",
      "border-[var(--header-divider)]",
      "md:mt-[var(--shell-inset,0px)]",
      "md:mr-[var(--shell-inset,0px)]",
      "md:rounded-t-[var(--shell-radius,0px)]",
      "md:border-x-[var(--shell-edge)]",
      "md:border-t-[var(--shell-edge)]",
    )
    const panes = screen.getByRole("main")
    expect(panes).toHaveClass(
      "bg-[var(--shell-panel,transparent)]",
      "md:mb-[var(--shell-inset,0px)]",
      "md:mr-[var(--shell-inset,0px)]",
      "md:rounded-b-[var(--shell-radius,0px)]",
      "md:overflow-hidden",
      "md:border-[var(--shell-edge)]",
    )
    // The panel's own hover and pressed steps, in the toolbar and the panes.
    for (const part of [toolbar, panes]) {
      expect(part).toHaveClass("[--interactive-hover:var(--panel-hover)]", "[--interactive-pressed:var(--panel-pressed)]")
    }
  })

  it("no longer forces the toolbar's controls to the compact height: they keep the profile's own", () => {
    const { container } = render(screenOf())
    const toolbar = container.querySelector('[data-slot="app-shell-toolbar"]') as HTMLElement
    expect([...toolbar.classList].filter((name) => name.includes("[&>*]"))).toEqual([])
  })

  it("renders the panel shell without axe violations", async () => {
    const { container } = render(screenOf())
    expect((await axe.run(container)).violations).toEqual([])
  })
})

describe("NavItem and NavGroup (W1-11, D-69)", () => {
  it("marks the current page with aria-current and draws it as a tab of the work panel, never the accent", () => {
    render(
      <nav aria-label="Main">
        <NavItem current>Production</NavItem>
        <NavItem>Orders</NavItem>
      </nav>,
    )
    const current = screen.getByRole("button", { name: "Production" })
    expect(current).toHaveAttribute("aria-current", "page")
    expect(current).toHaveClass("aria-[current=page]:bg-[var(--sidebar-accent)]", "aria-[current=page]:font-semibold")
    expect(screen.getByRole("button", { name: "Orders" })).not.toHaveAttribute("aria-current")
    for (const item of screen.getAllByRole("button")) {
      expect(item.className).not.toMatch(/--primary|--accent\b/)
      expect(item).toHaveClass("h-[var(--nav-item-height,var(--control-height))]", "min-h-[var(--touch-target-min)]", "rounded-[var(--radius)]", "px-2", "gap-2")
      expect(item).toHaveAttribute("data-slot", "nav-item")
      expect(item).toHaveAttribute("type", "button")
    }
  })

  it("renders the router's link through render, keeping its href and wrapping its label", async () => {
    const { container } = render(
      <nav aria-label="Main">
        <NavItem current count={12} render={<a href="/jobs" />}>Jobs</NavItem>
      </nav>,
    )
    const link = screen.getByRole("link", { name: /Jobs/ })
    expect(link).toHaveAttribute("href", "/jobs")
    expect(link).toHaveAttribute("aria-current", "page")
    expect(link).toHaveAttribute("data-slot", "nav-item")
    expect(link.querySelector('[data-slot="nav-item-label"]')).toHaveTextContent("Jobs")
    expect(link.querySelector('[data-slot="counter"]')).toHaveTextContent("12")
    expect((await axe.run(container)).violations).toEqual([])
  })

  it("shows its count as a Counter, and nothing at 0 or when the count is empty", () => {
    const { rerender, container } = render(<NavItem count={3}>Orders</NavItem>)
    expect(container.querySelector('[data-slot="counter"]')).toHaveTextContent("3")
    for (const count of [0, null, undefined]) {
      rerender(<NavItem count={count}>Orders</NavItem>)
      expect(container.querySelector('[data-slot="counter"]')).toBeNull()
    }
  })

  it("puts the icon first and sizes it 16px", () => {
    render(<NavItem icon={<svg data-testid="icon" aria-hidden="true" />}>Orders</NavItem>)
    const item = screen.getByRole("button", { name: "Orders" })
    expect(item.firstElementChild).toBe(screen.getByTestId("icon"))
    expect(item).toHaveClass("[&_svg]:size-4")
  })

  it("lets a group heading fold its items away, with aria-expanded", async () => {
    const onOpenChange = vi.fn()
    const { container } = render(
      <nav aria-label="Main">
        <NavGroup label="Shop" onOpenChange={onOpenChange}>
          <NavItem>Embroidery</NavItem>
        </NavGroup>
      </nav>,
    )
    const removeStyles = await applyTailwind(container)
    const heading = screen.getByRole("button", { name: "Shop" })
    expect(heading).toHaveAttribute("aria-expanded", "true")
    expect(heading).toHaveAttribute("data-slot", "nav-group-heading")
    expect(screen.getByRole("group", { name: "Shop" })).toContainElement(screen.getByRole("button", { name: "Embroidery" }))
    await userEvent.click(heading)
    expect(heading).toHaveAttribute("aria-expanded", "false")
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(screen.queryByRole("button", { name: "Embroidery" })).toBeNull()
    expect(container.querySelector('[data-slot="nav-group"]')).toHaveAttribute("data-state", "closed")
    await userEvent.click(heading)
    expect(heading).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByRole("button", { name: "Embroidery" })).toBeVisible()
    expect((await axe.run(container)).violations).toEqual([])
    removeStyles()
  })

  // v5.2.0 (P-08): an open group's chevron is quiet until the heading is hovered or focused, on a
  // device that hovers; a folded group keeps its chevron, so it says that it is folded. Touch keeps
  // every chevron (the hiding is inside @media (hover: hover)).
  it("hides an open group's chevron until its heading is hovered or focused, and always shows a folded one's", async () => {
    render(
      <>
        <NavGroup label="Shop">
          <NavItem>Embroidery</NavItem>
        </NavGroup>
        <NavGroup label="Finance" defaultOpen={false}>
          <NavItem>Invoices</NavItem>
        </NavGroup>
      </>,
    )
    const chevron = (name: string) => screen.getByRole("button", { name }).querySelector("svg")!
    const quiet = ["[@media(hover:hover)]:opacity-0", "group-hover/nav-heading:opacity-100", "group-focus-visible/nav-heading:opacity-100"]
    expect(screen.getByRole("button", { name: "Shop" })).toHaveClass("group/nav-heading")
    for (const name of quiet) expect(chevron("Shop")).toHaveClass(name)
    expect(chevron("Shop").getAttribute("class")).toMatch(/transition-\[transform,opacity\]/)
    for (const name of quiet) expect(chevron("Finance")).not.toHaveClass(name)
    await userEvent.click(screen.getByRole("button", { name: "Finance" }))
    expect(chevron("Finance")).toHaveClass("[@media(hover:hover)]:opacity-0")
  })

  it("follows a controlled open state", async () => {
    const onOpenChange = vi.fn()
    render(
      <NavGroup label="Finance" open={false} onOpenChange={onOpenChange}>
        <NavItem>Invoices</NavItem>
      </NavGroup>,
    )
    const heading = screen.getByRole("button", { name: "Finance" })
    expect(heading).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(heading)
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(heading).toHaveAttribute("aria-expanded", "false")
  })
})

describe("Counter (W1-11, D-72)", () => {
  it("renders nothing at 0, below it, or when the count is empty", () => {
    for (const count of [0, -2, null, undefined, Number.NaN]) {
      const { container, unmount } = render(<Counter count={count} />)
      expect(container.firstChild).toBeNull()
      unmount()
    }
  })

  it("is a plain muted figure with tabular figures, --counter-height high, with no box (v5.2.0, P-07)", () => {
    render(<Counter count={14} />)
    const counter = screen.getByText("14")
    expect(counter).toHaveAttribute("data-slot", "counter")
    expect(counter).toHaveClass("h-[var(--counter-height,1.25rem)]", "text-[var(--muted-foreground)]", "[font-variant-numeric:tabular-nums]")
    // The neutral fill was 1.03:1 on the canvas and 1.16:1 on white: the same count looked boxed in one
    // place and bare in another. A figure beside its label needs no box (Linear's sidebar).
    expect(counter.className).not.toMatch(/(?:^|\s)bg-|rounded|min-w-|tone-neutral/)
  })

  it("caps the figure at max and keeps the full count as its text", () => {
    render(<Counter count={128} max={99} />)
    const counter = document.querySelector('[data-slot="counter"]') as HTMLElement
    expect(counter).toHaveTextContent("99+128")
    expect(counter.querySelector('[aria-hidden="true"]')).toHaveTextContent("99+")
    expect(counter.querySelector(".sr-only")).toHaveTextContent("128")
  })
})

describe("useAppearance and appearanceScript (W1-14, D-70, D-11 amended)", () => {
  let dark = false
  let listeners: Array<() => void> = []

  beforeEach(() => {
    dark = false
    listeners = []
    localStorage.clear()
    document.documentElement.removeAttribute("data-theme")
    document.documentElement.removeAttribute("data-density")
    document.documentElement.removeAttribute("data-density-default")
    vi.stubGlobal(
      "matchMedia",
      vi.fn((query: string) => ({
        get matches() {
          return query.includes("dark") && dark
        },
        media: query,
        addEventListener: (_: string, listener: () => void) => listeners.push(listener),
        removeEventListener: (_: string, listener: () => void) => (listeners = listeners.filter((l) => l !== listener)),
      })),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    document.documentElement.removeAttribute("data-theme")
    document.documentElement.removeAttribute("data-density")
    document.documentElement.removeAttribute("data-density-default")
  })

  const root = document.documentElement

  it("writes data-theme on <html>, and data-density only once the person chooses", () => {
    const { result } = renderHook(() => useAppearance({ defaultTheme: "light" }))
    expect(root).toHaveAttribute("data-theme", "light")
    expect(root).not.toHaveAttribute("data-density")
    expect(root).not.toHaveAttribute("data-density-default")
    expect(result.current).toMatchObject({ density: "auto", resolvedDensity: "default" })
    act(() => result.current.setTheme("dark"))
    expect(root).not.toHaveAttribute("data-density")
    act(() => result.current.setDensity("compact"))
    expect(root).toHaveAttribute("data-theme", "dark")
    expect(root).toHaveAttribute("data-density", "compact")
    expect(result.current).toMatchObject({ theme: "dark", density: "compact", resolvedTheme: "dark", resolvedDensity: "compact" })
    act(() => result.current.setDensity("default"))
    expect(root).toHaveAttribute("data-density", "default")
    act(() => result.current.setDensity("auto"))
    expect(root).not.toHaveAttribute("data-density")
  })

  it("a product's own density applies until the person chooses, and the choice wins (D-11 amended)", () => {
    const { result } = renderHook(() => useAppearance({ defaultDensity: "compact" }))
    expect(root).toHaveAttribute("data-density-default", "compact")
    expect(root).not.toHaveAttribute("data-density")
    expect(result.current).toMatchObject({ density: "auto", resolvedDensity: "compact" })
    act(() => result.current.setDensity("default"))
    expect(root).toHaveAttribute("data-density", "default")
    expect(root).toHaveAttribute("data-density-default", "compact")
    expect(result.current.resolvedDensity).toBe("default")
  })

  it("follows the system's colour scheme while the theme is system", () => {
    const { result } = renderHook(() => useAppearance())
    expect(result.current.theme).toBe("system")
    expect(root).toHaveAttribute("data-theme", "light")
    dark = true
    act(() => listeners.forEach((listener) => listener()))
    expect(root).toHaveAttribute("data-theme", "dark")
    expect(result.current.resolvedTheme).toBe("dark")
    act(() => result.current.setTheme("light"))
    expect(root).toHaveAttribute("data-theme", "light")
  })

  it("keeps the pair in localStorage and reads it back, and stores nothing with storageKey null", () => {
    const first = renderHook(() => useAppearance())
    act(() => first.result.current.setDensity("compact"))
    // Single keys are stored with the pair from v4.2.0 (D-88): "on" until the person turns them off.
    expect(JSON.parse(localStorage.getItem("ud-appearance")!)).toEqual({ theme: "system", density: "compact", singleKeys: "on" })
    first.unmount()
    const second = renderHook(() => useAppearance())
    expect(second.result.current.density).toBe("compact")
    second.unmount()

    localStorage.clear()
    const none = renderHook(() => useAppearance({ storageKey: null }))
    act(() => none.result.current.setTheme("dark"))
    expect(localStorage.length).toBe(0)
  })

  it("calls onChange once per change with the new pair, and lets the server's value win over the local copy", () => {
    localStorage.setItem("ud-appearance", JSON.stringify({ theme: "dark", density: "compact" }))
    const onChange = vi.fn()
    const { result } = renderHook(() => useAppearance({ initial: { theme: "light" }, onChange }), { wrapper: React.StrictMode })
    expect(result.current).toMatchObject({ theme: "light", density: "compact" })
    act(() => result.current.setDensity("default"))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith({ theme: "light", density: "default", singleKeys: "on" })
    act(() => result.current.setDensity("default"))
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  // D-88 (W3-04): single-key shortcuts are part of Appearance. Off writes data-single-keys="off" on
  // <html>, which every single key reads (use-shortcut); on removes it. Stored, and written by the
  // script before the first paint.
  it("turns single-key shortcuts off and on, stores the choice and writes it before the first paint", () => {
    const { result, unmount } = renderHook(() => useAppearance())
    expect(result.current.singleKeys).toBe("on")
    expect(root).not.toHaveAttribute("data-single-keys")
    act(() => result.current.setSingleKeys("off"))
    expect(root).toHaveAttribute("data-single-keys", "off")
    expect(JSON.parse(localStorage.getItem("ud-appearance")!)).toMatchObject({ singleKeys: "off" })
    unmount()
    root.removeAttribute("data-single-keys")
    new Function(appearanceScript())()
    expect(root).toHaveAttribute("data-single-keys", "off")
    const again = renderHook(() => useAppearance())
    expect(again.result.current.singleKeys).toBe("off")
    act(() => again.result.current.setSingleKeys("on"))
    expect(root).not.toHaveAttribute("data-single-keys")
    again.unmount()
  })

  // Δ-142 (Kaleb, 2026-12-12: "Yep remove floor"): a product that still pins the removed floor
  // density falls back to the normal one. The hook keeps nothing pinned: until the person chooses,
  // <html> carries no data-density, then their choice.
  it("replaces a leftover floor density: none until the person chooses, then their choice", () => {
    root.setAttribute("data-density", "floor")
    const { result } = renderHook(() => useAppearance({ defaultTheme: "dark" }))
    expect(root).not.toHaveAttribute("data-density")
    expect(root).toHaveAttribute("data-theme", "dark")
    act(() => result.current.setDensity("compact"))
    expect(root).toHaveAttribute("data-density", "compact")
  })

  it("ignores a stored value it does not know", () => {
    localStorage.setItem("ud-appearance", JSON.stringify({ theme: "sepia", density: "comfortable" }))
    const { result } = renderHook(() => useAppearance({ defaultTheme: "light" }))
    expect(result.current).toMatchObject({ theme: "light", density: "auto" })
  })

  it("gives <head> a script that sets both attributes before React mounts", () => {
    localStorage.setItem("app", JSON.stringify({ theme: "system", density: "compact" }))
    dark = true
    new Function(appearanceScript("app"))()
    expect(root).toHaveAttribute("data-theme", "dark")
    expect(root).toHaveAttribute("data-density", "compact")

    // A leftover floor density (Δ-142) is removed before the first paint when nothing is chosen.
    localStorage.clear()
    root.setAttribute("data-density", "floor")
    new Function(appearanceScript("app", { defaultTheme: "light" }))()
    expect(root).toHaveAttribute("data-theme", "light")
    expect(root).not.toHaveAttribute("data-density")

    localStorage.setItem("app", "not json")
    root.setAttribute("data-density", "compact")
    new Function(appearanceScript("app"))()
    expect(root).toHaveAttribute("data-theme", "dark")
    // Nothing chosen: no data-density, so the product's own density applies.
    expect(root).not.toHaveAttribute("data-density")
    expect(root).not.toHaveAttribute("data-density-default")
    new Function(appearanceScript("app", { defaultDensity: "compact" }))()
    expect(root).toHaveAttribute("data-density-default", "compact")
    expect(root).not.toHaveAttribute("data-density")
    // The key is written as a string literal, so a key cannot break out of the script.
    expect(appearanceScript('a"b')).toContain('"a\\"b"')
  })
})

// Wave 4 slice 5 (W4-28, D-103 proposed; W1-12): the sidebar rail. AppShell writes data-sidebar;
// dist/tokens.css draws the rail (css/components.css, checked below and measured in
// tests/e2e/wave4-finish.spec.ts); useSidebarMode keeps the choice; SidebarToggle and Ctrl or Cmd+\
// change it; in the rail NavItem names itself in a Tooltip and NavGroup stays open.
describe("the sidebar rail (W4-28, D-103)", () => {
  let width = 1280
  let listeners: Array<() => void> = []
  const matches = (query: string) => {
    const min = /min-width:\s*(\d+)px/.exec(query)
    const max = /max-width:\s*(\d+)px/.exec(query)
    return (!min || width >= Number(min[1])) && (!max || width <= Number(max[1]))
  }

  beforeEach(() => {
    width = 1280
    listeners = []
    localStorage.clear()
    vi.stubGlobal(
      "matchMedia",
      vi.fn((query: string) => ({
        get matches() {
          return matches(query)
        },
        media: query,
        addEventListener: (_: string, listener: () => void) => listeners.push(listener),
        removeEventListener: (_: string, listener: () => void) => (listeners = listeners.filter((l) => l !== listener)),
      })),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const resize = (next: number) =>
    act(() => {
      width = next
      listeners.forEach((listener) => listener())
    })

  it("folds by mode and width: rail from 768px, auto from 768 to 880px, never under 768", () => {
    const at = (w: number) => (query: string) => {
      const min = /min-width:\s*(\d+)px/.exec(query)
      const max = /max-width:\s*(\d+)px/.exec(query)
      return (!min || w >= Number(min[1])) && (!max || w <= Number(max[1]))
    }
    expect(sidebarFolded("full", at(1280))).toBe(false)
    expect(sidebarFolded("rail", at(1280))).toBe(true)
    expect(sidebarFolded("rail", at(767))).toBe(false)
    expect(sidebarFolded("auto", at(1280))).toBe(false)
    expect(sidebarFolded("auto", at(880))).toBe(true)
    expect(sidebarFolded("auto", at(768))).toBe(true)
    expect(sidebarFolded("auto", at(767))).toBe(false)
  })

  it("AppShell writes data-sidebar, full by default; the column stays the full width's class", () => {
    const { container, rerender } = render(<AppShell />)
    const shell = container.firstElementChild as HTMLElement
    expect(shell).toHaveAttribute("data-sidebar", "full")
    expect(shell).toHaveClass("md:grid-cols-[var(--sidebar-width,14rem)_minmax(0,1fr)]")
    rerender(<AppShell sidebar="rail" />)
    expect(shell).toHaveAttribute("data-sidebar", "rail")
  })

  it("useSidebarMode reads, writes and follows ud-sidebar; the toggle leaves auto for full or rail", () => {
    localStorage.setItem("ud-sidebar", "rail")
    const onChange = vi.fn()
    const { result } = renderHook(() => useSidebarMode({ onChange }))
    expect(result.current.mode).toBe("rail")
    expect(result.current.folded).toBe(true)
    act(() => result.current.toggle())
    expect(result.current.mode).toBe("full")
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe("full")
    expect(onChange).toHaveBeenLastCalledWith("full")
    act(() => result.current.setMode("auto"))
    expect(result.current.folded).toBe(false)
    resize(860)
    expect(result.current.folded).toBe(true)
    // Folded by the width, the toggle opens it full: the person's choice wins.
    act(() => result.current.toggle())
    expect(result.current.mode).toBe("full")
    expect(result.current.folded).toBe(false)
    resize(600)
    act(() => result.current.setMode("rail"))
    expect(result.current.folded).toBe(false)
    // Another tab chose: follow.
    act(() => {
      localStorage.setItem("ud-sidebar", "auto")
      window.dispatchEvent(new StorageEvent("storage", { key: "ud-sidebar" }))
    })
    expect(result.current.mode).toBe("auto")
    // A value it does not know is ignored; storageKey null stores nothing.
    localStorage.setItem("other", "sideways")
    const own = renderHook(() => useSidebarMode({ storageKey: "other", defaultMode: "rail" }))
    expect(own.result.current.mode).toBe("rail")
    const none = renderHook(() => useSidebarMode({ storageKey: null }))
    act(() => none.result.current.setMode("rail"))
    expect(localStorage.getItem("null")).toBeNull()
  })

  function Shell({ lang }: { lang?: "fr" | "en" }) {
    const sidebar = useSidebarMode()
    return (
      <AppShell sidebar={sidebar.mode}>
        <AppShellSidebar id="nav" aria-label="Espace de travail">
          <nav aria-label="Principal">
            <NavGroup label="Travail" defaultOpen={false}>
              <NavItem icon={<svg aria-hidden="true" />} count={14}>
                Commandes
              </NavItem>
            </NavGroup>
          </nav>
        </AppShellSidebar>
        <AppShellToolbar>
          <SidebarToggle folded={sidebar.folded} onToggle={sidebar.toggle} controls="nav" lang={lang} />
          <input aria-label="Rechercher" />
        </AppShellToolbar>
      </AppShell>
    )
  }

  it("the toggle names what it does, points at the sidebar, and Ctrl+\\ toggles it outside a field", async () => {
    const user = userEvent.setup()
    render(<Shell />)
    const toggle = screen.getByRole("button", { name: "Réduire le menu" })
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    expect(toggle).toHaveAttribute("aria-controls", "nav")
    expect(toggle).toHaveAttribute("aria-keyshortcuts", "Control+\\ Meta+\\")
    const shell = document.querySelector('[data-slot="app-shell"]') as HTMLElement
    await user.click(toggle)
    expect(shell).toHaveAttribute("data-sidebar", "rail")
    expect(screen.getByRole("button", { name: "Agrandir le menu" })).toHaveAttribute("aria-expanded", "false")
    expect(localStorage.getItem("ud-sidebar")).toBe("rail")
    act(() => {
      document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "\\", ctrlKey: true, bubbles: true, cancelable: true }))
    })
    expect(shell).toHaveAttribute("data-sidebar", "full")
    // In a field the keys stand down (use-shortcut).
    const field = screen.getByRole("textbox", { name: "Rechercher" })
    field.focus()
    act(() => {
      field.dispatchEvent(new KeyboardEvent("keydown", { key: "\\", ctrlKey: true, bubbles: true, cancelable: true }))
    })
    expect(shell).toHaveAttribute("data-sidebar", "full")
  })

  it("speaks English with lang en", () => {
    render(<Shell lang="en" />)
    expect(screen.getByRole("button", { name: "Collapse the menu" })).toBeInTheDocument()
  })

  // jsdom matches no :focus-visible, so the tooltip is opened here by the pointer; the keyboard focus
  // that opens it is measured in tests/e2e/wave4-finish.spec.ts.
  it("in the rail a closed group shows its items, and an item names itself in a Tooltip on a hover", async () => {
    const user = userEvent.setup()
    localStorage.setItem("ud-sidebar", "rail")
    render(<Shell />)
    // The group was closed; in the rail it shows its items, since no heading is there to open it.
    const item = await screen.findByRole("button", { name: /^Commandes\s?14$/ })
    expect(item.closest('[role="group"]')).not.toHaveAttribute("hidden")
    // A hover opens the tooltip with the label and the count; the name stays the item's own.
    await user.hover(item)
    const tip = await screen.findByRole("tooltip")
    expect(tip).toHaveTextContent("Commandes14")
    expect(item).not.toHaveAttribute("aria-describedby")
    // Full again: the tooltip closes, and the group folds as it was.
    act(() => {
      document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "\\", ctrlKey: true, bubbles: true, cancelable: true }))
    })
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
    await waitFor(() => expect(screen.queryByRole("button", { name: /^Commandes\s?14$/ })).toBeNull())
  })

  it("outside the rail, and under 768px, the item's tooltip never opens", async () => {
    const user = userEvent.setup()
    width = 700
    localStorage.setItem("ud-sidebar", "rail")
    render(
      <AppShell sidebar="rail">
        <AppShellSidebar aria-label="Espace de travail">
          <NavItem count={3}>Clients</NavItem>
        </AppShellSidebar>
      </AppShell>,
    )
    const item = screen.getByRole("button", { name: /^Clients\s?3$/ })
    await user.hover(item)
    await new Promise((resolve) => setTimeout(resolve, 600))
    expect(screen.queryByRole("tooltip")).toBeNull()
  })

  it("axe finds nothing on the rail with its tooltip open", async () => {
    const user = userEvent.setup()
    localStorage.setItem("ud-sidebar", "rail")
    const { container } = render(<Shell />)
    await user.hover(await screen.findByRole("button", { name: /^Commandes\s?14$/ }))
    await screen.findByRole("tooltip")
    const results = await axe.run(container, { rules: { region: { enabled: false } } })
    expect(results.violations.map((v) => v.id)).toEqual([])
  })

  it("dist/tokens.css draws the rail for the React parts and ud-app-shell alike, from 768px", async () => {
    const fs = await import("node:fs")
    const css = fs.readFileSync("css/components.css", "utf8")
    const block = css.slice(css.indexOf("/* The sidebar rail (W4-28"))
    expect(block).toContain(':is([data-slot="app-shell"], .ud-app-shell)[data-sidebar="rail"] { grid-template-columns: var(--sidebar-rail-width, 4rem) minmax(0, 1fr); }')
    expect(block).toContain("@media (min-width: 768px) and (max-width: 880px)")
    for (const part of ['[data-slot="nav-item-label"]', '[data-slot="counter"]', ".ud-nav-item > span", '[data-slot="nav-group-heading"]', ".ud-nav-group > summary"]) {
      expect(block).toContain(part)
    }
    expect(fs.readFileSync("dist/tokens.css", "utf8")).toContain('[data-sidebar="rail"]')
  })
})

// v5.1.0 slice D (Task 16, Δ-274; gaps appearance-script-client and appearance-provider): the
// pre-paint script lives in a module without "use client", so a server root layout can write it, and
// one AppearanceProvider holds the setting for the whole app, so the settings section and every page
// read the same state (XKEYSCORE and GlobalVision each wrote this context around useAppearance).
describe("appearance-script and AppearanceProvider (appearance-script-client, appearance-provider, Δ-274)", () => {
  const root = document.documentElement

  beforeEach(() => {
    localStorage.clear()
    for (const name of ["data-theme", "data-density", "data-density-default", "data-single-keys"]) root.removeAttribute(name)
  })

  afterEach(() => {
    for (const name of ["data-theme", "data-density", "data-density-default", "data-single-keys"]) root.removeAttribute(name)
  })

  it("appearance-script has no use client and imports no client module", async () => {
    const fs = await import("node:fs")
    const source = fs.readFileSync("registry/new-york/ui/appearance-script.tsx", "utf8")
    expect(source).not.toMatch(/^["']use client["']/m)
    expect(source).not.toMatch(/from ["'](?:@\/components\/ui\/|\.\/)(?!appearance-script)/)
    // The hook's own module imports it from there and says so.
    expect(fs.readFileSync("registry/new-york/ui/use-appearance.ts", "utf8")).toMatch(/from "@\/components\/ui\/appearance-script"/)
  })

  it("appearanceScript from use-appearance and from appearance-script write the same script", async () => {
    const server = await import("@/components/ui/appearance-script")
    const client = await import("@/components/ui/use-appearance")
    expect(client.APPEARANCE_STORAGE_KEY).toBe(server.APPEARANCE_STORAGE_KEY)
    expect(server.APPEARANCE_STORAGE_KEY).toBe("ud-appearance")
    for (const args of [[], ["app"], ["app", { defaultTheme: "dark" }], ["app", { defaultTheme: "light", defaultDensity: "compact" }]] as const) {
      expect(client.appearanceScript(...(args as Parameters<typeof appearanceScript>))).toBe(server.appearanceScript(...(args as Parameters<typeof appearanceScript>)))
    }
    // It still sets the attributes before React mounts.
    localStorage.setItem("app", JSON.stringify({ theme: "dark", density: "compact", singleKeys: "off" }))
    new Function(server.appearanceScript("app"))()
    expect(root).toHaveAttribute("data-theme", "dark")
    expect(root).toHaveAttribute("data-density", "compact")
    expect(root).toHaveAttribute("data-single-keys", "off")
  })

  it("AppearanceScript renders the script with its nonce", async () => {
    const { AppearanceScript, appearanceScript: script } = await import("@/components/ui/appearance-script")
    const { container } = render(<AppearanceScript storageKey="app" defaultTheme="dark" defaultDensity="compact" nonce="n0nce" />)
    const element = container.querySelector("script") as HTMLScriptElement
    expect(element).not.toBeNull()
    expect(element.innerHTML).toBe(script("app", { defaultTheme: "dark", defaultDensity: "compact" }))
    expect(element.nonce || element.getAttribute("nonce")).toBe("n0nce")
    // With nothing given, the hook's own defaults.
    const { container: plain } = render(<AppearanceScript />)
    expect((plain.querySelector("script") as HTMLScriptElement).innerHTML).toBe(script())
  })

  it("AppearanceProvider shares one state: a setting changed in one consumer shows in the other", async () => {
    const { AppearanceProvider, useAppearanceContext } = await import("@/components/ui/appearance-provider")
    const user = userEvent.setup()
    const onChange = vi.fn()
    function Settings() {
      const appearance = useAppearanceContext()
      return (
        <div>
          <button type="button" onClick={() => appearance.setDensity("compact")}>Compacte</button>
          <button type="button" onClick={() => appearance.setTheme("dark")}>Sombre</button>
        </div>
      )
    }
    function Page() {
      const { density, resolvedTheme } = useAppearanceContext()
      return <p data-testid="page">{`${resolvedTheme} ${density}`}</p>
    }
    render(
      <AppearanceProvider storageKey={null} defaultTheme="light" onChange={onChange}>
        <Settings />
        <Page />
      </AppearanceProvider>,
    )
    expect(screen.getByTestId("page")).toHaveTextContent("light auto")
    await user.click(screen.getByRole("button", { name: "Compacte" }))
    expect(screen.getByTestId("page")).toHaveTextContent("light compact")
    await user.click(screen.getByRole("button", { name: "Sombre" }))
    expect(screen.getByTestId("page")).toHaveTextContent("dark compact")
    // One hook writes <html>, and the product's onChange hears each change once.
    expect(root).toHaveAttribute("data-theme", "dark")
    expect(root).toHaveAttribute("data-density", "compact")
    expect(onChange).toHaveBeenCalledTimes(2)
    // storageKey null stores nothing.
    expect(localStorage.length).toBe(0)
  })

  it("useAppearanceContext outside a provider throws, naming the provider", async () => {
    const { useAppearanceContext } = await import("@/components/ui/appearance-provider")
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {})
    expect(() => renderHook(() => useAppearanceContext())).toThrow("useAppearanceContext needs an AppearanceProvider above it")
    quiet.mockRestore()
  })
})

// v5.1.0 slice D (Task 18, Δ-275; gap nav-count-loading): a sidebar count comes from a server, so
// while it loads a placeholder holds its room (D-58) and nothing jumps when it comes; countProps reach
// the Counter and the placeholder alike (a test hook, a class). Since v5.2.0 (P-07) the placeholder is
// a figure's size, as the Counter is a plain figure.
describe("NavItem count while it loads (nav-count-loading, Δ-275)", () => {
  it("countLoading holds the counter's room with a hidden placeholder, then the count replaces it (nav-count-loading, Δ-275)", () => {
    const { rerender } = render(<NavItem countLoading>Commandes</NavItem>)
    const item = screen.getByRole("button", { name: "Commandes" })
    const placeholder = item.querySelector('[data-slot="nav-item-count-loading"]') as HTMLElement
    expect(placeholder).not.toBeNull()
    // Phrasing content inside the button, hidden from assistive technology: the Skeleton's own muted bar,
    // the count's height and about one figure wide (v5.2.0, P-07): the Counter has no box, so neither
    // has its room.
    expect(placeholder.tagName).toBe("SPAN")
    expect(placeholder).toHaveAttribute("aria-hidden", "true")
    expect(placeholder).toHaveClass("h-[var(--counter-height,1.25rem)]", "w-4", "shrink-0", "bg-[var(--muted)]")
    expect(placeholder.className).not.toMatch(/tone-neutral-surface|badge-radius|w-\[var\(--counter-height/)
    expect(item.querySelector('[data-slot="counter"]')).toBeNull()
    // Last in the item, where the Counter goes.
    expect(item.lastElementChild).toBe(placeholder)
    // A count given while it still loads waits: the placeholder stays.
    rerender(<NavItem countLoading count={14}>Commandes</NavItem>)
    expect(item.querySelector('[data-slot="nav-item-count-loading"]')).not.toBeNull()
    expect(item.querySelector('[data-slot="counter"]')).toBeNull()
    // The count comes: the Counter takes the placeholder's place, and the name gains the count.
    rerender(<NavItem count={14}>Commandes</NavItem>)
    expect(item.querySelector('[data-slot="nav-item-count-loading"]')).toBeNull()
    expect(item.querySelector('[data-slot="counter"]')).toHaveTextContent("14")
    expect(screen.getByRole("button", { name: /^Commandes\s?14$/ })).toBe(item)
    // A count of 0 once loaded takes no room, as before (D-72).
    rerender(<NavItem count={0}>Commandes</NavItem>)
    expect(item.querySelector('[data-slot="nav-item-count-loading"], [data-slot="counter"]')).toBeNull()
  })

  it("countProps reach the Counter and the placeholder", () => {
    const { rerender } = render(
      <NavItem countLoading countProps={{ "data-testid": "jobs-count", className: "ms-auto" }}>
        Travaux
      </NavItem>,
    )
    expect(screen.getByTestId("jobs-count")).toHaveAttribute("data-slot", "nav-item-count-loading")
    expect(screen.getByTestId("jobs-count")).toHaveClass("ms-auto")
    rerender(
      <NavItem count={7} countProps={{ "data-testid": "jobs-count", className: "ms-auto" }}>
        Travaux
      </NavItem>,
    )
    expect(screen.getByTestId("jobs-count")).toHaveAttribute("data-slot", "counter")
    expect(screen.getByTestId("jobs-count")).toHaveClass("ms-auto")
    expect(screen.getByTestId("jobs-count")).toHaveTextContent("7")
  })

  it("in the rail the placeholder leaves the sight with the count (D-103)", async () => {
    const fs = await import("node:fs")
    const css = fs.readFileSync("css/components.css", "utf8")
    const block = css.slice(css.indexOf("/* v5.1.0: app shell. */"), css.indexOf("/* v5.1.0: static twins. */"))
    expect(block).toMatch(/\[data-sidebar="rail"\][^{]*\[data-slot="nav-item-count-loading"\][^{]*\{\s*display: none;/)
    expect(block).toMatch(/\[data-sidebar="auto"\][^{]*\[data-slot="nav-item-count-loading"\][^{]*\{\s*display: none;/)
  })

  it("axe finds nothing on an item whose count is loading", async () => {
    const { container } = render(
      <nav aria-label="Principal">
        <NavItem countLoading>Commandes</NavItem>
        <NavItem count={3}>Soumissions</NavItem>
      </nav>,
    )
    expect((await axe.run(container)).violations.map((v) => v.id)).toEqual([])
  })
})
