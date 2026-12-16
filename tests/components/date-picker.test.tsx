import * as React from "react"
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { afterEach, describe, expect, it, vi } from "vitest"

import { DATE_PICKER_WORDS, DatePicker, type DatePickerProps } from "@/components/ui/date-picker"
import { parseDay } from "@/components/ui/date-core"

// Wave 4 slice 3 (W4-17, D-100 and Δ-203 proposed): the DatePicker's trigger words, the typed field
// and its live line, the presets, the Monday-first month, both value kinds, Effacer, a refused save,
// the words in French and English, and a press that never reaches the row. Every test reads today as
// Friday 11 December 2026 in Toronto. The browsers measure the keys, the focus return and the phone
// form in tests/e2e/dates.spec.ts.

const TODAY = "2026-12-11"
const ZONE = "America/Toronto"

afterEach(() => {
  document.documentElement.lang = "en"
})

/** A picker that keeps its value, as a page does. */
function Live(props: Partial<DatePickerProps> & { start?: string | null; onChange?: (value: string | null) => void }) {
  const { start = null, onChange, ...rest } = props
  const [value, setValue] = React.useState<string | null>(start)
  return (
    <DatePicker
      label="Échéance"
      today={TODAY}
      timeZone={ZONE}
      lang="fr"
      {...(rest as object)}
      value={value}
      onValueChange={(next: string | null) => {
        setValue(next)
        onChange?.(next)
      }}
    />
  )
}

const trigger = () => screen.getByRole("button", { name: /^Échéance|^Due/ })
const popup = () => screen.getByRole("dialog")
const field = () => within(popup()).getByRole("textbox")
const line = () => popup().querySelector('[data-slot="date-picker-parsed"]') as HTMLElement

describe("DatePicker trigger (W4-17)", () => {
  it("names its label and the whole date, and shows the short words", () => {
    const { unmount } = render(<Live start="2026-12-19" />)
    expect(trigger()).toHaveAccessibleName("Échéance : samedi 19 décembre 2026")
    expect(trigger()).toHaveTextContent("sam. 19 déc.")
    expect(trigger()).toHaveAttribute("data-variant", "field")
    expect(trigger()).toHaveAttribute("aria-haspopup", "dialog")
    expect(trigger()).toHaveAttribute("aria-expanded", "false")
    unmount()
    render(<Live start="2026-12-12" trigger="chip" />)
    expect(trigger()).toHaveTextContent("Demain")
  })

  it("says Ajouter une date while empty, Ajouter une échéance with due", () => {
    const { unmount } = render(<Live />)
    expect(trigger()).toHaveTextContent("Ajouter une date")
    expect(trigger()).toHaveAccessibleName("Échéance : aucune")
    unmount()
    render(<Live due />)
    expect(trigger()).toHaveTextContent("Ajouter une échéance")
  })

  it("with due, shows the DueDate words and names the status", () => {
    const { unmount } = render(<Live due start="2026-12-09" trigger="chip" />)
    expect(trigger()).toHaveTextContent("En retard")
    expect(trigger()).toHaveAccessibleName("Échéance : mercredi 9 décembre 2026, en retard")
    expect(trigger().querySelector('[data-slot="due-date"]')).not.toBeNull()
    unmount()
    const { unmount: second } = render(<Live due start="2026-12-09" trigger="ghost" />)
    // The full form in a property column: the word and the date.
    expect(trigger()).toHaveTextContent("En retard · mer. 9 déc.")
    // Ghost draws no calendar icon; field and chip do.
    expect(trigger().querySelector('[data-slot="date-picker-icon"]')).toBeNull()
    second()
    render(<Live due done start="2026-12-09" trigger="chip" />)
    expect(trigger()).not.toHaveTextContent("En retard")
    expect(trigger()).toHaveAccessibleName("Échéance : mercredi 9 décembre 2026")
  })

  // Skeptic FIX-NOW 3 (Δ-195, Δ-218): a peek's chip shows the date after the word; a field can say the word alone.
  it("dueForm sets the DueDate form whatever the trigger", () => {
    const form = () => trigger().querySelector('[data-slot="due-date"]')
    const { unmount } = render(<Live due start="2026-12-09" trigger="chip" />)
    expect(form()).toHaveAttribute("data-form", "row")
    unmount()
    const { unmount: second } = render(<Live due start="2026-12-09" trigger="chip" dueForm="full" />)
    expect(form()).toHaveAttribute("data-form", "full")
    expect(trigger()).toHaveTextContent("En retard · mer. 9 déc.")
    second()
    render(<Live due start="2026-12-09" trigger="field" dueForm="row" />)
    expect(form()).toHaveAttribute("data-form", "row")
    expect(trigger()).not.toHaveTextContent("9 déc.")
  })

  it("stops a press from reaching the row around it (Q2)", () => {
    const row = vi.fn()
    render(
      <div onClick={row} onPointerDown={row} onKeyDown={row}>
        <Live start="2026-12-19" trigger="chip" />
      </div>,
    )
    fireEvent.pointerDown(trigger())
    fireEvent.click(trigger())
    fireEvent.keyDown(trigger(), { key: "Enter" })
    expect(row).not.toHaveBeenCalled()
  })

  it("a boolean disabled disables the trigger", () => {
    render(<Live start="2026-12-19" disabled />)
    expect(trigger()).toBeDisabled()
  })
})

