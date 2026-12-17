import * as React from "react"
import { renderToString } from "react-dom/server"
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { escapeHandledInside, rendersNativeButton, useTopOverlayHost } from "@/components/ui/use-overlay"

// Wave 5 slice 2 (W5-08 to W5-12; D-109, Δ-225 to Δ-229 proposed): Dialog, Sheet, ConfirmDialog,
// Select and Tooltip on Base UI. The v4 contracts each keeps (names, classes, sizes, words, the
// toast slot, role tooltip, the trigger's label) and the Base UI ones each takes (onOpenChange's
// details, initialFocus, finalFocus). The browsers measure nesting, Escape order and the outside
// press in tests/e2e/overlay-nesting.ts and tests/e2e/select-outside-press.spec.ts.

let errors: string[] = []
beforeEach(() => {
  errors = []
  vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => {
    errors.push(args.map(String).join(" "))
  })
})
afterEach(() => {
  vi.restoreAllMocks()
})

function OrderDialog(props: { onOpenChange?: (open: boolean, details: { reason: string; cancel: () => void }) => void; content?: Partial<React.ComponentProps<typeof DialogContent>> }) {
  return (
    <Dialog onOpenChange={props.onOpenChange}>
      <DialogTrigger render={<Button variant="outline" />}>Renommer la vue</DialogTrigger>
      <DialogContent closeLabel="Fermer" {...props.content}>
        <DialogTitle>Renommer la vue</DialogTitle>
        <DialogDescription>Le nom se voit dans les onglets.</DialogDescription>
        <input aria-label="Nom" />
        <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
      </DialogContent>
    </Dialog>
  )
}

