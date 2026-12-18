import * as React from "react"
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { AlertActions, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Toaster, toast, undoStack } from "@/components/ui/toaster"

// Wave 2, slice 3 (W2-19, W2-20): the Toaster's undo model and ConfirmDialog's flows in jsdom (D-77,
// D-81 proposed). The timers against the real tokens, the pause on hover and focus, the stack of 3
// and the motion are measured in the browser: tests/e2e/overlays-slice3.spec.ts.

const ctrlZ = (target: Element | Window = window) => fireEvent.keyDown(target, { key: "z", ctrlKey: true })

beforeEach(() => {
  document.documentElement.lang = "fr-CA"
  undoStack.clear()
})

afterEach(() => {
  act(() => {
    toast.dismiss()
  })
  undoStack.clear()
  document.documentElement.style.removeProperty("--undo-window")
  document.documentElement.style.removeProperty("--task-undo-window")
})

describe("toast.undo and Ctrl+Z (W2-19)", () => {
  it("shows the change with Annuler, and Ctrl+Z puts it back after the toast closed", async () => {
    const onUndo = vi.fn()
    render(<Toaster />)
    act(() => {
      toast.undo("Commande archivée", onUndo, { description: "UD-1042" })
    })
    const shown = await screen.findByText("Commande archivée")
    const box = shown.closest('[data-slot="toast"]') as HTMLElement
    expect(within(box).getByRole("button", { name: /Annuler/ })).toHaveAttribute("aria-keyshortcuts", "Control+Z Meta+Z")
    expect(undoStack.size).toBe(1)

    act(() => {
      toast.dismiss()
    })
    await waitFor(() => expect(screen.queryByText("Commande archivée")).toBeNull())
    expect(undoStack.size).toBe(1)

    ctrlZ()
    await waitFor(() => expect(onUndo).toHaveBeenCalledTimes(1))
    expect(await screen.findByText("Annulé")).toBeInTheDocument()
    expect(undoStack.size).toBe(0)
  })

  it("runs the undo from the toast's own action once, and takes the entry off the stack", async () => {
    const onUndo = vi.fn()
    render(<Toaster />)
    act(() => {
      toast.undo("Job archived", onUndo, { lang: "en" })
    })
    await userEvent.click(await screen.findByRole("button", { name: /Undo/ }))
    await waitFor(() => expect(onUndo).toHaveBeenCalledTimes(1))
    expect(await screen.findByText("Undone")).toBeInTheDocument()
    ctrlZ()
    expect(onUndo).toHaveBeenCalledTimes(1)
  })

  it("undoes the newest change first", async () => {
    const order: string[] = []
    render(<Toaster />)
    act(() => {
      toast.undo("First", () => void order.push("first"))
      toast.undo("Second", () => void order.push("second"))
    })
    ctrlZ()
    await waitFor(() => expect(order).toEqual(["second"]))
    ctrlZ()
    await waitFor(() => expect(order).toEqual(["second", "first"]))
  })

  it("leaves Ctrl+Z to a text field, and to a key a control already handled", async () => {
    const onUndo = vi.fn()
    render(
      <>
        <Toaster />
        <input aria-label="Note" />
        <div contentEditable suppressContentEditableWarning data-testid="editable">
          text
        </div>
        <button type="button" onKeyDown={(event) => event.preventDefault()}>
          Handles its own keys
        </button>
      </>,
    )
    act(() => {
      toast.undo("Commande archivée", onUndo)
    })
    await screen.findByText("Commande archivée")
    ctrlZ(screen.getByRole("textbox", { name: "Note" }))
    ctrlZ(screen.getByTestId("editable"))
    ctrlZ(screen.getByRole("button", { name: "Handles its own keys" }))
    fireEvent.keyDown(window, { key: "z", ctrlKey: true, shiftKey: true })
    expect(onUndo).not.toHaveBeenCalled()
    expect(undoStack.size).toBe(1)
  })

  it("says Impossible d'annuler, and keeps saying it, when the undo fails", async () => {
    render(<Toaster />)
    act(() => {
      toast.undo("Commande déplacée", () => Promise.reject(new Error("refused")))
    })
    await screen.findByText("Commande déplacée")
    ctrlZ()
    const failed = await screen.findByText("Impossible d'annuler")
    const box = failed.closest('[data-slot="toast"]') as HTMLElement
    expect(box).toHaveAttribute("data-tone", "danger")
    expect(within(box).getByText("Commande déplacée")).toBeInTheDocument()
    expect(undoStack.size).toBe(0)
  })

  // v5.1.0 (Δ-279 proposed): why an undo failed, in the caller's words. A raw error message never
  // shows on its own; "Annulé" and "Impossible d'annuler" stay the words (D-77).
  it("an undo that fails says the caller's reason under Impossible d'annuler (undo-result-words, Δ-279)", async () => {
    const thrown = new Error("verrou")
    const reason = vi.fn(() => "Maya l'a déjà expédiée")
    render(<Toaster />)
    act(() => {
      toast.undo(
        "Statut : Prêt",
        () => {
          throw thrown
        },
        { reason },
      )
    })
    await userEvent.click(within((await screen.findByText("Statut : Prêt")).closest('[data-slot="toast"]') as HTMLElement).getByRole("button", { name: /Annuler/ }))
    const failed = await screen.findByText("Impossible d'annuler")
    const box = failed.closest('[data-slot="toast"]') as HTMLElement
    expect(box).toHaveAttribute("data-tone", "danger")
    expect(within(box).getByText("Maya l'a déjà expédiée")).toBeInTheDocument()
    expect(within(box).queryByText("Statut : Prêt")).toBeNull()
    expect(within(box).queryByText(/verrou/)).toBeNull()
    expect(reason).toHaveBeenCalledWith(thrown)
  })

  it("with no reason, or a reason that returns undefined, the line stays the change's title (Δ-279)", async () => {
    render(<Toaster />)
    act(() => {
      toast.undo("Statut : Prêt", () => Promise.reject(new Error("verrou")), { reason: () => undefined })
    })
    await screen.findByText("Statut : Prêt")
    ctrlZ()
    const box = (await screen.findByText("Impossible d'annuler")).closest('[data-slot="toast"]') as HTMLElement
    expect(within(box).getByText("Statut : Prêt")).toBeInTheDocument()
    expect(within(box).queryByText(/verrou/)).toBeNull()
  })

  it("a reason that throws keeps the title, and a redo that fails says the caller's reason too (Δ-279)", async () => {
    render(<Toaster />)
    act(() => {
      toast.undo("Statut : Prêt", () => Promise.reject(new Error("verrou")), {
        reason: () => {
          throw new Error("oops")
        },
      })
    })
    await screen.findByText("Statut : Prêt")
    ctrlZ()
    const box = (await screen.findByText("Impossible d'annuler")).closest('[data-slot="toast"]') as HTMLElement
    expect(within(box).getByText("Statut : Prêt")).toBeInTheDocument()
    act(() => {
      toast.dismiss()
    })
    act(() => {
      toast.undo("Prix : 12,50 $", () => undefined, {
        redo: () => Promise.reject(new Error("verrou")),
        reason: (error) => (error instanceof Error && error.message === "verrou" ? "La ligne est facturée" : undefined),
      })
    })
    await screen.findByText("Prix : 12,50 $")
    ctrlZ()
    await screen.findByText("Annulé")
    fireEvent.keyDown(window, { key: "z", ctrlKey: true, shiftKey: true })
    const redo = (await screen.findByText("Impossible de rétablir")).closest('[data-slot="toast"]') as HTMLElement
    expect(within(redo).getByText("La ligne est facturée")).toBeInTheDocument()
    expect(within(redo).queryByText("Prix : 12,50 $")).toBeNull()
  })

  it("holds a tick: nothing is sent until the window ends", async () => {
    document.documentElement.style.setProperty("--task-undo-window", "80ms")
    const onCommit = vi.fn()
    render(<Toaster />)
    act(() => {
      toast.undo("Tâche terminée", () => undefined, { hold: true, onCommit })
    })
    const shown = await screen.findByText("Tâche terminée")
    const box = shown.closest('[data-slot="toast"]') as HTMLElement
    expect(box).toHaveAttribute("data-scenario", "task")
    expect(box.querySelector('[data-slot="toast-countdown"]')).not.toBeNull()
    expect(onCommit).not.toHaveBeenCalled()
    await waitFor(() => expect(onCommit).toHaveBeenCalledTimes(1), { timeout: 4000 })
  })

  // Wave 2 open issue 8: sonner's <li> draws the box, outside the task region, so it saw no
  // --task-radius and its corner read the 6px fallback. The Toast copies its scenario onto the <li>,
  // so the corner reads the token wherever the toast is drawn (the browser's computed corner:
  // tests/e2e/task-tool-phone.ts).
  it("copies a hold's scenario, or the region's from `from`, onto sonner's box, and nothing onto a plain toast", async () => {
    const region = document.createElement("div")
    region.dataset.scenario = "task"
    const source = document.createElement("button")
    region.append(source)
    document.body.append(region)
    render(<Toaster />)
    act(() => {
      toast.undo("Tâche terminée", () => undefined, { hold: true })
      toast.success("Liste renommée", { from: source })
      toast("Lien copié")
    })
    const boxOf = async (title: string) => (await screen.findByText(title)).closest("[data-sonner-toast]") as HTMLElement
    expect(await boxOf("Tâche terminée")).toHaveAttribute("data-scenario", "task")
    expect(await boxOf("Liste renommée")).toHaveAttribute("data-scenario", "task")
    expect(await boxOf("Lien copié")).not.toHaveAttribute("data-scenario")
    region.remove()
  })

  it("sends nothing when a held tick is undone inside its window", async () => {
    const onCommit = vi.fn()
    const onUndo = vi.fn()
    render(<Toaster />)
    act(() => {
      toast.undo("Tâche terminée", onUndo, { hold: true, onCommit })
    })
    await screen.findByText("Tâche terminée")
    ctrlZ()
    await waitFor(() => expect(onUndo).toHaveBeenCalledTimes(1))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(onCommit).not.toHaveBeenCalled()
  })

  it("renders inside an open dialog, in its toast slot, where the page behind is inert", async () => {
    render(
      <>
        <Toaster />
        <Dialog open>
          <DialogContent closeLabel="Fermer">
            <DialogTitle>Partager</DialogTitle>
            <DialogDescription>Le lien de la commande.</DialogDescription>
          </DialogContent>
        </Dialog>
      </>,
    )
    await screen.findByRole("dialog")
    act(() => {
      toast.success("Lien copié")
    })
    const shown = await screen.findByText("Lien copié")
    expect(shown.closest('[data-slot="overlay-toast-slot"]')).not.toBeNull()
    expect(shown.closest('[role="dialog"]')).not.toBeNull()
  })

  // Wave 4 slice 5 (W4-30, Δ-211 proposed; the wave 2 review's "toasts already on screen move into an
  // opened ConfirmDialog's slot and its Tab order"): an Undo toast shown before the confirm opens moves
  // into the confirm, where the page behind is inert, and its Annuler is a Tab stop of the confirm's.
  it("moves an Undo toast already on screen into an opened ConfirmDialog and its Tab order (W4-30)", async () => {
    const user = userEvent.setup()
    const onUndo = vi.fn()
    function Page() {
      const [open, setOpen] = React.useState(false)
      return (
        <>
          <Toaster />
          <Button onClick={() => setOpen(true)}>Supprimer</Button>
          <ConfirmDialog open={open} onOpenChange={setOpen} title="Supprimer la commande" onConfirm={() => undefined} />
        </>
      )
    }
    render(<Page />)
    act(() => {
      toast.undo("Commande archivée", onUndo)
    })
    const shown = await screen.findByText("Commande archivée")
    expect(shown.closest('[data-slot="overlay-toast-slot"]')).toBeNull()
    await user.click(screen.getByRole("button", { name: "Supprimer" }))
    const confirm = await screen.findByRole("alertdialog")
    await waitFor(() => expect(screen.getByText("Commande archivée").closest('[data-slot="overlay-toast-slot"]')).not.toBeNull())
    expect(screen.getByText("Commande archivée").closest('[role="alertdialog"]')).toBe(confirm)
    // The confirm keeps the focus in itself; Tab reaches the toast's Annuler there.
    // The confirm's own Cancel also says Annuler: the toast's is its action.
    const annuler = within(screen.getByText("Commande archivée").closest('[data-slot="toast"]') as HTMLElement).getByRole("button", { name: /^Annuler/ })
    let reached = false
    for (let i = 0; i < 8 && !reached; i++) {
      await user.tab()
      reached = document.activeElement === annuler
      expect(confirm.contains(document.activeElement)).toBe(true)
    }
    expect(reached).toBe(true)
    await user.keyboard("{Enter}")
    expect(onUndo).toHaveBeenCalledTimes(1)
    // Closed, the Toaster goes back to <body>.
    act(() => {
      toast.undo("Commande déplacée", () => undefined)
    })
    await user.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    await waitFor(() => expect(screen.getByText("Commande déplacée").closest('[data-slot="overlay-toast-slot"]')).toBeNull())
  })

  it("names the tone for a screen reader, in the page's language", async () => {
    render(<Toaster />)
    act(() => {
      toast.success("Lien copié")
      toast.error("Impossible d'enregistrer", { lang: "en" })
    })
    const success = (await screen.findByText("Lien copié")).closest('[data-slot="toast"]') as HTMLElement
    expect(within(success).getByText("Succès :")).toHaveClass("sr-only")
    const error = (await screen.findByText("Impossible d'enregistrer")).closest('[data-slot="toast"]') as HTMLElement
    // French puts a no-break space before the colon; English none (wave 2 fix 9).
    expect(within(error).getByText("Error:")).toHaveClass("sr-only")
  })
})

