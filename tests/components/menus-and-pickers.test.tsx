import * as React from "react"
import { act, fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { ContextMenu, ContextMenuContent, ContextMenuTrigger, isContextMenuKey } from "@/components/ui/context-menu"
import { ListRow, ListRows } from "@/components/ui/list-row"
import { Kbd, KbdGroup, kbdLabel, kbdLanguage, kbdPlatform } from "@/components/ui/kbd"
import { Menu, MenuContent, MenuItem, MenuLinkItem, MenuTrigger } from "@/components/ui/menu"
import { Picker, pickerMatches, pickerOrder, pickerWords } from "@/components/ui/picker"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"

// Wave 2, slice 2 (W2-10 to W2-14, D-78 and D-79 proposed): the Kbd words, the Picker's search, order,
// words and refusal, the ContextMenu keys, and a menu inside a pressable row (Q2). The browsers
// measure the rest in tests/e2e/menus-and-pickers.spec.ts and tests/e2e/overlay-nesting.ts.

afterEach(() => {
  document.documentElement.lang = "en"
})

describe("Kbd (W2-10)", () => {
  it("shows a Mac's symbols, and words elsewhere, in French and English", () => {
    expect(kbdLabel("mod", "mac", "fr")).toBe("⌘")
    expect(kbdLabel("mod", "other", "fr")).toBe("Ctrl")
    expect(kbdLabel("shift", "other", "fr")).toBe("Maj")
    expect(kbdLabel("shift", "other", "en")).toBe("Shift")
    expect(kbdLabel("escape", "other", "fr")).toBe("Échap")
    expect(kbdLabel("Enter", "other", "en")).toBe("Enter")
    // A letter is a capital, as on the keycap; anything else shows as given.
    expect(kbdLabel("j", "other", "en")).toBe("J")
    expect(kbdLabel("F10", "other", "en")).toBe("F10")
  })

  it("reads the platform and the page language", () => {
    expect(kbdPlatform({ platform: "MacIntel", userAgent: "" })).toBe("mac")
    expect(kbdPlatform({ platform: "iPhone", userAgent: "" })).toBe("mac")
    expect(kbdPlatform({ platform: "Win32", userAgent: "" })).toBe("other")
    expect(kbdPlatform(undefined)).toBe("other")
    document.documentElement.lang = "fr-CA"
    expect(kbdLanguage()).toBe("fr")
    document.documentElement.lang = "en"
    expect(kbdLanguage()).toBe("en")
  })

  it("is hidden from assistive technology and splits a chord into keycaps", () => {
    document.documentElement.lang = "fr-CA"
    const { container } = render(
      <p>
        Annuler <KbdGroup keys="mod+z" platform="other" /> <Kbd name="shift" platform="other" />
      </p>,
    )
    const caps = [...container.querySelectorAll('[data-slot="kbd"]')]
    expect(caps.map((cap) => cap.textContent)).toEqual(["Ctrl", "Z", "Maj"])
    expect(container.querySelector('[data-slot="kbd-group"]')).toHaveAttribute("aria-hidden", "true")
    expect(caps.at(-1)).toHaveAttribute("aria-hidden", "true")
  })
})

describe("ContextMenu keys (W2-12)", () => {
  it("opens on the menu key and on Shift+F10, never on F10 alone", () => {
    expect(isContextMenuKey({ key: "ContextMenu", shiftKey: false })).toBe(true)
    expect(isContextMenuKey({ key: "F10", shiftKey: true })).toBe(true)
    expect(isContextMenuKey({ key: "F10", shiftKey: false })).toBe(false)
    expect(isContextMenuKey({ key: "Enter", shiftKey: true })).toBe(false)
  })
})

// Wave 4 slice 2 (W4-16, Δ-201 proposed): opened by Shift+F10 or the menu key, the menu highlights
// its first item, as a keyboard menu does; the row it acts on keeps its hover tone (data-menu-open)
// until it closes. A right click highlights nothing. The browser half: tests/e2e/peek.spec.ts.
describe("ContextMenu opened by the keys (W4-16)", () => {
  const frames = () =>
    act(async () => {
      for (let i = 0; i < 4; i += 1) await new Promise((resolve) => window.requestAnimationFrame(() => resolve(undefined)))
    })

  function Rows() {
    return (
      <ContextMenu>
        <ContextMenuTrigger>
          <ListRows aria-label="Travaux">
            <ListRow value="J-1" title="24 casquettes" />
            <ListRow value="J-2" title="48 t-shirts" />
          </ListRows>
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="Actions">
          <MenuItem>Ouvrir</MenuItem>
          <MenuItem>Archiver</MenuItem>
        </ContextMenuContent>
      </ContextMenu>
    )
  }

  it("Shift+F10 on a row opens the menu on its first item and marks the row while it is open", async () => {
    render(<Rows />)
    const title = screen.getByText("48 t-shirts", { selector: '[data-slot="list-row-title"]' })
    const row = title.closest("li")!
    act(() => title.focus())
    fireEvent.keyDown(title, { key: "F10", shiftKey: true })
    const menu = await screen.findByRole("menu", { name: "Actions" })
    await frames()
    expect(screen.getByRole("menuitem", { name: "Ouvrir" })).toHaveFocus()
    expect(row).toHaveAttribute("data-menu-open")
    expect(screen.getByText("24 casquettes", { selector: '[data-slot="list-row-title"]' }).closest("li")).not.toHaveAttribute("data-menu-open")
    fireEvent.keyDown(menu, { key: "Escape" })
    await frames()
    expect(screen.queryByRole("menu")).toBeNull()
    expect(row).not.toHaveAttribute("data-menu-open")
  })

  it("the menu key does the same; a right click marks the row and highlights nothing", async () => {
    render(<Rows />)
    const title = screen.getByText("24 casquettes", { selector: '[data-slot="list-row-title"]' })
    act(() => title.focus())
    fireEvent.keyDown(title, { key: "ContextMenu" })
    await screen.findByRole("menu", { name: "Actions" })
    await frames()
    expect(screen.getByRole("menuitem", { name: "Ouvrir" })).toHaveFocus()
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" })
    await frames()
    const other = screen.getByText("48 t-shirts", { selector: '[data-slot="list-row-title"]' })
    const click = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 20, clientY: 20 })
    Object.defineProperty(click, "pointerType", { value: "mouse" })
    act(() => void other.dispatchEvent(click))
    await screen.findByRole("menu", { name: "Actions" })
    await frames()
    expect(other.closest("li")).toHaveAttribute("data-menu-open")
    expect(screen.getByRole("menuitem", { name: "Ouvrir" })).not.toHaveFocus()
  })
})

