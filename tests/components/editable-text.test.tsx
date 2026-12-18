import * as React from "react"
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { EditableText } from "@/components/ui/editable-text"
import { Property, PropertyList } from "@/components/ui/property-list"
import { Toaster, toast, undoStack } from "@/components/ui/toaster"

// W4-22 (D-97 proposed): a text changed where it shows. Kaleb, undo: "Apply now, 8s Annuler toast
// (Recommended)". The keys and the commit alone: edit-core.test.ts. The record page in a browser:
// tests/e2e/record.spec.ts.

async function noViolations(container: HTMLElement) {
  const result = await axe.run(container, { rules: { region: { enabled: false } } })
  expect(result.violations.map((violation) => violation.id)).toEqual([])
}

/** The page keeps the value, as a product does; onCommit is the spy. */
function Kept({
  initial,
  onCommit,
  ...props
}: Omit<React.ComponentProps<typeof EditableText>, "value" | "onCommit"> & {
  initial: string
  onCommit: (next: string, previous: string) => void | Promise<unknown>
}) {
  const [value, setValue] = React.useState(initial)
  return (
    <EditableText
      {...props}
      value={value}
      onCommit={(next, previous) => {
        const result = onCommit(next, previous)
        if (result && typeof (result as Promise<unknown>).then === "function") {
          return (result as Promise<unknown>).then(() => setValue(next))
        }
        setValue(next)
        return result
      }}
    />
  )
}

beforeEach(() => {
  document.documentElement.lang = "fr-CA"
  undoStack.clear()
})

afterEach(() => {
  act(() => {
    toast.dismiss()
  })
  undoStack.clear()
})

describe("EditableText at rest", () => {
  it("is a button named by its label and its value, with the hint to edit", async () => {
    const { container } = render(<EditableText label="Titre" value="Tuques brodées" onCommit={() => {}} />)
    const value = screen.getByRole("button", { name: "Titre Tuques brodées" })
    expect(value).toHaveAttribute("data-slot", "editable-text")
    expect(value).toHaveAccessibleDescription("Entrée pour modifier")
    expect(value.className).toContain("hover:bg-[var(--interactive-hover)]")
    expect(value.className).toContain("active:bg-[var(--interactive-pressed)]")
    expect(value.className).toContain("min-h-[var(--control-height)]")
    await noViolations(container)
  })

  it('labelAs="hint" in a heading: the heading reads the value alone, the label is in the hint (question 124, b)', async () => {
    const { container } = render(
      <h1>
        <EditableText label="Titre" labelAs="hint" value="Tuques brodées" onCommit={() => {}} />
      </h1>,
    )
    const value = screen.getByRole("button", { name: "Tuques brodées" })
    expect(value).toHaveAccessibleDescription("Titre Entrée pour modifier")
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName("Tuques brodées")
    await noViolations(container)
  })

  it("inside a Property, takes the property's label as its name, full width", () => {
    render(
      <PropertyList>
        <Property label="Prochaine étape">
          <EditableText value="Envoyer l'épreuve" onCommit={() => {}} />
        </Property>
      </PropertyList>,
    )
    const value = screen.getByRole("button", { name: "Prochaine étape Envoyer l'épreuve" })
    const labelId = screen.getByText("Prochaine étape").id
    expect(value.getAttribute("aria-labelledby")?.split(" ")[0]).toBe(labelId)
    expect(value.className).toContain("w-full")
  })

  it("names an empty value's action, never a dash", () => {
    render(<EditableText label="Note" value="" placeholder="Ajouter une note" onCommit={() => {}} />)
    const value = screen.getByRole("button", { name: "Note Ajouter une note" })
    expect(value).toHaveAttribute("data-empty")
    expect(value.textContent).not.toContain("\u2014")
  })

  it("speaks English after the nearest lang", () => {
    render(
      <div lang="en">
        <EditableText label="Title" value="Polos" onCommit={() => {}} />
      </div>,
    )
    expect(screen.getByRole("button", { name: "Title Polos" })).toHaveAccessibleDescription("Press Enter to edit")
  })
})

