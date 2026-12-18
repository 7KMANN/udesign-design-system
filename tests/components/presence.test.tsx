import * as React from "react"
import axe from "axe-core"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Presence, PRESENCE_WORDS, type PresencePerson } from "@/components/ui/presence"

// v5.1.0 slice D (Task 20, Δ-277 proposed, D-113's terms, amends D-64): who else is viewing a record.
// The stack: up to max small Avatars, overlapping, then a "+n" tag; the avatars are hidden from
// assistive technology and the whole is one role="img" element named by one sentence, in the Tab
// order, with a Tooltip saying the same on hover and on keyboard focus. The dot: an 8px success dot
// with the same name and Tooltip, for a row. Nobody renders nothing; an id counts once. French puts a
// no-break space before the colon and between a count and its noun, so no line breaks there.

const people = (...names: string[]): PresencePerson[] => names.map((name, index) => ({ id: `u${index + 1}`, name }))

describe("Presence (presence, D-113, Δ-277)", () => {
  it("a stack of three avatars and +2, named by one sentence", () => {
    render(<Presence people={people("Jules", "Maya", "Léa", "Sam", "Noé")} />)
    const presence = screen.getByRole("img", { name: "Aussi sur cette fiche\u00a0: Jules, Maya, Léa et 2\u00a0autres" })
    expect(presence).toBeInTheDocument()
    expect(presence).toHaveAttribute("data-slot", "presence")
    expect(presence).toHaveAttribute("data-variant", "stack")
    expect(screen.getByText("+2")).toBeInTheDocument()
    // Three avatars, hidden, each the person's initial; the tag hidden too: the name says it all.
    const avatars = presence.querySelectorAll('[data-slot="avatar"]')
    expect([...avatars].map((avatar) => avatar.textContent)).toEqual(["J", "M", "L"])
    for (const avatar of avatars) expect(avatar).toHaveAttribute("aria-hidden", "true")
    expect(screen.getByText("+2").closest('[aria-hidden="true"]')).not.toBeNull()
    // In the Tab order, so a keyboard reaches the Tooltip.
    expect(presence).toHaveAttribute("tabindex", "0")
    // The tag shape, never a pill (ban 12), in tabular figures.
    expect(screen.getByText("+2")).toHaveClass("rounded-[var(--badge-radius,4px)]", "[font-variant-numeric:tabular-nums]")
  })

  it("renders nothing for nobody, the same person twice once, and no +0 under max", () => {
    const { container, rerender } = render(<Presence people={[]} />)
    expect(container).toBeEmptyDOMElement()
    rerender(
      <Presence
        people={[
          { id: "u1", name: "Jules" },
          { id: "u1", name: "Jules" },
        ]}
      />,
    )
    const one = screen.getByRole("img", { name: "Aussi sur cette fiche\u00a0: Jules" })
    expect(one.querySelectorAll('[data-slot="avatar"]')).toHaveLength(1)
    // Two tabs of one person, the first name wins.
    rerender(
      <Presence
        people={[
          { id: "u1", name: "Jules" },
          { id: "u2", name: "Maya" },
          { id: "u1", name: "Jules G." },
        ]}
      />,
    )
    const two = screen.getByRole("img", { name: "Aussi sur cette fiche\u00a0: Jules et Maya" })
    expect(two.querySelectorAll('[data-slot="avatar"]')).toHaveLength(2)
    expect(within(two).queryByText(/^\+/)).toBeNull()
    // Exactly max: three avatars, no tag.
    rerender(<Presence people={people("Jules", "Maya", "Léa")} />)
    const three = screen.getByRole("img", { name: "Aussi sur cette fiche\u00a0: Jules, Maya et Léa" })
    expect(three.querySelectorAll('[data-slot="avatar"]')).toHaveLength(3)
    expect(within(three).queryByText(/^\+/)).toBeNull()
    // max 2 and four people: two avatars, +2.
    rerender(<Presence people={people("Jules", "Maya", "Léa", "Sam")} max={2} />)
    expect(screen.getByRole("img", { name: "Aussi sur cette fiche\u00a0: Jules, Maya et 2\u00a0autres" })).toBeInTheDocument()
    expect(screen.getByText("+2")).toBeInTheDocument()
    // One beyond max: "1 autre".
    rerender(<Presence people={people("Jules", "Maya", "Léa", "Sam")} />)
    expect(screen.getByRole("img", { name: "Aussi sur cette fiche\u00a0: Jules, Maya, Léa et 1\u00a0autre" })).toBeInTheDocument()
    expect(screen.getByText("+1")).toBeInTheDocument()
  })

  it('speaks English with lang="en", and the dot has the same name', () => {
    const { rerender } = render(<Presence people={people("Jules", "Maya", "Léa", "Sam", "Noé")} lang="en" />)
    expect(screen.getByRole("img", { name: "Also on this record: Jules, Maya, Léa and 2\u00a0others" })).toHaveAttribute("lang", "en")
    rerender(<Presence people={people("Jules", "Maya")} lang="en" />)
    expect(screen.getByRole("img", { name: "Also on this record: Jules and Maya" })).toBeInTheDocument()
    rerender(<Presence people={people("Jules", "Maya", "Léa", "Sam")} lang="en" />)
    expect(screen.getByRole("img", { name: "Also on this record: Jules, Maya, Léa and 1\u00a0other" })).toBeInTheDocument()
    // The dot: an 8px success dot, the same sentence, in the Tab order, no avatar.
    rerender(<Presence people={people("Jules", "Maya", "Léa", "Sam", "Noé")} variant="dot" />)
    const dot = screen.getByRole("img", { name: "Aussi sur cette fiche\u00a0: Jules, Maya, Léa et 2\u00a0autres" })
    expect(dot).toHaveAttribute("data-variant", "dot")
    expect(dot).toHaveAttribute("tabindex", "0")
    expect(dot.querySelector('[data-slot="avatar"]')).toBeNull()
    expect(dot.querySelector('[data-slot="presence-dot"]')).toHaveClass("size-2", "bg-[var(--tone-success-solid)]")
    // The words are a record, overridable in part.
    expect(PRESENCE_WORDS.fr.more(2)).toBe("+2")
    expect(PRESENCE_WORDS.en.label(["Jules"], 0)).toBe("Also on this record: Jules")
    rerender(<Presence people={people("Jules")} words={{ label: (names) => `Ici aussi : ${names.join(", ")}` }} />)
    expect(screen.getByRole("img", { name: "Ici aussi : Jules" })).toBeInTheDocument()
  })

  it("the Tooltip says the same sentence on hover, and repeats the name rather than describing it", async () => {
    const user = userEvent.setup()
    render(<Presence people={people("Jules", "Maya")} />)
    const presence = screen.getByRole("img", { name: "Aussi sur cette fiche\u00a0: Jules et Maya" })
    await user.hover(presence)
    // textContent itself: toHaveTextContent folds the no-break space into a plain one.
    expect((await screen.findByRole("tooltip")).textContent).toBe("Aussi sur cette fiche\u00a0: Jules et Maya")
    expect(presence).not.toHaveAttribute("aria-describedby")
  })

  it("axe finds nothing on the stack and the dot", async () => {
    const { container } = render(
      <div>
        <Presence people={people("Jules", "Maya", "Léa", "Sam", "Noé")} />
        <Presence people={people("Jules")} variant="dot" />
      </div>,
    )
    expect((await axe.run(container)).violations.map((v) => v.id)).toEqual([])
  })
})