describe("Picker helpers (W2-14)", () => {
  const options = [
    { value: "theo", label: "Théo" },
    { value: "rosalie", label: "Rosalie", keywords: ["DTF"] },
    { value: "maya", label: "Maya" },
  ]

  it("finds a label without its accents, or a keyword", () => {
    expect(pickerMatches(options[0], "theo")).toBe(true)
    expect(pickerMatches(options[0], "THÉ")).toBe(true)
    expect(pickerMatches(options[1], "dtf")).toBe(true)
    expect(pickerMatches(options[2], "zz")).toBe(false)
    expect(pickerMatches(options[2], "  ")).toBe(true)
  })

  it("puts the chosen first, in their own order, group by group", () => {
    expect(pickerOrder(options, ["maya"])[0].options.map((o) => o.value)).toEqual(["maya", "theo", "rosalie"])
    const grouped = pickerOrder(
      [
        { label: "Atelier", options: [options[0], options[1]] },
        { label: "Bureau", options: [options[2]] },
      ],
      ["rosalie"],
    )
    expect(grouped.map((g) => [g.label, g.options.map((o) => o.value)])).toEqual([
      ["Atelier", ["rosalie", "theo"]],
      ["Bureau", ["maya"]],
    ])
  })

  it("speaks the page's language, and every word is also a prop", () => {
    document.documentElement.lang = "fr-CA"
    const fr = pickerWords()
    expect(fr.count(3)).toBe("3 sélectionnées")
    expect(fr.empty("zz")).toBe("Aucun résultat pour « zz »")
    document.documentElement.lang = "en"
    const en = pickerWords({ placeholder: "All statuses" })
    expect(en.count(3)).toBe("3 selected")
    expect(en.empty("zz")).toBe("No results for “zz”")
    expect(en.placeholder).toBe("All statuses")
  })
})