describe("DatePicker popup (W4-17)", () => {
  it("opens with the focus in the field, the hint on the live line, the presets and a Monday-first month", async () => {
    const user = userEvent.setup({ delay: null })
    render(<Live start="2026-12-19" />)
    await user.click(trigger())
    expect(popup()).toHaveAccessibleName("Choisir une date")
    expect(field()).toHaveFocus()
    expect(field()).toHaveAccessibleName("Saisir une date")
    expect(field()).toHaveAccessibleDescription("Essayez\u00a0: demain, ven., 19 déc.")
    expect(line()).toHaveAttribute("data-state", "hint")
    expect(line()).toHaveAttribute("aria-live", "polite")
    const presets = within(popup()).getByRole("group", { name: "Raccourcis" })
    expect(within(presets).getAllByRole("button").map((button) => button.textContent)).toEqual(["Aujourd'hui", "Demain", "Lundi prochain", "Dans 1 semaine", "Effacer"])
    const grid = within(popup()).getByRole("grid")
    // The weekday heads are hidden from assistive technology (each day's name says its weekday).
    const heads = [...grid.querySelectorAll("thead th")]
    expect(heads).toHaveLength(7)
    expect(heads[0]).toHaveAttribute("aria-label", expect.stringMatching(/^lundi$/i))
    expect(heads[6]).toHaveAttribute("aria-label", expect.stringMatching(/^dimanche$/i))
    // Today is marked, the chosen day is named chosen, and only one day is a Tab stop.
    expect(within(grid).getByRole("button", { name: "vendredi 11 décembre 2026, aujourd'hui" })).toBeInTheDocument()
    const chosen = within(grid).getByRole("button", { name: "samedi 19 décembre 2026, choisi" })
    expect(chosen).toHaveAttribute("tabindex", "0")
    expect(grid.querySelectorAll('button[tabindex="0"]')).toHaveLength(1)
    expect(chosen.closest("td")).toHaveAttribute("data-selected", "true")
    for (const clear of within(popup()).getAllByRole("button", { name: "Effacer" })) expect(clear).toBeEnabled()
  })

  it("reads a typed date on the live line, and Enter takes it, closes and gives the focus back", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    render(<Live start="2026-12-19" onChange={change} />)
    await user.click(trigger())
    await user.type(field(), "demain")
    expect(line()).toHaveAttribute("data-state", "parsed")
    expect(line()).toHaveTextContent("samedi 12 décembre 2026")
    expect(field()).not.toHaveAttribute("aria-invalid")
    await user.keyboard("{Enter}")
    expect(change).toHaveBeenCalledWith("2026-12-12")
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(trigger()).toHaveFocus()
    expect(trigger()).toHaveTextContent("Demain")
  })

  it("says so when it cannot read the text, and Enter then does nothing", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    render(<Live start="2026-12-19" onChange={change} />)
    await user.click(trigger())
    await user.type(field(), "bientôt peut-être")
    expect(line()).toHaveAttribute("data-state", "unknown")
    expect(line()).toHaveTextContent("Date non reconnue")
    expect(field()).toHaveAttribute("aria-invalid", "true")
    await user.keyboard("{Enter}")
    expect(change).not.toHaveBeenCalled()
    expect(popup()).toBeInTheDocument()
  })

  it("moves the month to a typed date, and refuses one past max", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    render(<Live start="2026-12-19" max="2027-01-15" onChange={change} />)
    await user.click(trigger())
    await user.type(field(), "4/1")
    expect(line()).toHaveTextContent("lundi 4 janvier 2027")
    expect(within(popup()).getByRole("grid")).toHaveAccessibleName(/janvier 2027/i)
    await user.clear(field())
    await user.type(field(), "2027-02-01")
    expect(line()).toHaveAttribute("data-state", "unavailable")
    expect(line()).toHaveTextContent("lundi 1 février 2027 : date non permise")
    await user.keyboard("{Enter}")
    expect(change).not.toHaveBeenCalled()
  })

  it("ArrowDown in the field moves the focus to the month's day", async () => {
    const user = userEvent.setup({ delay: null })
    render(<Live start="2026-12-19" />)
    await user.click(trigger())
    await waitFor(() => expect(field()).toHaveFocus())
    await user.keyboard("{ArrowDown}")
    expect(screen.getByRole("button", { name: "samedi 19 décembre 2026, choisi" })).toHaveFocus()
  })

  it("a preset and a day in the month apply at once and close", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    render(<Live start="2026-12-19" onChange={change} />)
    await user.click(trigger())
    await user.click(within(popup()).getByRole("button", { name: "Lundi prochain" }))
    expect(change).toHaveBeenLastCalledWith("2026-12-14")
    expect(screen.queryByRole("dialog")).toBeNull()
    await user.click(trigger())
    await user.click(within(popup()).getByRole("button", { name: "mercredi 23 décembre 2026" }))
    expect(change).toHaveBeenLastCalledWith("2026-12-23")
    expect(trigger()).toHaveAccessibleName("Échéance : mercredi 23 décembre 2026")
  })

  it("min, max and disabled(day) take the days out, struck through, and the presets with them", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    // Weekends cannot be chosen; nothing before today.
    const weekend = (day: string) => [0, 6].includes(new Date(`${day}T12:00:00`).getDay())
    render(<Live start="2026-12-15" min={TODAY} disabled={weekend} onChange={change} />)
    await user.click(trigger())
    const grid = within(popup()).getByRole("grid")
    const saturday = within(grid).getByRole("button", { name: "samedi 12 décembre 2026" })
    expect(saturday).toBeDisabled()
    expect(saturday.closest("td")).toHaveAttribute("data-disabled", "true")
    expect(saturday.className).toContain("group-data-[disabled]:line-through")
    expect(within(grid).getByRole("button", { name: "jeudi 10 décembre 2026" })).toBeDisabled()
    // Demain is a Saturday: its preset is off.
    expect(within(popup()).getByRole("button", { name: "Demain" })).toBeDisabled()
    expect(within(popup()).getByRole("button", { name: "Lundi prochain" })).toBeEnabled()
    // The month before min cannot be reached.
    expect(within(popup()).getByRole("button", { name: "Mois précédent" })).toHaveAttribute("aria-disabled", "true")
    await user.click(saturday)
    expect(change).not.toHaveBeenCalled()
  })

  it("Effacer empties the value; required has no Effacer", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    const { unmount } = render(<Live start="2026-12-19" onChange={change} />)
    await user.click(trigger())
    // The desk's Effacer, under the month; the phone's sits with the presets (question 126, b).
    const [phoneClear, deskClear] = within(popup()).getAllByRole("button", { name: "Effacer" })
    expect(phoneClear.closest('[data-slot="date-picker-presets"]')).not.toBeNull()
    expect(phoneClear).toHaveClass("md:hidden")
    expect(deskClear.closest('[data-slot="date-picker-presets"]')).toBeNull()
    expect(deskClear.parentElement).toHaveClass("max-md:hidden")
    await user.click(deskClear)
    expect(change).toHaveBeenCalledWith(null)
    expect(trigger()).toHaveTextContent("Ajouter une date")
    await user.click(trigger())
    for (const clear of within(popup()).getAllByRole("button", { name: "Effacer" })) expect(clear).toBeDisabled()
    unmount()
    render(<Live start="2026-12-19" required />)
    await user.click(trigger())
    expect(within(popup()).queryByRole("button", { name: "Effacer" })).toBeNull()
  })

  it("on a phone Effacer sits with the presets and empties the value too (question 126, b)", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    render(<Live start="2026-12-19" onChange={change} />)
    await user.click(trigger())
    const presets = popup().querySelector('[data-slot="date-picker-presets"]') as HTMLElement
    await user.click(within(presets).getByRole("button", { name: "Effacer" }))
    expect(change).toHaveBeenCalledWith(null)
  })

  it("Escape closes and gives the focus back to the trigger", async () => {
    const user = userEvent.setup({ delay: null })
    render(<Live start="2026-12-19" />)
    await user.click(trigger())
    await user.keyboard("{Escape}")
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(trigger()).toHaveFocus()
  })

  it("applies at once, and shows a refused change by putting the value back", async () => {
    const user = userEvent.setup({ delay: null })
    let refuse: (reason: unknown) => void = () => undefined
    const onError = vi.fn()
    render(
      <DatePicker
        label="Échéance"
        today={TODAY}
        lang="fr"
        value="2026-12-19"
        onError={onError}
        onValueChange={() =>
          new Promise((_, reject) => {
            refuse = reject
          })
        }
      />,
    )
    await user.click(trigger())
    await user.click(within(popup()).getByRole("button", { name: "Demain" }))
    expect(trigger()).toHaveAccessibleName("Échéance : samedi 12 décembre 2026")
    await act(async () => {
      refuse(new Error("offline"))
    })
    expect(trigger()).toHaveAccessibleName("Échéance : samedi 19 décembre 2026")
    expect(trigger()).toHaveAttribute("data-reverted")
    expect(trigger().querySelector('[data-slot="date-picker-reverted"]')).not.toBeNull()
    expect(screen.getByRole("status")).toHaveTextContent("La date n'a pas été enregistrée.")
    expect(onError).toHaveBeenCalledTimes(1)
  })
})

