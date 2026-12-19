import * as React from "react"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { COMMITTED_INPUT_WORDS, CommittedInput } from "@/components/ui/committed-input"
import { Field, FieldLabel } from "@/components/ui/field"

// v5.1.0 (committed-field, Δ-267, proposed): an always-open field that saves on blur or Enter, never
// while typing, and only when the value changed. GlobalVision wrote it 14 times (DS-GAP:
// committed-input) and the status page once. Its figures read through grid-core.ts (parseNumber,
// figureDraft, roundTo), as EditGrid's do. The browser: tests/e2e/committed-input.spec.ts.

beforeEach(() => {
  document.documentElement.lang = "fr-CA"
})

/** A labelled field whose page keeps the value, as a product does; onCommit is the spy and may refuse. */
function Kept<V extends string | number | null>({
  initial,
  onCommit,
  label = "Coût",
  ...props
}: { initial: V; onCommit: (value: V) => void | Promise<unknown>; label?: string } & Record<string, unknown>) {
  const [value, setValue] = React.useState<V>(initial)
  return (
    <>
      <Field>
        <FieldLabel htmlFor="field">{label}</FieldLabel>
        <CommittedInput
          id="field"
          {...(props as object)}
          value={value as never}
          onCommit={async (next: V) => {
            await onCommit(next)
            setValue(next)
          }}
        />
      </Field>
      <button type="button">Après</button>
    </>
  )
}

