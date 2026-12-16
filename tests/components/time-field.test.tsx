import * as React from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { describe, expect, it, vi } from "vitest"

import { TIME_FIELD_WORDS, TimeField, type TimeFieldProps } from "@/components/ui/time-field"

// Wave 4 slice 3 (W4-18, D-100 and Δ-204 proposed): the TimeField reads a typed time in French and
// English, saves it on leaving, keeps a time it cannot read with aria-invalid, offers the steps from
// min to max opened on the nearest, and writes "HH:mm" or "HH:mm:00". The browsers run the keys in
// tests/e2e/dates.spec.ts.

function Live(props: Partial<TimeFieldProps> & { start?: string | null; onChange?: (value: string | null) => void }) {
  const { start = null, onChange, ...rest } = props
  const [value, setValue] = React.useState<string | null>(start)
  // A button after the field, so Tab leaves it for a known place: with nothing after it, jsdom's Tab
  // can land in the open list's portal, and the field then is not left. The steps run from 7 h 00 to
  // 18 h 00 unless a test sets them: typing opens the list, and 45 steps instead of 96 keep each test
  // well inside its timeout when the whole suite runs at once.
  return (
    <>
      <TimeField
        aria-label="Heure de début"
        lang="fr"
        min="07:00"
        max="18:00"
        {...rest}
        value={value}
        onValueChange={(next) => {
          setValue(next)
          onChange?.(next)
        }}
      />
      <button type="button">Suivant</button>
    </>
  )
}

const input = () => screen.getByRole("combobox", { name: /Heure de début|Start time/ })

