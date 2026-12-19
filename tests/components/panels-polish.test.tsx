import * as React from "react"
import { act, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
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