describe("Picker trigger (W2-14)", () => {
  const items = [
    { value: "ready", label: "Ready" },
    { value: "done", label: "Done" },
  ]

  it("names its label and value, counts several, and stops a press from reaching the row (Q2)", () => {
    const row = vi.fn()
    const { unmount } = render(
      <div onClick={row} onPointerDown={row}>
        <Picker label="Status" trigger="chip" items={items} value="ready" />
      </div>,
    )
    const trigger = screen.getByRole("combobox")
    expect(trigger).toHaveAccessibleName("Status: Ready")
    fireEvent.pointerDown(trigger)
    fireEvent.click(trigger)
    expect(row).not.toHaveBeenCalled()
    unmount()
    render(
      <div onClick={row}>
        <Picker multiple label="Status" trigger="chip" items={items} value={["ready", "done"]} />
      </div>,
    )
    expect(screen.getByRole("combobox")).toHaveAccessibleName("Status: 2 selected")
    // The label and the value are two spans, 6px apart (gap-1.5).
    expect(screen.getByRole("combobox")).toHaveTextContent(/^Status:\s?2 selected$/)
  })

  it("applies at once, and shows a refused change by putting the value back", async () => {
    const user = userEvent.setup()
    let refuse: (reason: unknown) => void = () => undefined
    const onError = vi.fn()
    render(
      <Picker
        label="Status"
        items={items}
        value="ready"
        onError={onError}
        onValueChange={() =>
          new Promise((_, reject) => {
            refuse = reject
          })
        }
      />,
    )
    const trigger = screen.getByRole("combobox")
    await user.click(trigger)
    await user.click(await screen.findByRole("option", { name: "Done" }))
    // Optimistic: the trigger shows the new value while the change saves.
    expect(trigger).toHaveAccessibleName("Status: Done")
    await act(async () => {
      refuse(new Error("offline"))
    })
    expect(trigger).toHaveAccessibleName("Status: Ready")
    expect(trigger).toHaveAttribute("data-reverted")
    expect(screen.getByText("Not saved: the value went back.")).toBeInTheDocument()
    expect(onError).toHaveBeenCalledTimes(1)
  })
})

describe("Menu in a pressable row (Q2)", () => {
  it("a press on an item runs it and never reaches the row", async () => {
    const user = userEvent.setup()
    const row = vi.fn()
    const item = vi.fn()
    render(
      <div onClick={row} onPointerDown={row}>
        <Menu>
          <MenuTrigger>Actions</MenuTrigger>
          <MenuContent aria-label="Actions">
            <MenuItem onClick={item}>Copy link</MenuItem>
          </MenuContent>
        </Menu>
      </div>,
    )
    await user.click(screen.getByRole("button", { name: "Actions" }))
    row.mockClear()
    await user.click(await screen.findByRole("menuitem", { name: "Copy link" }))
    expect(item).toHaveBeenCalledTimes(1)
    expect(row).not.toHaveBeenCalled()
  })
})

