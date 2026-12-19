import * as React from "react"
import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "@/components/ui/context-menu"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { ListRow, ListRows } from "@/components/ui/list-row"
import { MenuItem } from "@/components/ui/menu"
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
