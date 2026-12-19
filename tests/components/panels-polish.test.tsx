import * as React from "react"
import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { BREADCRUMBS_WORDS, Breadcrumbs } from "@/components/ui/breadcrumbs"
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "@/components/ui/context-menu"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { ListRow, ListRows } from "@/components/ui/list-row"
import { MenuItem } from "@/components/ui/menu"
import { PAGINATION_WORDS, Pagination, paginationRange } from "@/components/ui/pagination"
import { BREADCRUMBS_WORDS as STATIC_BREADCRUMBS_WORDS, markup as staticBreadcrumbs } from "../../js/static/breadcrumbs"
import { PAGINATION_WORDS as STATIC_PAGINATION_WORDS, markup as staticPagination, paginationRange as staticRange } from "../../js/static/pagination"
import { Table, TableBody, TableCaption, TableCell, TableRow } from "@/components/ui/table"
import { Toaster, toast, undoStack } from "@/components/ui/toaster"

// v5.2.0 slice 4 (panels, tokens and static, ECH-527): the registry half of its findings. The static
// half is tests/component-css.test.mjs and tests/static-build.test.mjs; the browser half,
// tests/e2e/panels-polish.spec.ts.

// P-16: a dialog's own name outranks an error inside it. In operations DialogTitle is --text-h2 (16px),
// one step over the body; presentation keeps --text-h3 (20px). AlertTitle is the body size.
describe("a dialog's title and its alert's (P-16)", () => {
  it("DialogTitle takes --text-h2 in operations and keeps --text-h3 elsewhere", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Passer la commande</DialogTitle>
          <DialogDescription>Le fournisseur la reçoit tout de suite.</DialogDescription>
        </DialogContent>
      </Dialog>,
    )
    const title = screen.getByText("Passer la commande")
    expect(title.className).toContain("text-[length:var(--text-h3)]")
    expect(title.className).toContain("[:is([data-design=operations],.design-operations)_&]:text-[length:var(--text-h2)]")
  })

  it("AlertTitle is the body size, whatever it sits in", () => {
    render(
      <Alert tone="danger">
        <AlertTitle>L'action a échoué</AlertTitle>
        <AlertDescription>Le prix a changé.</AlertDescription>
      </Alert>,
    )
    expect(screen.getByText("L'action a échoué").className).toContain("text-[length:var(--text-body)]")
  })
})

// P-18: the undo toast is read in a glance, and the Ctrl and Z keycaps beside "Annuler" cost its text
// the line. The keys stay where they are heard and hovered: aria-keyshortcuts, and a tooltip title in
// the platform's words (Ctrl+Z, or ⌘Z on a Mac).
describe("the undo toast's action (P-18)", () => {
  afterEach(() => {
    act(() => {
      toast.dismiss()
    })
    undoStack.clear()
  })

  it("shows no keycaps; the shortcut is in aria-keyshortcuts and in its title", async () => {
    render(<Toaster />)
    act(() => {
      toast.undo("Commande archivée", () => undefined, { description: "UD-1042, casquettes marine" })
    })
    const shown = await screen.findByText("Commande archivée")
    const box = shown.closest('[data-slot="toast"]') as HTMLElement
    const action = within(box).getByRole("button", { name: "Annuler" })
    expect(action.querySelector('[data-slot="kbd-group"], kbd')).toBeNull()
    expect(action).toHaveAttribute("aria-keyshortcuts", "Control+Z Meta+Z")
    expect(action).toHaveAttribute("title", "Ctrl+Z")
  })
})

// Q-12: TableCaption starts at the table's start, so a table wider than its region keeps it in view.
describe("a table's caption (Q-12)", () => {
  it("TableCaption is aligned to the start, not centred", () => {
    render(
      <Table scrollLabel="Stock bas">
        <TableCaption>Articles sous le seuil</TableCaption>
        <TableBody>
          <TableRow>
            <TableCell>PC54</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )
    expect(screen.getByText("Articles sous le seuil").className).toContain("text-start")
  })
})