describe("ConfirmDialog (W2-20)", () => {
  it("is an alertdialog whose Cancel takes the focus, and whose confirm repeats the title", async () => {
    render(<ConfirmDialog trigger={<Button>Supprimer</Button>} title="Supprimer 3 commandes" description="Elles ne reviennent pas." onConfirm={() => undefined} />)
    await userEvent.click(screen.getByRole("button", { name: "Supprimer" }))
    const dialog = await screen.findByRole("alertdialog", { name: "Supprimer 3 commandes" })
    expect(within(dialog).getByRole("button", { name: "Annuler" })).toHaveFocus()
    const confirm = within(dialog).getByRole("button", { name: "Supprimer 3 commandes" })
    expect(confirm).toHaveAttribute("data-variant", "destructive")
    expect(within(dialog).getByRole("button", { name: "Annuler" })).toHaveAttribute("data-variant", "outline")
  })

  it("takes the trash tier's secondary confirm, never the accent", async () => {
    render(<ConfirmDialog defaultOpen tone="trash" title="Mettre 2 fichiers à la corbeille" onConfirm={() => undefined} />)
    const dialog = await screen.findByRole("alertdialog")
    expect(within(dialog).getByRole("button", { name: "Mettre 2 fichiers à la corbeille" })).toHaveAttribute("data-variant", "secondary")
    expect(dialog.querySelector('[data-variant="default"]')).toBeNull()
  })

  // D-115, Kaleb (2026-12-16): "Neutral confirm, only when it can't be undone (Recommended)". A step
  // that cannot be taken back or sends something outside the app, and deletes nothing, confirms on
  // the accent; the focus, the keys and the hold are every tone's.
  it("takes the neutral tier's accent confirm, Cancel still focused, with the same hold and keys", async () => {
    let resolve!: () => void
    const onConfirm = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    const onOpenChange = vi.fn()
    render(
      <ConfirmDialog
        tone="neutral"
        trigger={<Button variant="outline">Commander</Button>}
        title="Passer la commande"
        description="Le fournisseur la reçoit tout de suite."
        onConfirm={onConfirm}
        onOpenChange={onOpenChange}
      />,
    )
    await userEvent.click(screen.getByRole("button", { name: "Commander" }))
    const dialog = await screen.findByRole("alertdialog", { name: "Passer la commande" })
    expect(dialog).toHaveAttribute("data-tone", "neutral")
    const cancel = within(dialog).getByRole("button", { name: "Annuler" })
    expect(cancel).toHaveFocus()
    expect(cancel).toHaveAttribute("data-variant", "outline")
    const confirm = within(dialog).getByRole("button", { name: "Passer la commande" })
    expect(confirm).toHaveAttribute("data-variant", "default")
    expect(dialog.querySelector('[data-variant="destructive"]')).toBeNull()
    // Enter on open presses Cancel, which has the focus: nothing is sent.
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    expect(onConfirm).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole("button", { name: "Commander" }))
    const again = await screen.findByRole("alertdialog")
    const press = within(again).getByRole("button", { name: "Passer la commande" })
    await userEvent.click(press)
    expect(press).toHaveAttribute("aria-busy", "true")
    // It holds while it runs (D-40), then closes when it resolves.
    await userEvent.keyboard("{Escape}")
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    await act(async () => resolve())
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it("does nothing on a press outside, and closes on Escape or Cancel", async () => {
    const onOpenChange = vi.fn()
    render(<ConfirmDialog defaultOpen title="Supprimer la commande" onConfirm={() => undefined} onOpenChange={onOpenChange} />)
    await screen.findByRole("alertdialog")
    const overlay = document.querySelector('[data-slot="dialog-overlay"]') as HTMLElement
    fireEvent.pointerDown(overlay)
    fireEvent.click(overlay)
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.objectContaining({ reason: "escape-key" }))
  })

  it("holds while the confirm runs, then closes when it resolves", async () => {
    let resolve!: () => void
    const onConfirm = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    render(<ConfirmDialog defaultOpen title="Supprimer la commande" onConfirm={onConfirm} />)
    const dialog = await screen.findByRole("alertdialog")
    const confirm = within(dialog).getByRole("button", { name: "Supprimer la commande" })
    await userEvent.click(confirm)
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(confirm).toHaveAttribute("aria-busy", "true")
    // Escape and Cancel wait while it runs (D-40); a second press does not run it again.
    await userEvent.keyboard("{Escape}")
    await userEvent.click(within(dialog).getByRole("button", { name: "Annuler" }))
    await userEvent.click(confirm)
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    expect(onConfirm).toHaveBeenCalledTimes(1)
    await act(async () => resolve())
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
  })

  it("stays open with the error in an inline Alert when the confirm rejects, and can be pressed again", async () => {
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error("Le serveur refuse.")).mockResolvedValueOnce(undefined)
    render(<ConfirmDialog defaultOpen title="Supprimer la commande" onConfirm={onConfirm} />)
    const dialog = await screen.findByRole("alertdialog")
    await userEvent.click(within(dialog).getByRole("button", { name: "Supprimer la commande" }))
    const alert = await within(dialog).findByRole("alert")
    expect(alert).toHaveTextContent("L'action a échoué")
    expect(alert).toHaveTextContent("Le serveur refuse.")
    expect(within(dialog).getByRole("button", { name: "Supprimer la commande" })).not.toHaveAttribute("aria-busy")
    await userEvent.click(within(dialog).getByRole("button", { name: "Supprimer la commande" }))
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    expect(onConfirm).toHaveBeenCalledTimes(2)
  })

  it("speaks English on an English page, and every word is a prop", async () => {
    document.documentElement.lang = "en"
    const { unmount } = render(<ConfirmDialog defaultOpen title="Delete 3 jobs" onConfirm={() => undefined} />)
    expect(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Cancel" })).toBeInTheDocument()
    unmount()
    render(<ConfirmDialog defaultOpen title="Delete 3 jobs" confirmLabel="Delete them" cancelLabel="Keep them" onConfirm={() => undefined} />)
    const dialog = await screen.findByRole("alertdialog")
    expect(within(dialog).getByRole("button", { name: "Keep them" })).toBeInTheDocument()
    expect(within(dialog).getByRole("button", { name: "Delete them" })).toBeInTheDocument()
  })

  it("points nothing at a missing description", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined)
    render(<ConfirmDialog defaultOpen title="Supprimer la commande" onConfirm={() => undefined} />)
    const dialog = await screen.findByRole("alertdialog")
    const described = dialog.getAttribute("aria-describedby")
    if (described) expect(document.getElementById(described)).not.toBeNull()
    expect(warn.mock.calls.flat().join(" ")).not.toMatch(/Description|aria-describedby/)
    warn.mockRestore()
  })

  it("announces its children with the description: a warning there is part of what is read (Δ-255)", () => {
    render(
      <ConfirmDialog defaultOpen title="Fermer la boutique" description="Les commandes s'arrêtent." onConfirm={() => undefined}>
        <p>3 personnes sont sous le minimum.</p>
      </ConfirmDialog>,
    )
    expect(screen.getByRole("alertdialog")).toHaveAccessibleDescription("Les commandes s'arrêtent. 3 personnes sont sous le minimum.")
  })

  it("with no description, its children alone describe it; with children false, nothing dangles (Δ-255)", () => {
    const { rerender } = render(<ConfirmDialog defaultOpen title="Fermer" onConfirm={() => undefined}><p>3 personnes sous le minimum.</p></ConfirmDialog>)
    expect(screen.getByRole("alertdialog")).toHaveAccessibleDescription("3 personnes sous le minimum.")
    rerender(<ConfirmDialog defaultOpen title="Fermer" description="Les commandes s'arrêtent." onConfirm={() => undefined}>{false}</ConfirmDialog>)
    const dialog = screen.getByRole("alertdialog")
    for (const id of (dialog.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean)) expect(document.getElementById(id)).not.toBeNull()
    expect(dialog.querySelector('[data-slot="confirm-dialog-body"]')).toBeNull()
  })
})

