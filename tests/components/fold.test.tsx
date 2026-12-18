import * as React from "react"
import axe from "axe-core"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button } from "@/components/ui/button"
import { Fold } from "@/components/ui/fold"

// v5.1.0 slice D (Task 19, Δ-276 proposed; gap fold-with-actions): a section that folds, with its own
// buttons beside the fold. A Disclosure's <summary> is one control, so a garment line's Dupliquer and
// Retirer, or a project group's Détails and its progress, cannot sit in it: GlobalVision built this
// twice by hand. The toggle is a button inside the heading; the meta and the actions sit beside it.

function Garment(props: Partial<React.ComponentProps<typeof Fold>>) {
  return (
    <Fold
      title="Casquettes"
      meta="3 tailles · 48 pièces"
      actions={
        <>
          <Button variant="ghost">Dupliquer</Button>
          <Button variant="ghost">Retirer</Button>
        </>
      }
      {...props}
    >
      <p>Brodées au devant, fil 1 couleur.</p>
    </Fold>
  )
}

describe("Fold (fold-with-actions, Δ-276)", () => {
  it("the toggle is a button in the heading with aria-expanded and aria-controls; the actions sit beside it, not inside", () => {
    render(<Garment />)
    const toggle = screen.getByRole("button", { name: "Casquettes" })
    expect(screen.getByRole("heading", { level: 3, name: "Casquettes" })).toContainElement(toggle)
    expect(toggle).toHaveAttribute("type", "button")
    expect(toggle).toHaveAttribute("data-slot", "fold-toggle")
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    expect(within(toggle).queryByRole("button", { name: "Dupliquer" })).toBeNull()
    expect(screen.getByRole("region", { name: "Casquettes" })).toBeInTheDocument()
    // aria-controls names the body, which shows while open.
    const body = document.getElementById(toggle.getAttribute("aria-controls") ?? "") as HTMLElement
    expect(body).toHaveAttribute("data-slot", "fold-body")
    expect(body).toBeVisible()
    expect(body).toHaveTextContent("Brodées au devant")
    // The meta and the actions are outside the toggle and outside the heading, so the name stays the title.
    const heading = screen.getByRole("heading", { level: 3 })
    const meta = document.querySelector('[data-slot="fold-meta"]') as HTMLElement
    const actions = document.querySelector('[data-slot="fold-actions"]') as HTMLElement
    expect(meta).toHaveTextContent("3 tailles · 48 pièces")
    expect(heading).not.toContainElement(meta)
    expect(heading).not.toContainElement(actions)
    expect(within(actions).getByRole("button", { name: "Dupliquer" })).toBeInTheDocument()
    // The chevron is decoration.
    expect(toggle.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
  })

  it("a press on the toggle folds it; a press on an action does not", async () => {
    const user = userEvent.setup()
    const duplicate = vi.fn()
    render(
      <Garment
        actions={
          <Button variant="ghost" onClick={duplicate}>
            Dupliquer
          </Button>
        }
      />,
    )
    const toggle = screen.getByRole("button", { name: "Casquettes" })
    await user.click(screen.getByRole("button", { name: "Dupliquer" }))
    expect(duplicate).toHaveBeenCalledTimes(1)
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    await user.click(toggle)
    expect(toggle).toHaveAttribute("aria-expanded", "false")
    const body = document.getElementById(toggle.getAttribute("aria-controls") ?? "") as HTMLElement
    expect(body).not.toBeVisible()
    expect(body).toHaveAttribute("hidden")
    expect(document.querySelector('[data-slot="fold"]')).toHaveAttribute("data-state", "closed")
    // The keyboard: Enter and Space on the toggle, as on any button.
    toggle.focus()
    await user.keyboard("{Enter}")
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    await user.keyboard(" ")
    expect(toggle).toHaveAttribute("aria-expanded", "false")
  })

  it("follows open and calls onOpenChange", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const { rerender } = render(<Garment open={false} onOpenChange={onOpenChange} />)
    const toggle = screen.getByRole("button", { name: "Casquettes" })
    expect(toggle).toHaveAttribute("aria-expanded", "false")
    // The page keeps it shut: a press asks, and the fold stays as the page says.
    await user.click(toggle)
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    expect(toggle).toHaveAttribute("aria-expanded", "false")
    rerender(<Garment open onOpenChange={onOpenChange} />)
    expect(toggle).toHaveAttribute("aria-expanded", "true")
    await user.click(toggle)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    // Uncontrolled: defaultOpen false starts folded and onOpenChange still hears each press.
    const heard = vi.fn()
    render(<Fold title="Hoodies" defaultOpen={false} onOpenChange={heard}>Rien</Fold>)
    const hoodies = screen.getByRole("button", { name: "Hoodies" })
    expect(hoodies).toHaveAttribute("aria-expanded", "false")
    await user.click(hoodies)
    expect(hoodies).toHaveAttribute("aria-expanded", "true")
    expect(heard).toHaveBeenCalledWith(true)
  })

  it("headingLevel sets the level, and the toggle presses, hovers and shows its ring (rule 2)", () => {
    render(<Fold title="Projet Boutique" headingLevel={2}>…</Fold>)
    expect(screen.getByRole("heading", { level: 2, name: "Projet Boutique" })).toBeInTheDocument()
    const toggle = screen.getByRole("button", { name: "Projet Boutique" })
    expect(toggle).toHaveClass("cursor-pointer", "active:bg-[var(--interactive-pressed)]", "focus-visible:outline-[color:var(--interactive-focus)]", "min-h-[var(--touch-target-min)]")
    expect(toggle.className).toMatch(/hover:[^\s]*bg-\[var\(--interactive-hover\)\]/)
    // The chevron turns on the fast role, never a raw duration.
    expect(toggle.querySelector("svg")).toHaveClass("duration-[var(--motion-duration-fast)]")
    // No meta and no actions: no empty slots.
    expect(document.querySelector('[data-slot="fold-meta"], [data-slot="fold-actions"]')).toBeNull()
  })

  it("the heading is in the display face, as Card, Dialog and Sheet titles are, and the toggle inherits it (Δ-276)", () => {
    render(<Garment />)
    const heading = screen.getByRole("heading", { level: 3, name: "Casquettes" })
    expect(heading).toHaveClass("[font-family:var(--font-display)]", "text-[length:var(--text-h3)]", "font-[number:var(--fw-heading,600)]")
    // The toggle takes the heading's whole font, so its title shows in the display face too.
    expect(screen.getByRole("button", { name: "Casquettes" })).toHaveClass("[font:inherit]")
  })

  it("axe finds nothing, open and folded", async () => {
    const { container } = render(
      <>
        <Garment />
        <Garment title="Hoodies" defaultOpen={false} />
      </>,
    )
    expect((await axe.run(container)).violations.map((v) => v.id)).toEqual([])
  })
})