describe("TimeField (W4-18)", () => {
  it("shows the saved time in French, and the default time as its placeholder", () => {
    const { unmount } = render(<Live start="14:30" />)
    expect(input()).toHaveValue("14 h 30")
    unmount()
    render(<Live />)
    expect(input()).toHaveValue("")
    expect(input()).toHaveAttribute("placeholder", "9 h 00")
  })

  // One test per form: typing opens the list, and five forms in one test ran past the 20s timeout
  // when the whole suite ran at once.
  it.each([
    ["1430", "14:30", "14 h 30"],
    ["9 h 15", "09:15", "9 h 15"],
    ["14h45", "14:45", "14 h 45"],
    ["midi", "12:00", "12 h 00"],
    ["2:30 pm", "14:30", "14 h 30"],
  ] as const)("reads %s and saves it on leaving the field", async (typed, saved, shown) => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    render(<Live onChange={change} start="10:00" />)
    await user.clear(input())
    await user.type(input(), typed)
    await user.tab()
    expect(change).toHaveBeenCalledTimes(1)
    expect(change).toHaveBeenLastCalledWith(saved)
    expect(input()).toHaveValue(shown)
    expect(input()).not.toHaveAttribute("aria-invalid")
  })

  it("writes HH:mm:00 with seconds, GlobalVision's shape, and a hidden input with name", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    const { container } = render(<Live seconds name="startsAt" onChange={change} />)
    await user.type(input(), "8h")
    await user.tab()
    expect(change).toHaveBeenLastCalledWith("08:00:00")
    expect(container.querySelector('input[type="hidden"][name="startsAt"]')).toHaveValue("08:00:00")
  })

  it("keeps a time it cannot read, marked invalid and said under the field", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    render(<Live start="10:00" onChange={change} />)
    await user.clear(input())
    await user.type(input(), "plus tard")
    await user.tab()
    expect(change).not.toHaveBeenCalled()
    expect(input()).toHaveValue("plus tard")
    expect(input()).toHaveAttribute("aria-invalid", "true")
    expect(input()).toHaveAccessibleDescription("Heure non reconnue")
    // Typing again clears the mark until the next leave.
    await user.type(input(), "x")
    expect(input()).not.toHaveAttribute("aria-invalid")
  })

  it("refuses a time out of range and says the range", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    render(<Live min="07:00" max="18:00" onChange={change} />)
    await user.type(input(), "20h")
    await user.tab()
    expect(change).not.toHaveBeenCalled()
    expect(input()).toHaveAttribute("aria-invalid", "true")
    expect(input()).toHaveAccessibleDescription("Entre 7 h 00 et 18 h 00")
  })

  it("Escape puts the saved time back", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    render(<Live start="10:00" onChange={change} />)
    await user.clear(input())
    await user.type(input(), "15h")
    await user.keyboard("{Escape}")
    expect(input()).toHaveValue("10 h 00")
    await user.tab()
    expect(change).not.toHaveBeenCalled()
  })

  it("Enter saves the typed time when the arrows did not move", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    render(<Live onChange={change} />)
    await user.type(input(), "16h40{Enter}")
    expect(change).toHaveBeenLastCalledWith("16:40")
    expect(input()).toHaveValue("16 h 40")
  })

  it("opens the steps from min to max on the nearest, and Enter picks the one the arrows moved to", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    render(<Live start="10:20" min="07:00" max="18:00" onChange={change} />)
    // Tab in: the list stays shut until ArrowDown (a press on the field opens it too).
    await user.tab()
    expect(input()).toHaveFocus()
    expect(screen.queryByRole("listbox")).toBeNull()
    await user.keyboard("{ArrowDown}")
    const list = await screen.findByRole("listbox", { name: "Heures" })
    const options = Array.from(list.querySelectorAll('[role="option"]'))
    expect(options[0]).toHaveTextContent("7 h 00")
    expect(options.at(-1)).toHaveTextContent("18 h 00")
    expect(options).toHaveLength(45)
    // 10:20 is nearest 10:15: it is the one marked selected, and the saved time has no step of its own.
    expect(screen.getByRole("option", { name: "10 h 15" })).toHaveAttribute("aria-selected", "true")
    await user.keyboard("{ArrowDown}{Enter}")
    expect(change).toHaveBeenLastCalledWith("10:30")
    expect(input()).toHaveValue("10 h 30")
  })

  // Skeptic FIX-NOW 1: typing opened the list with nothing highlighted, so ArrowDown went to the first
  // step and Enter saved it. Typing now never opens the list; ArrowDown opens it on the nearest step.
  it("typing keeps the list shut; ArrowDown then opens it on the step nearest the typed time", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    render(<Live step={30} min="09:00" onChange={change} />)
    await user.click(input())
    await user.keyboard("{Escape}")
    await user.type(input(), "10:10")
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    await user.keyboard("{ArrowDown}")
    const list = await screen.findByRole("listbox", { name: "Heures" })
    await waitFor(() => expect(list.querySelector("[data-highlighted]")).toHaveTextContent("10 h 00"))
    await user.keyboard("{ArrowDown}")
    await waitFor(() => expect(list.querySelector("[data-highlighted]")).toHaveTextContent("10 h 30"))
    await user.keyboard("{Enter}")
    expect(change).toHaveBeenLastCalledWith("10:30")
    expect(input()).toHaveValue("10 h 30")
  })

  it("typing then Enter saves the typed time, not a step", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    render(<Live step={30} min="09:00" onChange={change} />)
    await user.click(input())
    await user.type(input(), "10:10")
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    await user.keyboard("{Enter}")
    expect(change).toHaveBeenLastCalledWith("10:10")
    expect(input()).toHaveValue("10 h 10")
  })

  it("a press on a step saves it", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    render(<Live start="09:00" step={30} onChange={change} />)
    await user.click(input())
    await user.keyboard("{ArrowDown}")
    await user.click(await screen.findByRole("option", { name: "13 h 30" }))
    expect(change).toHaveBeenLastCalledWith("13:30")
  })

  it("empty saves null; required puts the saved time back", async () => {
    const user = userEvent.setup({ delay: null })
    const change = vi.fn()
    const { unmount } = render(<Live start="09:00" onChange={change} />)
    await user.clear(input())
    await user.tab()
    expect(change).toHaveBeenLastCalledWith(null)
    unmount()
    change.mockClear()
    render(<Live start="09:00" required onChange={change} />)
    await user.clear(input())
    await user.tab()
    expect(change).not.toHaveBeenCalled()
    expect(input()).toHaveValue("9 h 00")
  })

  it("speaks English after the nearest lang, and every word is a prop", async () => {
    const user = userEvent.setup({ delay: null })
    const { unmount } = render(
      <div lang="en-CA">
        <TimeField aria-label="Start time" value="14:30" />
      </div>,
    )
    expect(input()).toHaveValue("2:30 p.m.")
    unmount()
    render(<Live words={{ unknown: "Pas une heure" }} />)
    await user.type(input(), "zz")
    await user.tab()
    expect(input()).toHaveAccessibleDescription("Pas une heure")
    expect(TIME_FIELD_WORDS.en.unknown).toBe("Time not recognized")
  })

  it("ghost wears no box until focused and draws no clock", () => {
    const { container } = render(<Live start="09:00" trigger="ghost" />)
    expect(container.querySelector('[data-slot="time-field"]')).toHaveAttribute("data-variant", "ghost")
    expect(container.querySelector('[data-slot="time-field-icon"]')).toBeNull()
    expect(input().className).toContain("border-transparent")
  })

  // Axe runs three times here (empty, invalid, open), so this one test has 40s.
  it("renders without axe violations, empty, invalid and open", async () => {
    const user = userEvent.setup({ delay: null })
    const { container } = render(
      <main>
        <label htmlFor="start">Début</label>
        <TimeField id="start" lang="fr" min="07:00" max="18:00" />
        <button type="button">Suivant</button>
      </main>,
    )
    expect((await axe.run(container)).violations).toEqual([])
    const field = screen.getByRole("combobox", { name: "Début" })
    await user.type(field, "zz")
    await user.tab()
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    expect(field).toHaveAttribute("aria-invalid", "true")
    expect((await axe.run(container)).violations).toEqual([])
    await user.click(field)
    await user.keyboard("{ArrowDown}")
    // Open, the page under the list is inert for assistive technology (Base UI), so the list is run alone.
    const list = await screen.findByRole("listbox", { name: "Heures" })
    expect((await axe.run(list.closest('[data-slot="time-field-content"]') as HTMLElement)).violations).toEqual([])
  }, 40_000)
})