// v5.1.0 (Δ-278 proposed): a server's refusal carries its causes and a way forward ("changed since,
// Reload"); the danger Alert holds what the caller draws from the error, in place of its message.
class ChangedSince extends Error {
  constructor(readonly by: string) {
    super("changed-since")
  }
}

describe("A refusal with its causes and actions (confirm-refusal-actions, Δ-278)", () => {
  it("draws the caller's causes and actions in the alert, and retry runs onConfirm again", async () => {
    const thrown = new ChangedSince("Maya")
    const onConfirm = vi.fn().mockRejectedValueOnce(thrown).mockResolvedValueOnce(undefined)
    const seen: unknown[] = []
    render(
      <ConfirmDialog
        defaultOpen
        tone="neutral"
        title="Fermer la boutique"
        onConfirm={onConfirm}
        refusal={({ error, retry }) => {
          seen.push(error)
          return (
            <>
              <AlertDescription>Modifiée par {(error as ChangedSince).by}</AlertDescription>
              <AlertActions>
                <Button size="compact" variant="secondary" onClick={retry}>
                  Réessayer
                </Button>
              </AlertActions>
            </>
          )
        }}
      />,
    )
    const dialog = await screen.findByRole("alertdialog")
    await userEvent.click(within(dialog).getByRole("button", { name: "Fermer la boutique" }))
    const alert = await within(dialog).findByRole("alert")
    expect(alert).toHaveTextContent("L'action a échoué")
    expect(alert).toHaveTextContent("Modifiée par Maya")
    // The caller's words take the place of the error's own message.
    expect(alert).not.toHaveTextContent("changed-since")
    // The thrown value reaches the caller as it was thrown.
    expect(seen.at(-1)).toBe(thrown)
    await userEvent.click(within(alert).getByRole("button", { name: "Réessayer" }))
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    expect(onConfirm).toHaveBeenCalledTimes(2)
  })

  it("retry hides the refusal, holds the confirm while it runs, and keeps the focus in the dialog", async () => {
    let reject!: (error: unknown) => void
    const onConfirm = vi
      .fn()
      .mockRejectedValueOnce(new ChangedSince("Maya"))
      .mockImplementationOnce(() => new Promise<void>((_, r) => (reject = r)))
    render(
      <ConfirmDialog
        defaultOpen
        title="Supprimer la commande"
        onConfirm={onConfirm}
        refusal={({ retry }) => (
          <AlertActions>
            <Button size="compact" variant="secondary" onClick={retry}>
              Réessayer
            </Button>
          </AlertActions>
        )}
      />,
    )
    const dialog = await screen.findByRole("alertdialog")
    const confirm = within(dialog).getByRole("button", { name: "Supprimer la commande" })
    await userEvent.click(confirm)
    await userEvent.click(await within(dialog).findByRole("button", { name: "Réessayer" }))
    expect(within(dialog).queryByRole("alert")).toBeNull()
    expect(confirm).toHaveAttribute("aria-busy", "true")
    // The pressed control is gone: the confirm, which shows the wait, takes the focus.
    expect(confirm).toHaveFocus()
    await act(async () => reject(new ChangedSince("Léa")))
    expect(await within(dialog).findByRole("alert")).toBeInTheDocument()
    expect(onConfirm).toHaveBeenCalledTimes(2)
  })

  it("close from the refusal closes the dialog and returns the focus to the trigger", async () => {
    const onOpenChange = vi.fn()
    render(
      <ConfirmDialog
        trigger={<Button>Clôturer</Button>}
        title="Clôturer le bon de travail"
        onConfirm={() => Promise.reject(new ChangedSince("Maya"))}
        onOpenChange={onOpenChange}
        refusal={({ close }) => (
          <>
            <AlertDescription>Le bon a changé depuis son ouverture.</AlertDescription>
            <AlertActions>
              <Button size="compact" variant="secondary" onClick={close}>
                Recharger
              </Button>
            </AlertActions>
          </>
        )}
      />,
    )
    const trigger = screen.getByRole("button", { name: "Clôturer" })
    await userEvent.click(trigger)
    const dialog = await screen.findByRole("alertdialog")
    await userEvent.click(within(dialog).getByRole("button", { name: "Clôturer le bon de travail" }))
    await userEvent.click(await within(dialog).findByRole("button", { name: "Recharger" }))
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    expect(onOpenChange).toHaveBeenLastCalledWith(false, undefined)
    await waitFor(() => expect(trigger).toHaveFocus())
    // Opened again, it starts clean: no refusal from the last time.
    await userEvent.click(trigger)
    expect(within(await screen.findByRole("alertdialog")).queryByRole("alert")).toBeNull()
  })

  it("without refusal, the error's message shows as before; a refusal that returns nothing keeps it too", async () => {
    const { unmount } = render(<ConfirmDialog defaultOpen title="Supprimer la commande" onConfirm={() => Promise.reject(new Error("Le serveur refuse."))} />)
    let dialog = await screen.findByRole("alertdialog")
    await userEvent.click(within(dialog).getByRole("button", { name: "Supprimer la commande" }))
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Le serveur refuse.")
    unmount()
    render(
      <ConfirmDialog
        defaultOpen
        title="Supprimer la commande"
        onConfirm={() => {
          throw new Error("Le serveur refuse.")
        }}
        refusal={({ error }) => (error instanceof ChangedSince ? <AlertDescription>Modifiée</AlertDescription> : undefined)}
      />,
    )
    dialog = await screen.findByRole("alertdialog")
    await userEvent.click(within(dialog).getByRole("button", { name: "Supprimer la commande" }))
    const alert = await within(dialog).findByRole("alert")
    expect(alert).toHaveTextContent("Le serveur refuse.")
    expect(alert).not.toHaveTextContent("Modifiée")
  })

  // The final review: React's usual condition, `error instanceof ChangedSince && <...>`, gives false
  // for an error the page does not know. What a condition gives where there is nothing (false, true,
  // null, undefined), a blank string and an empty list draw nothing, so the message line shows, as
  // picker.tsx's hasText reads a second line.
  it("a refusal that draws nothing a condition gives keeps the message line: false, true, a blank string (Δ-278)", async () => {
    const nothing: React.ReactNode[] = [false, true, null, undefined, "", "   ", []]
    for (const drawn of nothing) {
      const { unmount } = render(<ConfirmDialog defaultOpen title="Supprimer la commande" onConfirm={() => Promise.reject(new Error("Le serveur refuse."))} refusal={() => drawn} />)
      const dialog = await screen.findByRole("alertdialog")
      await userEvent.click(within(dialog).getByRole("button", { name: "Supprimer la commande" }))
      const alert = await within(dialog).findByRole("alert")
      expect(alert, JSON.stringify(drawn) ?? "undefined").toHaveTextContent("Le serveur refuse.")
      unmount()
    }
    // The usual form: the error it knows draws its cause, the one it does not keeps the message line.
    for (const [thrown, said, unsaid] of [
      [new Error("Le serveur refuse."), "Le serveur refuse.", "Modifiée"],
      [new ChangedSince("Maya"), "Modifiée par Maya", "changed-since"],
    ] as const) {
      const { unmount } = render(
        <ConfirmDialog
          defaultOpen
          title="Supprimer la commande"
          onConfirm={() => Promise.reject(thrown)}
          refusal={({ error }) => error instanceof ChangedSince && <AlertDescription>Modifiée par {error.by}</AlertDescription>}
        />,
      )
      const dialog = await screen.findByRole("alertdialog")
      await userEvent.click(within(dialog).getByRole("button", { name: "Supprimer la commande" }))
      const alert = await within(dialog).findByRole("alert")
      expect(alert).toHaveTextContent(said)
      expect(alert).not.toHaveTextContent(unsaid)
      unmount()
    }
  })
})