describe("EditableText's keys", () => {
  it("a click edits: the field is labelled by the label, its text selected", async () => {
    const user = userEvent.setup()
    const { container } = render(<EditableText label="Titre" value="Tuques brodées" onCommit={() => {}} />)
    await user.click(screen.getByRole("button", { name: /Titre/ }))
    const field = screen.getByRole("textbox", { name: "Titre" })
    expect(field).toHaveFocus()
    expect(field).toHaveValue("Tuques brodées")
    expect((field as HTMLInputElement).selectionStart).toBe(0)
    expect((field as HTMLInputElement).selectionEnd).toBe("Tuques brodées".length)
    expect(field).toHaveAccessibleDescription("Entrée pour enregistrer, Échap pour annuler")
    await noViolations(container)
  })

  it("Enter saves and returns the focus to the value", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept label="Titre" initial="Tuques" onCommit={onCommit} />)
    await user.click(screen.getByRole("button", { name: /Titre/ }))
    await user.clear(screen.getByRole("textbox"))
    await user.type(screen.getByRole("textbox"), "Tuques brodées{Enter}")
    expect(onCommit).toHaveBeenCalledWith("Tuques brodées", "Tuques")
    expect(screen.queryByRole("textbox")).toBeNull()
    expect(screen.getByRole("button", { name: "Titre Tuques brodées" })).toHaveFocus()
  })

  it("Enter and F2 on the value start the edit", async () => {
    const user = userEvent.setup()
    render(<EditableText label="Titre" value="Polos" onCommit={() => {}} />)
    const value = screen.getByRole("button", { name: /Titre/ })
    value.focus()
    await user.keyboard("{Enter}")
    expect(screen.getByRole("textbox", { name: "Titre" })).toHaveFocus()
    await user.keyboard("{Escape}")
    expect(screen.getByRole("button", { name: /Titre/ })).toHaveFocus()
    await user.keyboard("{F2}")
    expect(screen.getByRole("textbox", { name: "Titre" })).toHaveFocus()
  })

  it("Escape puts the value back, saves nothing and returns the focus", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept label="Titre" initial="Polos" onCommit={onCommit} />)
    await user.click(screen.getByRole("button", { name: /Titre/ }))
    await user.type(screen.getByRole("textbox"), " et casquettes{Escape}")
    expect(onCommit).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: "Titre Polos" })).toHaveFocus()
  })

  it("Escape is the field's alone: it does not reach a dialog or a list around it", async () => {
    const user = userEvent.setup()
    const outer = vi.fn()
    render(
      <div onKeyDown={(event) => outer(event.key)}>
        <EditableText label="Titre" value="Polos" onCommit={() => {}} />
      </div>,
    )
    await user.click(screen.getByRole("button", { name: /Titre/ }))
    await user.keyboard("{Escape}")
    expect(outer).not.toHaveBeenCalledWith("Escape")
  })

  it("Tab saves on the blur and moves on", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(
      <>
        <Kept label="Titre" initial="Polos" onCommit={onCommit} />
        <button type="button">Suivant</button>
      </>,
    )
    await user.click(screen.getByRole("button", { name: /Titre/ }))
    await user.type(screen.getByRole("textbox"), " brodés")
    await user.tab()
    expect(onCommit).toHaveBeenCalledWith("Polos brodés", "Polos")
    expect(screen.getByRole("button", { name: "Suivant" })).toHaveFocus()
    expect(screen.getByRole("button", { name: "Titre Polos brodés" })).toBeInTheDocument()
  })

  it("an unchanged value saves nothing", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<EditableText label="Titre" value="Polos" onCommit={onCommit} />)
    await user.click(screen.getByRole("button", { name: /Titre/ }))
    await user.type(screen.getByRole("textbox"), "  {Enter}")
    expect(onCommit).not.toHaveBeenCalled()
  })

  it("an empty required value stays in edit, invalid, its message under it; a blur keeps the text", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    const { container } = render(
      <>
        <EditableText label="Titre" value="Polos" required onCommit={onCommit} />
        <button type="button">Ailleurs</button>
      </>,
    )
    await user.click(screen.getByRole("button", { name: /Titre/ }))
    await user.clear(screen.getByRole("textbox"))
    await user.keyboard("{Enter}")
    const field = screen.getByRole("textbox", { name: "Titre" })
    expect(onCommit).not.toHaveBeenCalled()
    expect(field).toHaveAttribute("aria-invalid", "true")
    expect(field).toHaveAccessibleDescription(/Ce champ ne peut pas rester vide\./)
    expect(container.querySelector('[data-slot="editable-text-error"]')).toHaveTextContent("Ce champ ne peut pas rester vide.")
    await noViolations(container)
    await user.click(screen.getByRole("button", { name: "Ailleurs" }))
    expect(screen.getByRole("textbox", { name: "Titre" })).toHaveValue("")
    // Typing clears the message.
    await user.type(screen.getByRole("textbox"), "P")
    expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-invalid")
  })

  it("several lines: Enter is a new line, Ctrl+Enter saves", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept label="Note" initial="Logo" multiline onCommit={onCommit} />)
    await user.click(screen.getByRole("button", { name: /Note/ }))
    const field = screen.getByRole("textbox", { name: "Note" })
    expect(field.tagName).toBe("TEXTAREA")
    expect(field).toHaveAccessibleDescription("Ctrl+Entrée pour enregistrer, Échap pour annuler")
    await user.type(field, "{End}{Enter}9 cm")
    expect(onCommit).not.toHaveBeenCalled()
    await user.keyboard("{Control>}{Enter}{/Control}")
    expect(onCommit).toHaveBeenCalledWith("Logo\n9 cm", "Logo")
  })

  it("starts in edit with defaultEditing, without taking the page's focus", () => {
    render(<EditableText label="Titre" value="Nouvelle commande" defaultEditing onCommit={() => {}} />)
    const field = screen.getByRole("textbox", { name: "Titre" })
    expect(field).toHaveValue("Nouvelle commande")
    expect(field).not.toHaveFocus()
  })

  it("disabled, it never edits", async () => {
    const user = userEvent.setup()
    render(<EditableText label="Titre" value="Archivée" disabled onCommit={() => {}} />)
    await user.click(screen.getByRole("button", { name: /Titre/ }))
    expect(screen.queryByRole("textbox")).toBeNull()
  })
})

