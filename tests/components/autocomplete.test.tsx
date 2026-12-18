import * as React from "react"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { AUTOCOMPLETE_WORDS, Autocomplete, type AutocompleteProps } from "@/components/ui/autocomplete"
import type { Suggestion } from "@/components/ui/autocomplete-core"

// v5.1.0 slice C (autocomplete, Δ-270): a free-text field with suggestions fetched as one types. The
// text is the value; a suggestion only fills it. The browser half (in a Dialog at 375, the arrows
// and Enter): tests/e2e/autocomplete.spec.ts.

const STREETS: Suggestion[] = [
  { value: "a1", label: "1200 rue Principale, Granby", description: "Granby, QC J2G 8C8" },
  { value: "a2", label: "1200 rue Saint-Denis, Montréal" },
]

function Field({ suggest, onPick, ...props }: Partial<AutocompleteProps> & Pick<AutocompleteProps, "suggest">) {
  const [value, setValue] = React.useState("")
  return (
    <>
      <Autocomplete aria-label="Adresse" value={value} onValueChange={setValue} suggest={suggest} onPick={onPick} delay={0} {...props} />
      <output data-testid="value">{value}</output>
    </>
  )
}

afterEach(() => {
  document.documentElement.lang = "en"
})

describe("Autocomplete (Δ-270)", () => {
  it("is a combobox with the server's suggestions; picking one fills the field and calls onPick", async () => {
    const user = userEvent.setup()
    // The server's order stands: the client never filters or sorts what it sent.
    const suggest = vi.fn(async (text: string) => (text.includes("1200") ? [...STREETS].reverse() : []))
    const onPick = vi.fn()
    render(<Field suggest={suggest} onPick={onPick} />)
    const field = screen.getByRole("combobox", { name: "Adresse" })
    await user.type(field, "1200 rue")
    const options = await screen.findAllByRole("option")
    expect(options).toHaveLength(2)
    expect(options[0]).toHaveAccessibleName(STREETS[1].label)
    expect(options[1]).toHaveAccessibleName(STREETS[0].label)
    // A suggestion's second line describes it; its name is the label.
    expect(screen.getByRole("option", { name: STREETS[0].label })).toHaveAccessibleDescription("Granby, QC J2G 8C8")
    expect(suggest).toHaveBeenLastCalledWith("1200 rue", expect.any(AbortSignal))
    await user.click(screen.getByRole("option", { name: STREETS[0].label }))
    expect(field).toHaveValue(STREETS[0].label)
    expect(screen.getByTestId("value")).toHaveTextContent(STREETS[0].label)
    expect(onPick).toHaveBeenCalledTimes(1)
    expect(onPick).toHaveBeenCalledWith(STREETS[0])
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
  })

  it("keeps free text: Enter with no suggestion highlighted picks nothing", async () => {
    const user = userEvent.setup()
    const onPick = vi.fn()
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Field suggest={async () => STREETS} onPick={onPick} />
        <button type="submit">Enregistrer</button>
      </form>,
    )
    const field = screen.getByRole("combobox", { name: "Adresse" })
    await user.type(field, "12 rue des Érables")
    await screen.findAllByRole("option")
    await user.keyboard("{Enter}")
    expect(onPick).not.toHaveBeenCalled()
    expect(field).toHaveValue("12 rue des Érables")
    expect(screen.getByTestId("value")).toHaveTextContent("12 rue des Érables")
    // Nothing highlighted, so Enter is the form's, as in any field.
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it("says Recherche… while it waits, and La recherche a échoué. with Réessayer when it fails", async () => {
    document.documentElement.lang = "fr-CA"
    const user = userEvent.setup()
    let fail: (error: unknown) => void = () => undefined
    const suggest = vi.fn(
      () =>
        new Promise<readonly Suggestion[]>((_, reject) => {
          fail = reject
        }),
    )
    render(<Field suggest={suggest} />)
    const field = screen.getByRole("combobox", { name: "Adresse" })
    await user.type(field, "rue")
    expect(await screen.findByText("Recherche…")).toBeVisible()
    expect(screen.getByRole("listbox", { hidden: true })).toHaveAttribute("aria-busy", "true")
    await act(async () => fail(new Error("offline")))
    const popup = () => document.querySelector<HTMLElement>('[data-slot="autocomplete-content"]')!
    await waitFor(() => expect(within(popup()).getByText("La recherche a échoué.")).toBeVisible())
    expect(screen.queryByText("Recherche…")).toBeNull()
    // Said once to a screen reader, and the retry is a row the arrows and Enter reach, the focus in the field.
    expect(document.querySelector('[data-slot="autocomplete-status"]')).toHaveTextContent("La recherche a échoué.")
    expect(document.querySelector('[data-slot="autocomplete-status"]')).toHaveAttribute("role", "status")
    const retry = screen.getByRole("option", { name: "La recherche a échoué. Réessayer" })
    const asked = suggest.mock.calls.length
    await user.click(retry)
    expect(suggest).toHaveBeenCalledTimes(asked + 1)
    expect(suggest).toHaveBeenLastCalledWith("rue", expect.any(AbortSignal))
    // The retry never writes its words into the field, and the list stays open on the wait.
    expect(field).toHaveValue("rue")
    expect(await screen.findByText("Recherche…")).toBeVisible()
    expect(field).toHaveFocus()
  })

  // Review Focus 2's last clause, in the component (the final review): a failure shows the retry row,
  // never the suggestions of the text before it.
  it("a newer text whose request fails shows only the retry row, never the older text's suggestions (Δ-270)", async () => {
    const user = userEvent.setup()
    let failing = false
    const suggest = vi.fn(async () => {
      if (failing) throw new Error("offline")
      return STREETS
    })
    render(<Field suggest={suggest} />)
    const field = screen.getByRole("combobox", { name: "Adresse" })
    await user.type(field, "ru")
    expect(await screen.findAllByRole("option")).toHaveLength(2)
    expect(document.querySelectorAll('[data-slot="autocomplete-item"]')).toHaveLength(2)
    failing = true
    await user.type(field, "e")
    await waitFor(() => expect(document.querySelector('[data-slot="autocomplete-retry"]')).not.toBeNull())
    expect(suggest).toHaveBeenLastCalledWith("rue", expect.any(AbortSignal))
    expect(field).toHaveValue("rue")
    expect(document.querySelectorAll('[data-slot="autocomplete-retry"]')).toHaveLength(1)
    expect(document.querySelectorAll('[data-slot="autocomplete-item"]')).toHaveLength(0)
    expect(screen.getAllByRole("option")).toEqual([document.querySelector('[data-slot="autocomplete-retry"]')])
  })

  it("under two characters it asks nothing and shows no list; an empty answer says so", async () => {
    const user = userEvent.setup()
    const suggest = vi.fn(async () => [] as Suggestion[])
    render(<Field suggest={suggest} lang="en" />)
    const field = screen.getByRole("combobox", { name: "Adresse" })
    await user.type(field, "r")
    await act(async () => new Promise((resolve) => setTimeout(resolve, 20)))
    expect(suggest).not.toHaveBeenCalled()
    expect(screen.queryByRole("listbox")).toBeNull()
    await user.type(field, "u")
    await waitFor(() => expect(within(document.querySelector<HTMLElement>('[data-slot="autocomplete-content"]')!).getByText(AUTOCOMPLETE_WORDS.en.empty)).toBeVisible())
    // The list's Empty is a polite status of its own: said once, not twice.
    expect(screen.getAllByRole("status").filter((node) => node.textContent === AUTOCOMPLETE_WORDS.en.empty)).toHaveLength(1)
    expect(AUTOCOMPLETE_WORDS.fr).toEqual({ searching: "Recherche…", failed: "La recherche a échoué.", retry: "Réessayer", empty: "Aucune suggestion" })
  })

  // A page held open (defaultOpen) under StrictMode, as the showcase's development build runs it.
  it("opened at mount on its text, it shows that text's suggestions under StrictMode too", async () => {
    const suggest = vi.fn(async () => STREETS)
    function Held() {
      const [value, setValue] = React.useState("1200 rue")
      return <Autocomplete aria-label="Adresse" value={value} onValueChange={setValue} suggest={suggest} delay={0} defaultOpen />
    }
    render(
      <React.StrictMode>
        <Held />
      </React.StrictMode>,
    )
    expect(await screen.findByRole("option", { name: STREETS[1].label })).toBeInTheDocument()
    expect(screen.queryByText(AUTOCOMPLETE_WORDS.en.searching)).toBeNull()
  })
})