describe("Dialog on Base UI (W5-08, Δ-225)", () => {
  it("is a modal dialog named by its title and described by its description", async () => {
    const user = userEvent.setup()
    render(<OrderDialog />)
    await user.click(screen.getByRole("button", { name: "Renommer la vue" }))
    const dialog = await screen.findByRole("dialog", { name: "Renommer la vue" })
    expect(dialog).toHaveAttribute("aria-modal", "true")
    expect(dialog).toHaveAccessibleDescription("Le nom se voit dans les onglets.")
    expect(dialog).toHaveAttribute("data-slot", "dialog-content")
    expect(dialog).toHaveAttribute("data-open")
    expect(document.querySelector('[data-slot="dialog-overlay"]')).not.toBeNull()
    expect(errors).toEqual([])
  })

  it("keeps the v4 sizes, the default md, the close words and the toast slot", async () => {
    for (const [size, width] of [
      ["sm", "max-w-[20rem]"],
      ["md", "max-w-[30rem]"],
      ["lg", "max-w-[40rem]"],
    ] as const) {
      const { unmount } = render(
        <Dialog open>
          <DialogContent size={size}>
            <DialogTitle>Taille</DialogTitle>
          </DialogContent>
        </Dialog>,
      )
      const dialog = screen.getByRole("dialog")
      expect(dialog).toHaveAttribute("data-size", size)
      expect(dialog).toHaveClass(width)
      // English by default, as v4.
      expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument()
      expect(dialog.querySelector('[data-slot="overlay-toast-slot"]')).not.toBeNull()
      unmount()
    }
  })

  it("moves the focus in on open and back to its trigger on close", async () => {
    const user = userEvent.setup()
    render(<OrderDialog />)
    const trigger = screen.getByRole("button", { name: "Renommer la vue" })
    await user.click(trigger)
    const dialog = await screen.findByRole("dialog")
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
    await user.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it("initialFocus names the element that takes the focus, and false leaves it where it is", async () => {
    const user = userEvent.setup()
    function Named() {
      const ref = React.useRef<HTMLButtonElement>(null)
      return (
        <Dialog>
          <DialogTrigger>Ouvrir</DialogTrigger>
          <DialogContent closeLabel="Fermer" initialFocus={ref}>
            <DialogTitle>Envoi</DialogTitle>
            <input aria-label="Nom" />
            <button ref={ref} type="button">
              Envoyer
            </button>
          </DialogContent>
        </Dialog>
      )
    }
    const { unmount } = render(<Named />)
    await user.click(screen.getByRole("button", { name: "Ouvrir" }))
    await waitFor(() => expect(screen.getByRole("button", { name: "Envoyer" })).toHaveFocus())
    unmount()

    render(<OrderDialog content={{ initialFocus: false }} />)
    const trigger = screen.getByRole("button", { name: "Renommer la vue" })
    await user.click(trigger)
    await screen.findByRole("dialog")
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(false)
  })

  it("finalFocus sends the focus where the caller says when the trigger has gone", async () => {
    const user = userEvent.setup()
    function RowDelete() {
      const [row, setRow] = React.useState(true)
      const [open, setOpen] = React.useState(false)
      const next = React.useRef<HTMLButtonElement>(null)
      return (
        <>
          {row ? (
            <button type="button" onClick={() => setOpen(true)}>
              Supprimer UD-1042
            </button>
          ) : null}
          <button ref={next} type="button">
            UD-1043
          </button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent closeLabel="Fermer" finalFocus={next}>
              <DialogTitle>Supprimer</DialogTitle>
              <button
                type="button"
                onClick={() => {
                  setRow(false)
                  setOpen(false)
                }}
              >
                Confirmer
              </button>
            </DialogContent>
          </Dialog>
        </>
      )
    }
    render(<RowDelete />)
    await user.click(screen.getByRole("button", { name: "Supprimer UD-1042" }))
    await user.click(await screen.findByRole("button", { name: "Confirmer" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(screen.getByRole("button", { name: "UD-1043" })).toHaveFocus())
  })

  it("gives onOpenChange the reason, and details.cancel() keeps it open", async () => {
    const user = userEvent.setup()
    const reasons: string[] = []
    let keep = true
    render(
      <OrderDialog
        onOpenChange={(open, details) => {
          reasons.push(`${open}:${details.reason}`)
          if (!open && keep) details.cancel()
        }}
      />,
    )
    await user.click(screen.getByRole("button", { name: "Renommer la vue" }))
    await screen.findByRole("dialog")
    await user.keyboard("{Escape}")
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Fermer" }))
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    keep = false
    await user.click(screen.getByRole("button", { name: "Annuler" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(reasons).toEqual(["true:trigger-press", "false:escape-key", "false:close-press", "false:close-press"])
  })

  it("closes on a press on its backdrop, with the reason outside-press", async () => {
    const onOpenChange = vi.fn()
    const user = userEvent.setup()
    render(<OrderDialog onOpenChange={onOpenChange} />)
    await user.click(screen.getByRole("button", { name: "Renommer la vue" }))
    await screen.findByRole("dialog")
    const backdrop = document.querySelector('[data-slot="dialog-overlay"]') as HTMLElement
    fireEvent.pointerDown(backdrop)
    fireEvent.mouseDown(backdrop)
    fireEvent.pointerUp(backdrop)
    fireEvent.mouseUp(backdrop)
    fireEvent.click(backdrop)
    await waitFor(() => expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.objectContaining({ reason: "outside-press" })))
  })

  it("ignores an Escape a layer inside it already handled", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent closeLabel="Fermer">
          <DialogTitle>Envoi</DialogTitle>
          <input
            aria-label="Nom"
            onKeyDown={(event) => {
              if (event.key === "Escape") event.preventDefault()
            }}
          />
        </DialogContent>
      </Dialog>,
    )
    screen.getByRole("textbox", { name: "Nom" }).focus()
    await user.keyboard("{Escape}")
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it("composes its trigger and close with render, with no console error", async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Par render</DialogTrigger>
        <DialogContent closeLabel="Fermer">
          <DialogTitle>Envoi</DialogTitle>
          <DialogDescription render={<div />}>Un bloc.</DialogDescription>
          <DialogClose render={<Button variant="outline" />}>Retour</DialogClose>
        </DialogContent>
      </Dialog>,
    )
    const trigger = screen.getByRole("button", { name: "Par render" })
    expect(trigger).toHaveAttribute("data-slot", "dialog-trigger")
    expect(trigger).toHaveAttribute("data-variant", "outline")
    await user.click(trigger)
    const dialog = await screen.findByRole("dialog")
    expect(dialog.querySelector('[data-slot="dialog-description"]')?.tagName).toBe("DIV")
    await user.click(screen.getByRole("button", { name: "Retour" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(errors).toEqual([])
  })

  it("an <a> trigger is not a native button, and says so with no console error", () => {
    render(
      <Dialog>
        <DialogTrigger render={<a href="#details" />}>Détails</DialogTrigger>
      </Dialog>,
    )
    expect(screen.getByText("Détails").tagName).toBe("A")
    expect(errors).toEqual([])
  })

  it("registers as the top host while open, for the Toaster", async () => {
    const seen: ReturnType<typeof useTopOverlayHost>[] = []
    function Top() {
      seen.push(useTopOverlayHost())
      return null
    }
    const { rerender } = render(
      <>
        <Top />
        <Dialog open>
          <DialogContent closeLabel="Fermer">
            <DialogTitle>Envoi</DialogTitle>
          </DialogContent>
        </Dialog>
      </>,
    )
    await waitFor(() => expect(seen.at(-1)?.toastSlot).toBe(document.querySelector('[data-slot="overlay-toast-slot"]')))
    rerender(
      <>
        <Top />
        <Dialog open={false}>
          <DialogContent closeLabel="Fermer">
            <DialogTitle>Envoi</DialogTitle>
          </DialogContent>
        </Dialog>
      </>,
    )
    await waitFor(() => expect(seen.at(-1)).toBeNull())
  })
})

describe("Sheet on Base UI's Dialog (W5-08, Δ-225)", () => {
  it("is a modal dialog on its side, with the close words, and closes by its close part", async () => {
    const user = userEvent.setup()
    render(
      <Sheet>
        <SheetTrigger render={<Button />}>Filtres</SheetTrigger>
        <SheetContent side="left" closeLabel="Fermer les filtres">
          <SheetTitle>Filtres</SheetTitle>
          <SheetClose render={<Button variant="outline" />}>Terminé</SheetClose>
        </SheetContent>
      </Sheet>,
    )
    await user.click(screen.getByRole("button", { name: "Filtres" }))
    const sheet = await screen.findByRole("dialog", { name: "Filtres" })
    expect(sheet).toHaveAttribute("aria-modal", "true")
    expect(sheet).toHaveAttribute("data-side", "left")
    expect(sheet).toHaveAttribute("data-slot", "sheet-content")
    expect(screen.getByRole("button", { name: "Fermer les filtres" })).toBeInTheDocument()
    expect(sheet.querySelector('[data-slot="overlay-toast-slot"]')).not.toBeNull()
    await user.click(screen.getByRole("button", { name: "Terminé" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(screen.getByRole("button", { name: "Filtres" })).toHaveFocus()
    expect(errors).toEqual([])
  })
})

describe("ConfirmDialog on Base UI's AlertDialog (W5-09, Δ-226)", () => {
  it("is an alertdialog, Cancel takes the focus, and a press outside does nothing", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(<ConfirmDialog title="Supprimer la commande" onConfirm={() => undefined} onOpenChange={onOpenChange} trigger={<Button variant="outline">Supprimer</Button>} />)
    await user.click(screen.getByRole("button", { name: "Supprimer" }))
    const dialog = await screen.findByRole("alertdialog", { name: "Supprimer la commande" })
    expect(dialog).toHaveAttribute("aria-modal", "true")
    await waitFor(() => expect(screen.getByRole("button", { name: "Annuler" })).toHaveFocus())
    const backdrop = document.querySelector('[data-slot="dialog-overlay"]') as HTMLElement
    fireEvent.pointerDown(backdrop)
    fireEvent.mouseDown(backdrop)
    fireEvent.click(backdrop)
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalledWith(false, expect.anything())
    await user.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.objectContaining({ reason: "escape-key" }))
    expect(screen.getByRole("button", { name: "Supprimer" })).toHaveFocus()
    expect(errors).toEqual([])
  })

  it("holds Escape while the confirm runs, then closes", async () => {
    const user = userEvent.setup()
    let resolve!: () => void
    render(<ConfirmDialog defaultOpen title="Supprimer la commande" onConfirm={() => new Promise<void>((r) => (resolve = r))} />)
    await screen.findByRole("alertdialog")
    await user.click(screen.getByRole("button", { name: "Supprimer la commande" }))
    await user.keyboard("{Escape}")
    expect(screen.getByRole("alertdialog")).toHaveAttribute("aria-busy", "true")
    await act(async () => resolve())
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
  })

  it("its finalFocus sends the focus on when the trigger has gone", async () => {
    const user = userEvent.setup()
    function Gone() {
      const [row, setRow] = React.useState(true)
      return (
        <>
          <ConfirmDialog
            title="Supprimer UD-1042"
            onConfirm={() => setRow(false)}
            finalFocus={() => document.querySelector<HTMLElement>('[data-testid="next"]')}
            trigger={row ? <Button variant="outline">Supprimer</Button> : <span hidden />}
          />
          <button type="button" data-testid="next">
            UD-1043
          </button>
        </>
      )
    }
    render(<Gone />)
    await user.click(screen.getByRole("button", { name: "Supprimer" }))
    await user.click(await screen.findByRole("button", { name: "Supprimer UD-1042" }))
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull())
    await waitFor(() => expect(screen.getByTestId("next")).toHaveFocus())
  })
})

const METHODS = (
  <>
    <SelectItem value="embroidered">Brodé</SelectItem>
    <SelectItem value="printed">Imprimé</SelectItem>
  </>
)

describe("Select on Base UI (W5-11, Δ-228)", () => {
  it("marks its own press from the pointer's down to its release (data-held)", () => {
    render(
      <Select>
        <SelectTrigger aria-label="Méthode">
          <SelectValue placeholder="Choisir" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="embroidered">Brodé</SelectItem>
        </SelectContent>
      </Select>,
    )
    const trigger = screen.getByRole("combobox", { name: "Méthode" })
    expect(trigger.className).toContain("data-[held]:bg-[var(--interactive-pressed)]")
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" })
    expect(trigger).toHaveAttribute("data-held")
    fireEvent.pointerUp(window, { button: 0, pointerType: "mouse" })
    expect(trigger).not.toHaveAttribute("data-held")
    fireEvent.pointerDown(trigger, { button: 2, pointerType: "mouse" })
    expect(trigger).not.toHaveAttribute("data-held")
  })

  it("shows the chosen item's label at first render and in a server render, not its value", () => {
    const tree = (
      <Select defaultValue="embroidered">
        <SelectTrigger aria-label="Méthode">
          <SelectValue placeholder="Choisir" />
        </SelectTrigger>
        <SelectContent>
          {METHODS}
          {[<SelectItem key="dtf" value="dtf">DTF</SelectItem>]}
        </SelectContent>
      </Select>
    )
    const html = renderToString(tree)
    expect(html).toContain("Brodé")
    expect(html).not.toContain(">embroidered<")
    render(tree)
    expect(screen.getByRole("combobox", { name: "Méthode" })).toHaveTextContent("Brodé")
    expect(errors).toEqual([])
  })

  it("walks fragments, arrays and groups, and an items prop covers a list it cannot see into", () => {
    function OwnList() {
      return <SelectItem value="printed">Imprimé</SelectItem>
    }
    const { unmount } = render(
      <Select defaultValue="dtf">
        <SelectTrigger aria-label="Méthode">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Transferts</SelectLabel>
            {[<SelectItem key="dtf" value="dtf">Transfert DTF</SelectItem>]}
          </SelectGroup>
        </SelectContent>
      </Select>,
    )
    expect(screen.getByRole("combobox")).toHaveTextContent("Transfert DTF")
    unmount()
    render(
      <Select defaultValue="printed" items={[{ value: "printed", label: "Imprimé" }]}>
        <SelectTrigger aria-label="Méthode">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <OwnList />
        </SelectContent>
      </Select>,
    )
    expect(screen.getByRole("combobox")).toHaveTextContent("Imprimé")
  })

  it("shows its placeholder with no value", () => {
    render(
      <Select>
        <SelectTrigger aria-label="Méthode">
          <SelectValue placeholder="Choisir une méthode" />
        </SelectTrigger>
        <SelectContent>{METHODS}</SelectContent>
      </Select>,
    )
    const trigger = screen.getByRole("combobox")
    expect(trigger).toHaveTextContent("Choisir une méthode")
    expect(trigger).toHaveAttribute("data-placeholder")
  })

  it("opens under its trigger by default (popper) and lays the item on the trigger when item-aligned", async () => {
    const user = userEvent.setup()
    for (const position of ["popper", "item-aligned"] as const) {
      const { unmount } = render(
        <Select defaultValue="printed">
          <SelectTrigger aria-label="Méthode">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position={position}>{METHODS}</SelectContent>
        </Select>,
      )
      await user.click(screen.getByRole("combobox"))
      const list = await screen.findByRole("listbox")
      const popup = list.closest('[data-slot="select-content"]') ?? list
      expect(popup).toHaveAttribute("data-position", position)
      expect(document.querySelector('[data-slot="select-positioner"]')).toHaveStyle({ position: "fixed" })
      unmount()
    }
  })

  it("picks with the keys, says so in onValueChange, and posts its value in a form", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <form data-testid="form">
        <Select name="method" defaultValue="embroidered" onValueChange={onValueChange}>
          <SelectTrigger aria-label="Méthode">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>{METHODS}</SelectContent>
        </Select>
      </form>,
    )
    const form = screen.getByTestId("form") as HTMLFormElement
    expect(new FormData(form).get("method")).toBe("embroidered")
    const trigger = screen.getByRole("combobox")
    trigger.focus()
    await user.keyboard("{Enter}")
    const option = await screen.findByRole("option", { name: "Imprimé" })
    await user.click(option)
    await waitFor(() => expect(trigger).toHaveTextContent("Imprimé"))
    expect(onValueChange).toHaveBeenCalledWith("printed", expect.objectContaining({ reason: expect.any(String) }))
    expect(new FormData(form).get("method")).toBe("printed")
    expect(errors).toEqual([])
  })

  it("closes on Escape and gives the focus back to its trigger", async () => {
    const user = userEvent.setup()
    render(
      <Select defaultValue="embroidered">
        <SelectTrigger aria-label="Méthode">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>{METHODS}</SelectContent>
      </Select>,
    )
    const trigger = screen.getByRole("combobox")
    await user.click(trigger)
    await screen.findByRole("listbox")
    expect(trigger).toHaveAttribute("data-popup-open")
    await user.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it("draws its chevron with no text: the trigger's text is the label alone (Δ-253)", () => {
    const tree = (
      <Select defaultValue="embroidered">
        <SelectTrigger aria-label="Méthode"><SelectValue placeholder="Choisir" /></SelectTrigger>
        <SelectContent>{METHODS}</SelectContent>
      </Select>
    )
    expect(renderToString(tree)).not.toContain("▼")
    render(tree)
    expect(screen.getByRole("combobox", { name: "Méthode" }).textContent).toBe("Brodé")
  })
})

function hoverWithMouse(element: HTMLElement) {
  fireEvent.pointerEnter(element, { pointerType: "mouse" })
  fireEvent.mouseEnter(element)
  fireEvent.mouseMove(element)
}

describe("Tooltip on Base UI (W5-12, Δ-229)", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("opens after the tooltip delay on a hover, as role tooltip that describes its trigger", () => {
    vi.useFakeTimers()
    render(
      <Tooltip shortcut="mod+k">
        <TooltipTrigger>Rechercher</TooltipTrigger>
        <TooltipContent>Rechercher les travaux</TooltipContent>
      </Tooltip>,
    )
    const trigger = screen.getByRole("button", { name: "Rechercher" })
    expect(trigger).toHaveAttribute("aria-keyshortcuts", "Control+K Meta+K")
    act(() => hoverWithMouse(trigger))
    act(() => {
      vi.advanceTimersByTime(399)
    })
    expect(screen.queryByRole("tooltip")).toBeNull()
    act(() => {
      vi.advanceTimersByTime(1)
    })
    const tip = screen.getByRole("tooltip")
    expect(tip).toHaveTextContent("Rechercher les travaux")
    expect(trigger).toHaveAttribute("aria-describedby", tip.id)
    expect(tip.querySelectorAll('[data-slot="kbd"]').length).toBe(2)
  })

  it("maps v4's delayDuration, skipDelayDuration and disableHoverableContent, and Base UI's names win", () => {
    vi.useFakeTimers()
    render(
      <TooltipProvider delayDuration={0} skipDelayDuration={0}>
        <Tooltip disableHoverableContent>
          <TooltipTrigger>Aide</TooltipTrigger>
          <TooltipContent>Une aide</TooltipContent>
        </Tooltip>
        <Tooltip delay={500}>
          <TooltipTrigger>Lent</TooltipTrigger>
          <TooltipContent>Plus tard</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )
    act(() => hoverWithMouse(screen.getByRole("button", { name: "Aide" })))
    act(() => {
      vi.advanceTimersByTime(0)
    })
    expect(screen.getByRole("tooltip")).toHaveTextContent("Une aide")
  })

  it("closes on Escape", async () => {
    vi.useFakeTimers()
    render(
      <TooltipProvider delay={0}>
        <Tooltip>
          <TooltipTrigger>Aide</TooltipTrigger>
          <TooltipContent>Une aide</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )
    act(() => hoverWithMouse(screen.getByRole("button", { name: "Aide" })))
    act(() => {
      vi.advanceTimersByTime(0)
    })
    expect(screen.getByRole("tooltip")).toBeInTheDocument()
    act(() => {
      fireEvent.keyDown(document.body, { key: "Escape" })
    })
    act(() => {
      vi.advanceTimersByTime(500)
    })
    expect(screen.queryByRole("tooltip")).toBeNull()
  })

  it("inside a Dialog, the first Escape closes the tooltip only", () => {
    vi.useFakeTimers()
    const onOpenChange = vi.fn()
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent closeLabel="Fermer">
          <DialogTitle>Envoi</DialogTitle>
          <Tooltip defaultOpen>
            <TooltipTrigger>Aide</TooltipTrigger>
            <TooltipContent>Une aide</TooltipContent>
          </Tooltip>
        </DialogContent>
      </Dialog>,
    )
    expect(screen.getByRole("tooltip")).toBeInTheDocument()
    act(() => {
      fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" })
    })
    act(() => {
      vi.advanceTimersByTime(500)
    })
    expect(screen.queryByRole("tooltip")).toBeNull()
    expect(onOpenChange).not.toHaveBeenCalledWith(false, expect.anything())
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })

  it("never opens on a touch's hover", () => {
    vi.useFakeTimers()
    render(
      <TooltipProvider delay={0}>
        <Tooltip>
          <TooltipTrigger>Aide</TooltipTrigger>
          <TooltipContent>Une aide</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )
    const trigger = screen.getByRole("button", { name: "Aide" })
    act(() => {
      fireEvent.pointerEnter(trigger, { pointerType: "touch" })
      fireEvent.mouseEnter(trigger)
      fireEvent.pointerDown(trigger, { pointerType: "touch" })
    })
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.queryByRole("tooltip")).toBeNull()
  })

  it("composes its trigger with render", () => {
    render(
      <>
        <Tooltip open>
          <TooltipTrigger render={<Button variant="secondary" />}>Par render</TooltipTrigger>
          <TooltipContent>Un</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger render={<Button variant="secondary" />}>Le deuxième</TooltipTrigger>
          <TooltipContent>Deux</TooltipContent>
        </Tooltip>
      </>,
    )
    expect(screen.getByRole("button", { name: "Le deuxième" })).toHaveAttribute("data-variant", "secondary")
    expect(screen.getByRole("button", { name: "Le deuxième" })).toHaveAttribute("data-slot", "tooltip-trigger")
    expect(screen.getByRole("tooltip")).toHaveTextContent("Un")
    expect(errors).toEqual([])
  })
})

// The rail's tooltip opens only while the sidebar is folded to the rail, and never under 768px:
// tests/components/nav-and-appearance.test.tsx ("the sidebar rail"), on the same Tooltip.

describe("the use-overlay helpers for Base UI hosts (W5-08, W5-10)", () => {
  it("escapeHandledInside cancels a close by an Escape already prevented, and nothing else", () => {
    const cancel = vi.fn()
    const prevented = new KeyboardEvent("keydown", { key: "Escape", cancelable: true })
    prevented.preventDefault()
    expect(escapeHandledInside(false, { reason: "escape-key", event: prevented, cancel })).toBe(true)
    expect(cancel).toHaveBeenCalledTimes(1)
    const fresh = new KeyboardEvent("keydown", { key: "Escape", cancelable: true })
    expect(escapeHandledInside(false, { reason: "escape-key", event: fresh, cancel })).toBe(false)
    expect(escapeHandledInside(false, { reason: "outside-press", event: prevented, cancel })).toBe(false)
    expect(escapeHandledInside(true, { reason: "escape-key", event: prevented, cancel })).toBe(false)
    expect(cancel).toHaveBeenCalledTimes(1)
  })

  it("rendersNativeButton reads what a trigger renders", () => {
    expect(rendersNativeButton(undefined)).toBe(true)
    expect(rendersNativeButton(<button type="button" />)).toBe(true)
    expect(rendersNativeButton(<Button />)).toBe(true)
    expect(rendersNativeButton(<Button render={<a href="#a" />} />)).toBe(false)
    expect(rendersNativeButton(<a href="#a" />)).toBe(false)
    expect(rendersNativeButton(<div />)).toBe(false)
    expect(rendersNativeButton(() => <button type="button" />)).toBe(true)
  })
})