describe("EditableText's save, refusal and undo", () => {
  it("shows the new value at once with a Spinner and aria-busy while the save runs", async () => {
    const user = userEvent.setup()
    let settle!: () => void
    const onCommit = vi.fn(() => new Promise<void>((resolve) => (settle = resolve)))
    render(<Kept label="Titre" initial="Polos" onCommit={onCommit} />)
    await user.click(screen.getByRole("button", { name: /Titre/ }))
    await user.type(screen.getByRole("textbox"), " brodés{Enter}")
    const value = screen.getByRole("button", { name: /Titre Polos brodés/ })
    expect(value).toHaveAttribute("aria-busy", "true")
    expect(value.querySelector('[data-slot="spinner"], [role="status"], svg')).not.toBeNull()
    expect(screen.getByRole("status")).toHaveTextContent("Enregistrement")
    // A second edit waits for the first.
    await user.click(value)
    expect(screen.queryByRole("textbox")).toBeNull()
    await act(async () => settle())
    await waitFor(() => expect(screen.getByRole("button", { name: "Titre Polos brodés" })).not.toHaveAttribute("aria-busy"))
  })

  it("a refusal puts the old value back, says why in an error toast, and focuses the value", async () => {
    const user = userEvent.setup()
    render(
      <>
        <Toaster />
        <Kept label="Code client" initial="ORF-114" onCommit={() => Promise.reject(new Error("Ce code appartient à un autre client."))} />
      </>,
    )
    await user.click(screen.getByRole("button", { name: /Code client/ }))
    await user.clear(screen.getByRole("textbox"))
    await user.type(screen.getByRole("textbox"), "ORF-200{Enter}")
    expect(await screen.findByText("Code client : non enregistré")).toBeInTheDocument()
    expect(screen.getByText("Ce code appartient à un autre client.")).toBeInTheDocument()
    const value = screen.getByRole("button", { name: "Code client ORF-114" })
    expect(value).not.toHaveAttribute("aria-busy")
    expect(value).toHaveFocus()
  })

  it("a throw is a refusal too", async () => {
    const user = userEvent.setup()
    render(
      <>
        <Toaster />
        <EditableText
          label="Titre"
          value="Polos"
          onCommit={() => {
            throw new Error("Hors ligne")
          }}
        />
      </>,
    )
    await user.click(screen.getByRole("button", { name: /Titre/ }))
    await user.type(screen.getByRole("textbox"), " brodés{Enter}")
    expect(await screen.findByText("Titre : non enregistré")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Titre Polos" })).toHaveFocus()
  })

  it("offers Annuler for 8s once saved; Annuler and Ctrl+Z send the previous value back", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(
      <>
        <Toaster />
        <Kept label="Titre" initial="Polos" onCommit={onCommit} undo={{ label: (next) => `Titre : ${next}` }} />
      </>,
    )
    await user.click(screen.getByRole("button", { name: /Titre/ }))
    await user.type(screen.getByRole("textbox"), " brodés{Enter}")
    const shown = await screen.findByText("Titre : Polos brodés")
    const box = shown.closest('[data-slot="toast"]') as HTMLElement
    expect(undoStack.size).toBe(1)
    await user.click(within(box).getByRole("button", { name: /Annuler/ }))
    await waitFor(() => expect(onCommit).toHaveBeenLastCalledWith("Polos", "Polos brodés"))
    await waitFor(() => expect(screen.getByRole("button", { name: "Titre Polos" })).toBeInTheDocument())

    // Again, then Ctrl+Z from outside a text field after the toast closed.
    await user.click(screen.getByRole("button", { name: /Titre/ }))
    await user.type(screen.getByRole("textbox"), " et tuques{Enter}")
    await screen.findByText("Titre : Polos et tuques")
    act(() => {
      toast.dismiss()
    })
    fireEvent.keyDown(window, { key: "z", ctrlKey: true })
    await waitFor(() => expect(onCommit).toHaveBeenLastCalledWith("Polos", "Polos et tuques"))
  })

  it("does not offer Annuler for a save that was refused", async () => {
    const user = userEvent.setup()
    render(
      <>
        <Toaster />
        <EditableText label="Titre" value="Polos" undo={{ label: (next) => `Titre : ${next}` }} onCommit={() => Promise.reject(new Error("Non"))} />
      </>,
    )
    await user.click(screen.getByRole("button", { name: /Titre/ }))
    await user.type(screen.getByRole("textbox"), " brodés{Enter}")
    await screen.findByText("Titre : non enregistré")
    expect(undoStack.size).toBe(0)
  })
})