// Wave 5 slice 2 (W5-10, Δ-227): where a popup portals. Inside a registry Dialog or Sheet (Base UI
// hosts) it portals to <body>, beside the host's content in its portal, and nothing hides it from
// assistive technology; inside a foreign dialog (a consumer's own Radix one) it portals into it.
describe("Where a popup portals (W5-10)", () => {
  const inContent = (node: Element, slot: string) => Boolean(node.closest(`[data-slot="${slot}"]`))

  it("a Menu inside a Dialog portals to <body>, outside the dialog's content, and is not hidden", async () => {
    const user = userEvent.setup()
    render(
      <Dialog open>
        <DialogContent closeLabel="Fermer">
          <DialogTitle>Commande</DialogTitle>
          <Menu>
            <MenuTrigger>Actions</MenuTrigger>
            <MenuContent aria-label="Actions">
              <MenuItem>Copy link</MenuItem>
            </MenuContent>
          </Menu>
        </DialogContent>
      </Dialog>,
    )
    await user.click(screen.getByRole("button", { name: "Actions" }))
    const menu = await screen.findByRole("menu", { name: "Actions" })
    expect(inContent(menu, "dialog-content")).toBe(false)
    expect(menu.closest("[data-base-ui-portal]")).not.toBeNull()
    expect(menu.closest('[aria-hidden="true"], [inert]')).toBeNull()
  })

  it("a Select inside a Sheet portals the same way, and its trigger keeps the focus when it closes", async () => {
    const user = userEvent.setup()
    render(
      <Sheet open>
        <SheetContent closeLabel="Fermer">
          <SheetTitle>Filtres</SheetTitle>
          <Select defaultValue="ready">
            <SelectTrigger aria-label="Statut">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ready">Prêt</SelectItem>
              <SelectItem value="done">Terminé</SelectItem>
            </SelectContent>
          </Select>
        </SheetContent>
      </Sheet>,
    )
    const trigger = screen.getByRole("combobox", { name: "Statut" })
    await user.click(trigger)
    const list = await screen.findByRole("listbox")
    expect(inContent(list, "sheet-content")).toBe(false)
    expect(list.closest('[aria-hidden="true"], [inert]')).toBeNull()
    await user.keyboard("{Escape}")
    await vi.waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    // The first Escape closed the list only.
    expect(screen.getByRole("dialog", { name: "Filtres" })).toBeInTheDocument()
    await vi.waitFor(() => expect(trigger).toHaveFocus())
  })

  it("Tab in a ContextMenu inside a Dialog closes it and the focus goes back to its row, in the dialog", async () => {
    render(
      <Dialog open>
        <DialogContent closeLabel="Fermer">
          <DialogTitle>Commande</DialogTitle>
          <ContextMenu>
            <ContextMenuTrigger>
              <ListRows aria-label="Travaux">
                <ListRow value="J-1" title="24 casquettes" />
              </ListRows>
            </ContextMenuTrigger>
            <ContextMenuContent aria-label="Actions">
              <MenuItem>Ouvrir</MenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </DialogContent>
      </Dialog>,
    )
    const title = screen.getByText("24 casquettes", { selector: '[data-slot="list-row-title"]' })
    act(() => title.focus())
    fireEvent.keyDown(title, { key: "F10", shiftKey: true })
    const menu = await screen.findByRole("menu", { name: "Actions" })
    expect(inContent(menu, "dialog-content")).toBe(false)
    fireEvent.keyDown(menu, { key: "Tab" })
    await vi.waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await vi.waitFor(() => expect(title).toHaveFocus())
    expect(screen.getByRole("dialog", { name: "Commande" })).toBeInTheDocument()
  })

  it("a Picker inside a foreign dialog (no registry host) portals into that dialog", async () => {
    const user = userEvent.setup()
    render(
      <div role="dialog" aria-modal="true" aria-label="Radix" data-testid="foreign">
        <Picker label="Status" items={[{ value: "ready", label: "Ready" }]} value="ready" />
      </div>,
    )
    await user.click(screen.getByRole("combobox"))
    const popup = await vi.waitFor(() => {
      const found = document.querySelector('[data-slot="picker-content"]')
      if (!found) throw new Error("no picker yet")
      return found
    })
    expect(screen.getByTestId("foreign").contains(popup)).toBe(true)
  })
})