describe("CommittedInput (committed-field, Δ-267)", () => {
  it("commits on blur only when the value changed", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept initial="Rouge" onCommit={onCommit} label="Couleur" />)
    const field = screen.getByRole("textbox", { name: "Couleur" })
    // The same text, retyped: nothing.
    await user.clear(field)
    await user.type(field, "Rouge")
    await user.tab()
    expect(onCommit).not.toHaveBeenCalled()
    // Typing saves nothing until the field is left.
    await user.clear(field)
    await user.type(field, "Bleu")
    expect(onCommit).not.toHaveBeenCalled()
    await user.tab()
    expect(onCommit).toHaveBeenCalledTimes(1)
    expect(onCommit).toHaveBeenCalledWith("Bleu")
    expect(screen.getByRole("button", { name: "Après" })).toHaveFocus()
  })

  it("Enter commits and keeps the focus; Escape puts the value back", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept initial="Rouge" onCommit={onCommit} label="Couleur" />)
    const field = screen.getByRole("textbox", { name: "Couleur" })
    await user.clear(field)
    await user.type(field, "Vert{Enter}")
    expect(onCommit).toHaveBeenCalledWith("Vert")
    expect(field).toHaveFocus()
    expect(field).toHaveValue("Vert")
    // A second Enter, and the blur after it, save nothing more.
    await user.keyboard("{Enter}")
    await user.tab()
    expect(onCommit).toHaveBeenCalledTimes(1)
    await user.clear(field)
    await user.type(field, "Noir{Escape}")
    expect(field).toHaveValue("Vert")
    expect(field).toHaveFocus()
    await user.tab()
    expect(onCommit).toHaveBeenCalledTimes(1)
  })

  it("a money field reads either language's marks and a dollar sign, rounds to its decimals, and 12,5 against 12.5 commits nothing", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept initial={12.5} onCommit={onCommit} kind="money" lang="fr" />)
    const field = screen.getByRole("textbox", { name: "Coût" })
    // The field starts with the exact figure at the money's decimals, as the grid's does.
    expect(field).toHaveValue("12,50")
    expect(field).toHaveAttribute("inputmode", "decimal")
    expect(field).toHaveAttribute("type", "text")
    for (const text of ["12.50", "$12.50", "12,5", " 12,50 $ "]) {
      await user.clear(field)
      await user.type(field, text)
      await user.tab()
      expect(onCommit, text).not.toHaveBeenCalled()
      expect(field, text).toHaveValue("12,50")
    }
    // 1,005 rounds as a person does, to 1,01, never 1,00.
    await user.clear(field)
    await user.type(field, "1,005")
    await user.tab()
    expect(onCommit).toHaveBeenLastCalledWith(1.01)
    expect(field).toHaveValue("1,01")
  })

  it("a money field at three decimals keeps the third, groups and all", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept initial={0.035} onCommit={onCommit} kind="money" decimals={3} lang="fr" />)
    const field = screen.getByRole("textbox", { name: "Coût" })
    expect(field).toHaveValue("0,035")
    await user.tab()
    await user.tab()
    expect(onCommit).not.toHaveBeenCalled()
    await user.clear(field)
    await user.type(field, "1 234,567")
    await user.tab()
    expect(onCommit).toHaveBeenLastCalledWith(1234.567)
    expect(field).toHaveValue("1234,567")
  })

  it("an English field reads its own marks; a number keeps its decimals; empty commits null", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept initial={24} onCommit={onCommit} kind="number" lang="en" label="Quantity" />)
    const field = screen.getByRole("textbox", { name: "Quantity" })
    expect(field).toHaveValue("24")
    await user.clear(field)
    await user.type(field, "1,234.5")
    await user.tab()
    expect(onCommit).toHaveBeenLastCalledWith(1234.5)
    expect(field).toHaveValue("1234.5")
    await user.clear(field)
    await user.tab()
    expect(onCommit).toHaveBeenLastCalledWith(null)
    expect(field).toHaveValue("")
  })

  it("an unreadable figure keeps the text, marks the field invalid and commits nothing", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    render(<Kept initial={12.5} onCommit={onCommit} kind="money" />)
    const field = screen.getByRole("textbox", { name: "Coût" })
    await user.clear(field)
    await user.type(field, "douze")
    await user.tab()
    expect(onCommit).not.toHaveBeenCalled()
    expect(field).toHaveValue("douze")
    expect(field).toHaveAttribute("aria-invalid", "true")
    expect(field).toHaveAccessibleDescription(COMMITTED_INPUT_WORDS.fr.invalid)
    expect(document.querySelector('[data-slot="committed-input-error"]')).toHaveTextContent("Entrez un nombre.")
    // Typing again clears the mark; a figure saves.
    await user.click(field)
    await user.keyboard("{Control>}a{/Control}13")
    expect(field).not.toHaveAttribute("aria-invalid")
    await user.tab()
    expect(onCommit).toHaveBeenLastCalledWith(13)
    expect(document.querySelector('[data-slot="committed-input-error"]')).toBeNull()
  })

  it("a promise shows the wait; a refusal puts the value back and says why", async () => {
    const user = userEvent.setup()
    let reject: (error: unknown) => void = () => undefined
    const onCommit = vi.fn(() => new Promise((_, no) => (reject = no)))
    render(<Kept initial="Rouge" onCommit={onCommit} label="Couleur" />)
    const field = screen.getByRole("textbox", { name: "Couleur" })
    await user.clear(field)
    await user.type(field, "Bleu{Enter}")
    expect(onCommit).toHaveBeenCalledWith("Bleu")
    // The new value stays while it saves, with the wait on the field.
    expect(field).toHaveValue("Bleu")
    expect(field).toHaveAttribute("aria-busy", "true")
    expect(field.parentElement!.querySelector('[data-slot="spinner"]')).not.toBeNull()
    await act(async () => reject(new Error("Verrouillée par Maya")))
    expect(field).toHaveValue("Rouge")
    expect(field).not.toHaveAttribute("aria-busy")
    expect(field.parentElement!.querySelector('[data-slot="spinner"]')).toBeNull()
    expect(document.querySelector('[data-slot="committed-input-error"]')).toHaveTextContent("Verrouillée par Maya")
    expect(field).toHaveAccessibleDescription("Verrouillée par Maya")
    expect(field).not.toHaveAttribute("aria-invalid")
  })

  it("a refusal with no reason says the change was not saved, in the field's language", async () => {
    const user = userEvent.setup()
    render(
      <div lang="en">
        <Kept initial="Red" onCommit={() => Promise.reject(new Error(""))} label="Colour" />
      </div>,
    )
    const field = screen.getByRole("textbox", { name: "Colour" })
    await user.clear(field)
    await user.type(field, "Blue{Enter}")
    expect(await screen.findByText(COMMITTED_INPUT_WORDS.en.refused)).toBeInTheDocument()
    expect(field).toHaveValue("Red")
  })

  it("follows a new value while it is not being edited", () => {
    const onCommit = vi.fn()
    const { rerender } = render(<CommittedInput aria-label="Coût" kind="money" value={12.5} onCommit={onCommit} />)
    const field = screen.getByRole("textbox", { name: "Coût" })
    expect(field).toHaveValue("12,50")
    rerender(<CommittedInput aria-label="Coût" kind="money" value={14} onCommit={onCommit} />)
    expect(field).toHaveValue("14,00")
    rerender(<CommittedInput aria-label="Coût" kind="money" value={null} onCommit={onCommit} />)
    expect(field).toHaveValue("")
    expect(onCommit).not.toHaveBeenCalled()
  })

  it("keeps what is being typed when the value moves under it", async () => {
    const user = userEvent.setup()
    const onCommit = vi.fn()
    const { rerender } = render(<CommittedInput aria-label="Note" value="Avant" onCommit={onCommit} />)
    const field = screen.getByRole("textbox", { name: "Note" })
    await user.click(field)
    await user.keyboard("{Control>}a{/Control}Mien")
    rerender(<CommittedInput aria-label="Note" value="Autre" onCommit={onCommit} />)
    expect(field).toHaveValue("Mien")
    await user.tab()
    expect(onCommit).toHaveBeenCalledWith("Mien")
  })

  it("keeps a text typed into it on mount, before it read its language (as a page that fills it does)", async () => {
    const onCommit = vi.fn()
    function Typed() {
      const box = React.useRef<HTMLDivElement>(null)
      React.useEffect(() => {
        const field = box.current!.querySelector("input")!
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, "douze")
        field.dispatchEvent(new Event("input", { bubbles: true }))
      }, [])
      return (
        <div ref={box} lang="en">
          <CommittedInput aria-label="Cost" kind="money" value={12.5} onCommit={onCommit} />
        </div>
      )
    }
    render(<Typed />)
    const field = screen.getByRole("textbox", { name: "Cost" })
    expect(field).toHaveValue("douze")
    act(() => field.dispatchEvent(new FocusEvent("focusout", { bubbles: true })))
    expect(field).toHaveAttribute("aria-invalid", "true")
    expect(field).toHaveAccessibleDescription("Enter a number.")
    expect(onCommit).not.toHaveBeenCalled()
  })

  it("passes the caller's own description and handlers through, and has no axe violation", async () => {
    const user = userEvent.setup()
    const onBlur = vi.fn()
    const { container } = render(
      <>
        <CommittedInput aria-label="Coût" aria-describedby="aide" kind="money" value={null} onCommit={() => undefined} onBlur={onBlur} />
        <p id="aide">Avant taxes</p>
      </>,
    )
    const field = screen.getByRole("textbox", { name: "Coût" })
    expect(field).toHaveAccessibleDescription("Avant taxes")
    await user.click(field)
    await user.tab()
    expect(onBlur).toHaveBeenCalledTimes(1)
    const result = await axe.run(container, { rules: { region: { enabled: false } } })
    expect(result.violations.map((violation) => violation.id)).toEqual([])
  })
})