// The skeptic's pass on wave 5 (fix list items 6 and 7): the page's own check, and a figure's field.
describe("EditableText: validate and inputMode", () => {
  it("validate's message keeps the field open, marked, with that message; the typing stays; nothing saves", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<EditableText label="Quantité" value="24" onCommit={onCommit} validate={(next) => (Number(next) < 0 ? "Pas de quantité négative" : null)} />)
    await user.click(screen.getByRole("button", { name: /Quantité/ }))
    const field = screen.getByRole("textbox", { name: "Quantité" })
    await user.clear(field)
    await user.type(field, "-3{Enter}")
    expect(screen.getByRole("textbox", { name: "Quantité" })).toHaveValue("-3")
    expect(screen.getByRole("textbox", { name: "Quantité" })).toHaveAttribute("aria-invalid", "true")
    expect(screen.getByRole("textbox", { name: "Quantité" })).toHaveAccessibleDescription(/Pas de quantité négative/)
    expect(onCommit).not.toHaveBeenCalled()
    // A blur keeps it too.
    await user.tab()
    expect(screen.getByRole("textbox", { name: "Quantité" })).toHaveValue("-3")
    // Typing clears the mark; a value it takes saves.
    await user.clear(screen.getByRole("textbox", { name: "Quantité" }))
    expect(screen.getByRole("textbox", { name: "Quantité" })).not.toHaveAttribute("aria-invalid")
    await user.type(screen.getByRole("textbox", { name: "Quantité" }), "30{Enter}")
    expect(onCommit).toHaveBeenCalledWith("30", "24")
  })

  it("an unchanged value is not checked", async () => {
    const user = userEvent.setup()
    const validate = vi.fn(() => "Jamais")
    render(<EditableText label="Quantité" value="24" onCommit={() => undefined} validate={validate} />)
    await user.click(screen.getByRole("button", { name: /Quantité/ }))
    await user.keyboard("{Enter}")
    expect(validate).not.toHaveBeenCalled()
    expect(screen.queryByRole("textbox")).toBeNull()
  })

  it("passes inputMode to the field, and lifts the field's text to 16px under 768px", async () => {
    const user = userEvent.setup()
    render(<EditableText label="Coût" value="4,50" inputMode="decimal" onCommit={() => undefined} />)
    await user.click(screen.getByRole("button", { name: /Coût/ }))
    const field = screen.getByRole("textbox", { name: "Coût" })
    expect(field).toHaveAttribute("inputmode", "decimal")
    expect(field.className).toContain("max-md:[font-size:max(1rem,1em)]")
  })
})