// Q-13: a static row (Δ-261, nothing to open) has no peek and often no context menu, so its only control
// had no keyboard route once ListRows took it out of the Tab order (WCAG 2.1.1). Space on its title
// presses its first control; with no context menu around the list, its controls stay in the Tab order.
describe("a static row's keyboard route (Q-13)", () => {
  function Machine({ onSwitch, onOpen, keys = "none" }: { onSwitch: () => void; onOpen?: () => void; keys?: "none" | "list" }) {
    return (
      <ListRows aria-label="Machines" keys={keys}>
        <ListRow
          value="m1"
          title="Brother PR1050X"
          onOpen={onOpen}
          controls={
            <>
              <button type="button" disabled>
                Éteinte
              </button>
              <button type="button" onClick={onSwitch}>
                Arrêter
              </button>
              <button type="button">Réglages</button>
            </>
          }
        />
      </ListRows>
    )
  }

  it("Space on the title presses the row's first control that works, and the page does not scroll", () => {
    const onSwitch = vi.fn()
    render(<Machine onSwitch={onSwitch} />)
    const title = screen.getByText("Brother PR1050X")
    act(() => title.focus())
    const space = fireEvent.keyDown(title, { key: " ", code: "Space" })
    expect(onSwitch).toHaveBeenCalledTimes(1)
    expect(space, "Space's scroll is held").toBe(false)
    fireEvent.keyDown(title, { key: "Enter" })
    expect(onSwitch).toHaveBeenCalledTimes(1)
  })

  it("with no context menu its controls stay in the Tab order", () => {
    render(<Machine onSwitch={() => undefined} keys="list" />)
    const row = screen.getByText("Brother PR1050X").closest("li")!
    expect(within(row).getByRole("button", { name: "Arrêter" })).not.toHaveAttribute("tabindex", "-1")
    expect(within(row).getByRole("button", { name: "Réglages" })).not.toHaveAttribute("tabindex", "-1")
  })

  it("a row that opens keeps the one Tab stop, and Space on its title presses nothing", () => {
    const onSwitch = vi.fn()
    render(<Machine onSwitch={onSwitch} onOpen={() => undefined} />)
    const row = screen.getByRole("button", { name: "Brother PR1050X" }).closest("li")!
    expect(within(row).getByRole("button", { name: "Arrêter" })).toHaveAttribute("tabindex", "-1")
    fireEvent.keyDown(screen.getByRole("button", { name: "Brother PR1050X" }), { key: " " })
    expect(onSwitch).not.toHaveBeenCalled()
  })

  it("a static row in a list with a context menu leaves its controls to the menu, out of the Tab order", () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger className="contents">
          <Machine onSwitch={() => undefined} keys="list" />
        </ContextMenuTrigger>
        <ContextMenuContent>
          <MenuItem>Arrêter</MenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    )
    const row = screen.getByText("Brother PR1050X").closest("li")!
    expect(within(row).getByRole("button", { name: "Arrêter" })).toHaveAttribute("tabindex", "-1")
  })
})

// Q-16: the static helpers are twins of the React parts: the same words, the same page range, and the
// same elements and attributes (React's data-slot aside).
describe("the static breadcrumbs and pagination are their React twins (Q-16)", () => {
  /** Each element as its tag, its sorted attributes (no data-slot) and its own text, in document order. */
  const outline = (root: Element) =>
    [root, ...root.querySelectorAll("*")].map((node) => {
      const attrs = [...node.attributes].filter((a) => a.name !== "data-slot").map((a) => `${a.name}=${a.value}`).sort().join(" ")
      const text = [...node.childNodes].filter((child) => child.nodeType === 3).map((child) => child.textContent).join("")
      return `${node.tagName.toLowerCase()}[${attrs}]${text}`
    })
  const parse = (html: string) => {
    const host = document.createElement("div")
    host.innerHTML = html
    return host.firstElementChild!
  }

  it("the words and the range are the registry's", () => {
    for (const lang of ["fr", "en"] as const) {
      expect(STATIC_PAGINATION_WORDS[lang].previous).toBe(PAGINATION_WORDS[lang].previous)
      expect(STATIC_PAGINATION_WORDS[lang].next).toBe(PAGINATION_WORDS[lang].next)
      expect(STATIC_PAGINATION_WORDS[lang].label).toBe(PAGINATION_WORDS[lang].label)
      expect(STATIC_PAGINATION_WORDS[lang].page(5, 12)).toBe(PAGINATION_WORDS[lang].page(5, 12))
      expect(STATIC_BREADCRUMBS_WORDS[lang].label).toBe(BREADCRUMBS_WORDS[lang].label)
    }
    for (let count = 0; count <= 14; count += 1)
      for (let page = 0; page <= count + 1; page += 1) for (const siblings of [0, 1, 2]) expect(staticRange(page, count, siblings)).toEqual(paginationRange(page, count, siblings))
  })

  it("Pagination with addresses and the static pagination draw the same elements", () => {
    for (const [page, count] of [[1, 2], [5, 12], [12, 12]]) {
      const { container } = render(<Pagination page={page} pageCount={count} href={(n) => `?page=${n}`} label="Pages du catalogue" lang="fr" />)
      expect(outline(parse(staticPagination({ page, pageCount: count, href: "?page={page}", label: "Pages du catalogue" })))).toEqual(outline(container.firstElementChild!))
    }
  })

  it("Breadcrumbs and the static breadcrumbs draw the same elements", () => {
    const items = [{ label: "Catalogue", href: "./" }, { label: "Sans lien" }, { label: "Casquette brodée" }]
    const { container } = render(<Breadcrumbs items={items} lang="fr" />)
    expect(outline(parse(staticBreadcrumbs({ items })))).toEqual(outline(container.firstElementChild!))
  })
})