// v5.2.0 (Q-14, Δ-314 proposed): onCommit may return, or resolve to, the value the page kept (clamped,
// rounded, made whole), and the field shows it. Found by GlobalVision (its settleFigure, DS-GAP), held
// for v5.2.0 in docs/research/2026-12-components/v5.1.0-fix-batch.md.
describe("CommittedInput shows the value the page kept (Q-14)", () => {
  /** The pending saves of <Margin wait>, settled by the test. */
  const settles: Array<() => void> = []
  /** A margin the page holds at 90 at most: the value never moves when 95 is typed over 90. */
  function Margin({ wait = false }: { wait?: boolean }) {
    const [value, setValue] = React.useState<number | null>(90)
    const keep = (next: number | null) => {
      const kept = next === null ? null : Math.min(Math.round(next), 90)
      setValue(kept)
      return kept
    }
    return (
      <CommittedInput
        aria-label="Marge"
        kind="number"
        value={value}
        onCommit={(next) => (wait ? new Promise<number | null>((done) => settles.push(() => done(keep(next)))) : keep(next))}
      />
    )
  }

  it("a figure the page clamps back onto the saved value shows the saved value, not what was typed", async () => {
    const user = userEvent.setup()
    render(<Margin />)
    const field = screen.getByRole("textbox", { name: "Marge" })
    await user.click(field)
    await user.keyboard("{Control>}a{/Control}95")
    await user.tab()
    expect(field).toHaveValue("90")
  })

  it("a promise that resolves to the kept figure shows it once it settles", async () => {
    const user = userEvent.setup()
    render(<Margin wait />)
    const field = screen.getByRole("textbox", { name: "Marge" })
    await user.click(field)
    await user.keyboard("{Control>}a{/Control}95{Enter}")
    // While it saves, the typed figure and the wait.
    expect(field).toHaveValue("95")
    expect(field).toHaveAttribute("aria-busy", "true")
    await act(async () => settles.shift()!())
    expect(field).not.toHaveAttribute("aria-busy")
    expect(field).toHaveValue("90")
    // Rounded too: 42,6 is kept as 43.
    await user.keyboard("{Control>}a{/Control}42,6{Enter}")
    await act(async () => settles.shift()!())
    expect(field).toHaveValue("43")
  })

  it("a money figure kept at another amount shows it at its decimals; a kept null empties the field", () => {
    const onCommit = vi.fn((next: number | null) => (next === null ? null : 12))
    render(<CommittedInput aria-label="Coût" kind="money" value={10} onCommit={onCommit} />)
    const field = screen.getByRole("textbox", { name: "Coût" })
    act(() => {
      field.focus()
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, "15")
      field.dispatchEvent(new Event("input", { bubbles: true }))
      field.blur()
    })
    expect(onCommit).toHaveBeenLastCalledWith(15)
    expect(field).toHaveValue("12,00")
    act(() => {
      field.focus()
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, "")
      field.dispatchEvent(new Event("input", { bubbles: true }))
      field.blur()
    })
    expect(onCommit).toHaveBeenLastCalledWith(null)
    expect(field).toHaveValue("")
  })

  it("a text field shows the text the page kept", async () => {
    const user = userEvent.setup()
    render(<CommittedInput aria-label="Code" value="UD-1" onCommit={(next) => next.toUpperCase()} />)
    const field = screen.getByRole("textbox", { name: "Code" })
    await user.click(field)
    await user.keyboard("{Control>}a{/Control}ud-12")
    await user.tab()
    expect(field).toHaveValue("UD-12")
  })

  it("anything else returned is not a kept value: the field keeps what was typed (a response object, undefined)", async () => {
    const user = userEvent.setup()
    const { rerender } = render(<CommittedInput aria-label="Coût" kind="number" value={1} onCommit={() => Promise.resolve({ ok: true })} />)
    const field = screen.getByRole("textbox", { name: "Coût" })
    await user.click(field)
    await user.keyboard("{Control>}a{/Control}7{Enter}")
    await act(() => Promise.resolve())
    expect(field).toHaveValue("7")
    rerender(<CommittedInput aria-label="Coût" kind="number" value={1} onCommit={() => "8" as never} />)
    await user.keyboard("{Control>}a{/Control}9{Enter}")
    expect(field).toHaveValue("9")
    rerender(<CommittedInput aria-label="Coût" kind="number" value={1} onCommit={() => Number.NaN as never} />)
    await user.keyboard("{Control>}a{/Control}10{Enter}")
    expect(field).toHaveValue("10")
  })
})