describe("DatePicker instant (W4-17)", () => {
  it("reads an instant in its zone, keeps the time on a new day, and gives a new one defaultTime", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    const { unmount } = render(<Live kind="instant" start="2026-12-15T19:30:00.000Z" onChange={change} />)
    // 19:30 UTC is 14:30 in Toronto in December.
    expect(trigger()).toHaveAccessibleName("Échéance : mardi 15 décembre 2026, 14 h 30")
    expect(trigger()).toHaveTextContent("mar. 15 déc., 14 h 30")
    await user.click(trigger())
    await user.click(within(popup()).getByRole("button", { name: "Demain" }))
    expect(change).toHaveBeenLastCalledWith("2026-12-12T19:30:00.000Z")
    unmount()
    render(<Live kind="instant" defaultTime="08:00" onChange={change} />)
    await user.click(trigger())
    await user.click(within(popup()).getByRole("button", { name: "Aujourd'hui" }))
    expect(change).toHaveBeenLastCalledWith("2026-12-11T13:00:00.000Z")
  })

  it("an instant past midnight UTC is still the evening before in Toronto", () => {
    render(<Live kind="instant" start="2026-12-16T02:00:00.000Z" />)
    expect(trigger()).toHaveAccessibleName("Échéance : mardi 15 décembre 2026, 21 h 00")
  })
})