// v5.1.0 slice C (Δ-271 proposed): an option with a second line and a detail at its end.
describe("Picker option detail (Δ-271)", () => {
  const carriers = [
    { value: "direct", label: "Purolator", description: "Livraison directe", detail: "2 j" },
    { value: "pickup", label: "Cueillette", detail: "Gratuit" },
    { value: "post", label: "Postes Canada" },
  ]

  it("a Picker option with a description and a detail: two lines, the detail at its end, the description describing it (option-detail, Δ-271)", async () => {
    const user = userEvent.setup()
    render(<Picker label="Transporteur" items={carriers} value="pickup" />)
    await user.click(screen.getByRole("combobox"))
    const option = await screen.findByRole("option", { name: /Purolator/ })
    expect(option).toHaveAccessibleDescription("Livraison directe")
    expect(within(option).getByText("2 j")).toHaveAttribute("data-slot", "picker-option-detail")
    // The detail is a figure in the name; the second line only describes.
    expect(option).toHaveAccessibleName("Purolator, 2 j")
    expect(option, "a second line grows the row to 48, as a Menu item's (D-78)").toHaveClass("min-h-12")
    const detail = within(option).getByText("2 j")
    expect(detail).toHaveClass("[font-family:var(--font-numeric)]", "[font-variant-numeric:var(--font-numeric-variant)]")
    expect(screen.getByRole("option", { name: "Cueillette, Gratuit" })).not.toHaveAccessibleDescription()
    expect(screen.getByRole("option", { name: "Cueillette, Gratuit" })).not.toHaveClass("min-h-12")
    expect(screen.getByRole("option", { name: "Postes Canada" }).querySelector('[data-slot="picker-option-detail"]')).toBeNull()
  })

  it("finds an option by its description too (Δ-271)", () => {
    expect(pickerMatches(carriers[0], "directe")).toBe(true)
    expect(pickerMatches(carriers[0], "2 j")).toBe(false)
  })
})

// v5.1.0 slice C (Δ-272 proposed): an item that opens a page is a link, through the router's link
// (ban 17), so it keeps the link's own behaviour (a new tab, the address on hover) and the menu closes.
describe("MenuLinkItem (Δ-272)", () => {
  // A router's link, as Next's: an <a> that renders its children and handles its own click.
  const FakeLink = React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement>>((props, ref) => <a ref={ref} data-router="" {...props} />)
  FakeLink.displayName = "FakeLink"

  it("MenuLinkItem is a link in the menu, through the router's link (menu-link-item, ban 17, Δ-272)", async () => {
    const user = userEvent.setup()
    const followed = vi.fn((event: React.MouseEvent) => event.preventDefault())
    render(
      <Menu>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuContent aria-label="Actions">
          <MenuItem>Copier le lien</MenuItem>
          <MenuLinkItem render={<FakeLink href="/jobs/42" onClick={followed} />} description="Dans un nouvel écran">
            Ouvrir la fiche
          </MenuLinkItem>
        </MenuContent>
      </Menu>,
    )
    // Opened by the keys, on the first item (plan 3.5).
    act(() => screen.getByRole("button", { name: "Actions" }).focus())
    await user.keyboard("{Enter}")
    const item = await screen.findByRole("menuitem", { name: /^Ouvrir la fiche/ })
    expect(item.tagName).toBe("A")
    expect(item).toHaveAttribute("href", "/jobs/42")
    expect(item).toHaveAttribute("data-router")
    expect(item).toHaveAttribute("data-slot", "menu-link-item")
    expect(item, "a second line grows it to 48, as a MenuItem").toHaveClass("min-h-12")
    // The arrows reach it; Enter follows it and the menu closes.
    await vi.waitFor(() => expect(screen.getByRole("menuitem", { name: "Copier le lien" })).toHaveFocus())
    await user.keyboard("{ArrowDown}")
    expect(item).toHaveFocus()
    await user.keyboard("{Enter}")
    expect(followed).toHaveBeenCalledTimes(1)
    await vi.waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
  })

  it("a page outside the app takes a plain href, and never a destructive look (Δ-272)", async () => {
    const user = userEvent.setup()
    render(
      <Menu>
        <MenuTrigger>Aide</MenuTrigger>
        <MenuContent aria-label="Aide">
          <MenuLinkItem href="https://example.test/docs">Documentation</MenuLinkItem>
        </MenuContent>
      </Menu>,
    )
    await user.click(screen.getByRole("button", { name: "Aide" }))
    const item = await screen.findByRole("menuitem", { name: "Documentation" })
    expect(item).toHaveAttribute("href", "https://example.test/docs")
    expect(item).not.toHaveAttribute("data-variant", "destructive")
  })
})