// Δ-286: the field may start with a text other than the one shown, such as a figure shown rounded
// ("0,04 $") whose field starts with the exact one ("0,035"). The edit grid's phone drawer uses it.
describe("EditableText: editValue, the field's starting text (Δ-286)", () => {
  it("starts the field with editValue while the value shows its own text; left as it started, nothing saves", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    const validate = vi.fn(() => null)
    render(<EditableText label="Coût" value="0,04 $" editValue="0,035" onCommit={onCommit} validate={validate} />)
    const value = screen.getByRole("button", { name: /Coût/ })
    expect(value).toHaveTextContent("0,04 $")
    await user.click(value)
    expect(screen.getByRole("textbox", { name: "Coût" })).toHaveValue("0,035")
    await user.keyboard("{Enter}")
    expect(screen.queryByRole("textbox")).toBeNull()
    await user.click(screen.getByRole("button", { name: /Coût/ }))
    await user.tab()
    expect(onCommit).not.toHaveBeenCalled()
    expect(validate).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: /Coût/ })).toHaveTextContent("0,04 $")
  })

  it("a change saves the typed text, with editValue as the previous one", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<EditableText label="Coût" value="0,04 $" editValue="0,035" onCommit={onCommit} />)
    await user.click(screen.getByRole("button", { name: /Coût/ }))
    await user.keyboard("0,05{Enter}")
    expect(onCommit).toHaveBeenCalledWith("0,05", "0,035")
  })

  it("a refusal puts back the text that showed, not the field's starting text", async () => {
    const user = userEvent.setup()
    render(
      <>
        <Toaster />
        <EditableText label="Coût" value="0,04 $" editValue="0,035" onCommit={() => Promise.reject(new Error("Refusé."))} />
      </>,
    )
    await user.click(screen.getByRole("button", { name: /Coût/ }))
    await user.keyboard("0,05{Enter}")
    await waitFor(() => expect(screen.getByRole("button", { name: /Coût/ })).not.toHaveAttribute("aria-busy"))
    expect(screen.getByRole("button", { name: /Coût/ })).toHaveTextContent("0,04 $")
    await user.click(screen.getByRole("button", { name: /Coût/ }))
    expect(screen.getByRole("textbox", { name: "Coût" })).toHaveValue("0,035")
  })
})
