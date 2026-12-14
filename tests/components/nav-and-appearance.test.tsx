import * as React from "react"
import axe from "axe-core"
import { act, render, renderHook, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { AppShell, AppShellPane, AppShellPanes, AppShellSidebar, AppShellToolbar } from "@/components/ui/app-shell"
import { Counter } from "@/components/ui/counter"
import { NavGroup, NavItem } from "@/components/ui/nav-item"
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

  it("renders the router's link with asChild, keeping its href and wrapping its label", async () => {
    const { container } = render(
      <nav aria-label="Main">
        <NavItem asChild current count={12}>
          <a href="/jobs">Jobs</a>
        </NavItem>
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

  it("draws the tag shape in the neutral tone with tabular figures, --counter-height high", () => {
    render(<Counter count={14} />)
    const counter = screen.getByText("14")
    expect(counter).toHaveAttribute("data-slot", "counter")
    expect(counter).toHaveClass(
      "h-[var(--counter-height,1.25rem)]",
      "min-w-[var(--counter-height,1.25rem)]",
      "rounded-[var(--badge-radius,4px)]",
      "bg-[var(--tone-neutral-surface)]",
      "text-[var(--tone-neutral-foreground)]",
      "[font-variant-numeric:tabular-nums]",
    )
    expect(counter.className).not.toMatch(/rounded-full/)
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