describe("DatePicker words (W4-17)", () => {
  it("speaks the nearest lang, and every word is also a prop", async () => {
    const user = userEvent.setup({ delay: null })
    const { unmount } = render(
      <div lang="en-CA">
        <DatePicker label="Due" today={TODAY} timeZone={ZONE} value="2026-12-19" />
      </div>,
    )
    expect(trigger()).toHaveAccessibleName("Due: Saturday, December 19, 2026")
    expect(trigger()).toHaveTextContent("Sat, Dec 19")
    await user.click(trigger())
    expect(popup()).toHaveAccessibleName("Choose a date")
    expect(within(popup()).getByRole("button", { name: "Next Monday" })).toBeInTheDocument()
    expect(popup().querySelector("thead th")).toHaveAttribute("aria-label", expect.stringMatching(/^monday$/i))
    expect(within(popup()).getAllByRole("button", { name: "Clear" })).toHaveLength(2)
    unmount()
    render(<DatePicker label="Échéance" today={TODAY} lang="fr" value={null} words={{ placeholder: "Sans date" }} />)
    expect(trigger()).toHaveTextContent("Sans date")
    expect(DATE_PICKER_WORDS.fr.clear).toBe("Effacer")
    expect(DATE_PICKER_WORDS.en.nextMonday).toBe("Next Monday")
  })

  // Kaleb, question 131, option b (2026-12-16): the example line starts with "Essayez :" ("Try:"), so
  // it reads as forms to type, not as one date; and each form it names is one the field reads.
  it("starts the example line with Essayez : (Try:), and the field reads every form it lists", () => {
    expect(DATE_PICKER_WORDS.fr.hint).toBe("Essayez\u00a0: demain, ven., 19 déc.")
    expect(DATE_PICKER_WORDS.en.hint).toBe("Try: tomorrow, fri, dec 19")
    for (const lang of ["fr", "en"] as const) {
      const forms = DATE_PICKER_WORDS[lang].hint.replace(/^[^:]*:\s*/, "").split(/,\s+/)
      expect(forms).toHaveLength(3)
      for (const form of forms) expect(parseDay(form, TODAY, lang), `${lang}: ${form}`).not.toBeNull()
    }
  })
})

describe("DatePicker accessibility (W4-17)", () => {
  it("renders without axe violations, closed and open", async () => {
    const user = userEvent.setup({ delay: null })
    const { container } = render(
      <main>
        <Live start="2026-12-19" due trigger="chip" />
      </main>,
    )
    expect((await axe.run(container)).violations).toEqual([])
    await user.click(trigger())
    expect((await axe.run(popup())).violations).toEqual([])
  })
})
