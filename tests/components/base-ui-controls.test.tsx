import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TaskCheck } from "@/components/ui/task-check"

// Wave 5 slice 1 (W5-06, W5-07; D-109, Δ-222, Δ-223): Checkbox, TaskCheck, Switch, Slider and Tabs
// on Base UI. Each keeps its v4 API where the plan keeps it (the arrays, the indeterminate value,
// automatic activation) and takes Base UI's state attributes.

describe("Checkbox on Base UI (W5-06)", () => {
  it("shows checked, unchecked and indeterminate with Base UI's attributes", () => {
    render(
      <>
        <Checkbox aria-label="Coché" defaultChecked />
        <Checkbox aria-label="Vide" />
        <Checkbox aria-label="En partie" checked="indeterminate" onCheckedChange={() => {}} />
      </>,
    )
    const on = screen.getByRole("checkbox", { name: "Coché" })
    const off = screen.getByRole("checkbox", { name: "Vide" })
    const some = screen.getByRole("checkbox", { name: "En partie" })
    expect(on.tagName).toBe("BUTTON")
    expect(on).toHaveAttribute("type", "button")
    expect(on).toHaveAttribute("data-checked")
    expect(on).toHaveAttribute("aria-checked", "true")
    expect(off).toHaveAttribute("data-unchecked")
    expect(off).toHaveAttribute("aria-checked", "false")
    expect(some).toHaveAttribute("data-indeterminate")
    expect(some).toHaveAttribute("aria-checked", "mixed")
    for (const box of [on, off, some]) expect(box).not.toHaveAttribute("data-state")
  })

  it("gives the callback a boolean, from the indeterminate state too", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Checkbox aria-label="Tout" checked="indeterminate" onCheckedChange={onCheckedChange} />)
    await user.click(screen.getByRole("checkbox", { name: "Tout" }))
    expect(onCheckedChange).toHaveBeenCalledTimes(1)
    expect(typeof onCheckedChange.mock.calls[0][0]).toBe("boolean")
  })

  it("leaves an uncontrolled indeterminate state on its first press, as Radix's did", async () => {
    const user = userEvent.setup()
    render(<Checkbox aria-label="Tout" defaultChecked="indeterminate" />)
    const box = screen.getByRole("checkbox", { name: "Tout" })
    expect(box).toHaveAttribute("aria-checked", "mixed")
    await user.click(box)
    expect(box).toHaveAttribute("aria-checked", "true")
    expect(box).not.toHaveAttribute("data-indeterminate")
    await user.click(box)
    expect(box).toHaveAttribute("aria-checked", "false")
  })

  it("is named and toggled by a <label htmlFor>", async () => {
    const user = userEvent.setup()
    render(
      <>
        <Checkbox id="archives" />
        <label htmlFor="archives">Inclure les archives</label>
      </>,
    )
    const box = screen.getByRole("checkbox", { name: "Inclure les archives" })
    await user.click(screen.getByText("Inclure les archives"))
    expect(box).toHaveAttribute("aria-checked", "true")
  })

  it("is disabled with the attribute, and a press does nothing", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Checkbox aria-label="Verrouillé" disabled onCheckedChange={onCheckedChange} />)
    const box = screen.getByRole("checkbox", { name: "Verrouillé" })
    expect(box).toBeDisabled()
    expect(box).toHaveAttribute("data-disabled")
    await user.click(box)
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it("posts its name and value with its form, through Base UI's hidden input after the button", () => {
    render(
      <form aria-label="Filtre">
        <Checkbox aria-label="Archives" name="archives" value="oui" defaultChecked />
        <Checkbox aria-label="Brouillons" name="brouillons" value="oui" />
      </form>,
    )
    const form = screen.getByRole("form", { name: "Filtre" }) as HTMLFormElement
    const data = new FormData(form)
    expect(data.get("archives")).toBe("oui")
    expect(data.get("brouillons")).toBeNull()
    expect(screen.getByRole("checkbox", { name: "Archives" }).nextElementSibling?.tagName).toBe("INPUT")
  })
})

describe("TaskCheck on Base UI (W5-06)", () => {
  it("toggles on a press and on Space, with data-checked", async () => {
    const user = userEvent.setup()
    function Task() {
      const [done, setDone] = React.useState(false)
      return <TaskCheck aria-label="Envoyer l'épreuve" hue="day" checked={done} onCheckedChange={setDone} />
    }
    render(<Task />)
    const box = screen.getByRole("checkbox", { name: "Envoyer l'épreuve" })
    await user.click(box)
    expect(box).toHaveAttribute("data-checked")
    box.focus()
    await user.keyboard(" ")
    expect(box).toHaveAttribute("data-unchecked")
  })
})

describe("Switch on Base UI (W5-07)", () => {
  it("toggles on a press, Space and Enter, with the boolean", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="Courriels" onCheckedChange={onCheckedChange} />)
    const toggle = screen.getByRole("switch", { name: "Courriels" })
    expect(toggle.tagName).toBe("BUTTON")
    expect(toggle).toHaveAttribute("data-unchecked")
    await user.click(toggle)
    expect(toggle).toHaveAttribute("data-checked")
    expect(onCheckedChange).toHaveBeenLastCalledWith(true, expect.anything())
    toggle.focus()
    await user.keyboard(" ")
    expect(toggle).toHaveAttribute("data-unchecked")
    await user.keyboard("{Enter}")
    expect(toggle).toHaveAttribute("data-checked")
  })

  it("is named by a <label htmlFor> and disabled with the attribute", () => {
    render(
      <>
        <Switch id="direct" disabled />
        <label htmlFor="direct">Mises à jour en direct</label>
      </>,
    )
    expect(screen.getByRole("switch", { name: "Mises à jour en direct" })).toBeDisabled()
  })
})

// The range input inside each thumb takes the keys and the name. jsdom has no layout, so Base UI keeps
// an edge-aligned thumb hidden until it measures; the tests find the input by its label.
const rangeOf = (name: string) => screen.getByLabelText(name, { selector: 'input[type="range"]' })

describe("Slider on Base UI (W5-07)", () => {
  it("draws its fill from the value itself, as Radix's Range did, not between the inset thumbs", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <>
        <Slider aria-label="Un" defaultValue={[40]} />
        <Slider aria-label="Plage" defaultValue={[20, 80]} min={0} max={200} />
      </>,
    )
    const [one, range] = [...container.querySelectorAll<HTMLElement>('[data-slot="slider-range"]')]
    const inlineStart = (el: HTMLElement) => el.getAttribute("style")?.match(/inset-inline-start:\s*([^;]+)/)?.[1]?.trim()
    expect(one.style.width).toBe("40%")
    expect(inlineStart(one)).toBe("0%")
    expect(range.style.width).toBe("30%")
    expect(inlineStart(range)).toBe("10%")
    const input = rangeOf("Un")
    input.focus()
    await user.keyboard("{End}")
    expect(one.style.width).toBe("100%")
  })

  it("moves by a step on the arrows, ten on the Page keys, to the ends on Home and End", async () => {
    const user = userEvent.setup()
    render(<Slider aria-label="Tension" defaultValue={[40]} />)
    const input = rangeOf("Tension")
    input.focus()
    await user.keyboard("{ArrowRight}")
    expect(input).toHaveAttribute("aria-valuenow", "41")
    await user.keyboard("{ArrowLeft}{ArrowLeft}")
    expect(input).toHaveAttribute("aria-valuenow", "39")
    await user.keyboard("{PageUp}")
    expect(input).toHaveAttribute("aria-valuenow", "49")
    await user.keyboard("{PageDown}")
    expect(input).toHaveAttribute("aria-valuenow", "39")
    await user.keyboard("{End}")
    expect(input).toHaveAttribute("aria-valuenow", "100")
    await user.keyboard("{Home}")
    expect(input).toHaveAttribute("aria-valuenow", "0")
  })

  it("keeps array values, and commits the array at the end of a key press", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const onValueCommitted = vi.fn()
    render(<Slider aria-label="Plage" defaultValue={[20, 80]} onValueChange={onValueChange} onValueCommitted={onValueCommitted} />)
    const inputs = screen.getAllByLabelText("Plage", { selector: 'input[type="range"]' })
    expect(inputs).toHaveLength(2)
    inputs[1].focus()
    await user.keyboard("{ArrowLeft}")
    expect(onValueChange).toHaveBeenLastCalledWith([20, 79], expect.anything())
    expect(onValueCommitted).toHaveBeenLastCalledWith([20, 79], expect.anything())
  })

  it("follows a controlled value", () => {
    const { rerender } = render(<Slider aria-label="Volume" value={[30]} onValueChange={() => {}} />)
    expect(rangeOf("Volume")).toHaveAttribute("aria-valuenow", "30")
    rerender(<Slider aria-label="Volume" value={[60]} onValueChange={() => {}} />)
    expect(rangeOf("Volume")).toHaveAttribute("aria-valuenow", "60")
  })

  it("draws its parts with their slots, the thumb a 44px target", () => {
    const { container } = render(<Slider aria-label="Volume" defaultValue={[20]} disabled />)
    const thumb = rangeOf("Volume").closest('[data-slot="slider-thumb"]')
    expect(thumb).toHaveClass("size-[var(--touch-target-min)]")
    expect(thumb).toHaveAttribute("data-disabled")
    expect(container.querySelector('[data-slot="slider"] > [data-slot="slider-control"] > [data-slot="slider-track"] > [data-slot="slider-range"]')).not.toBeNull()
  })
})

describe("Tabs on Base UI (W5-07)", () => {
  function Sections({ variant, activationMode }: { variant?: "track" | "underline"; activationMode?: "automatic" | "manual" }) {
    return (
      <Tabs defaultValue="apercu" activationMode={activationMode}>
        <TabsList variant={variant} aria-label="Sections">
          <TabsTrigger value="apercu">Aperçu</TabsTrigger>
          <TabsTrigger value="fichiers">Fichiers</TabsTrigger>
          <TabsTrigger value="historique">Historique</TabsTrigger>
        </TabsList>
        <TabsContent value="apercu">Lignes</TabsContent>
        <TabsContent value="fichiers" keepMounted>
          Épreuves
        </TabsContent>
        <TabsContent value="historique">Événements</TabsContent>
      </Tabs>
    )
  }

  it.each(["track", "underline"] as const)("activates as the arrows reach a tab (%s), Home and End too", async (variant) => {
    const user = userEvent.setup()
    render(<Sections variant={variant} />)
    await user.click(screen.getByRole("tab", { name: "Aperçu" }))
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("tab", { name: "Fichiers" })).toHaveFocus()
    expect(screen.getByRole("tab", { name: "Fichiers" })).toHaveAttribute("aria-selected", "true")
    expect(screen.getByRole("tab", { name: "Fichiers" })).toHaveAttribute("data-active")
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Épreuves")
    await user.keyboard("{End}")
    expect(screen.getByRole("tab", { name: "Historique" })).toHaveAttribute("aria-selected", "true")
    await user.keyboard("{Home}")
    expect(screen.getByRole("tab", { name: "Aperçu" })).toHaveAttribute("aria-selected", "true")
    await user.keyboard("{ArrowLeft}")
    expect(screen.getByRole("tab", { name: "Historique" })).toHaveFocus()
  })

  it("waits for Enter or Space with activationMode=manual", async () => {
    const user = userEvent.setup()
    render(<Sections activationMode="manual" />)
    await user.click(screen.getByRole("tab", { name: "Aperçu" }))
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("tab", { name: "Fichiers" })).toHaveFocus()
    expect(screen.getByRole("tab", { name: "Fichiers" })).toHaveAttribute("aria-selected", "false")
    await user.keyboard("{Enter}")
    expect(screen.getByRole("tab", { name: "Fichiers" })).toHaveAttribute("aria-selected", "true")
  })

  it("keeps a keepMounted panel in the page while hidden, and drops the others", () => {
    render(<Sections />)
    expect(screen.getByText("Épreuves", { selector: '[data-slot="tabs-content"]' })).not.toBeVisible()
    expect(screen.queryByText("Événements")).toBeNull()
  })

  describe("the underline bar", () => {
    const rect = (left: number, width: number) => ({ left, right: left + width, top: 0, bottom: 44, width, height: 44, x: left, y: 0, toJSON: () => ({}) })
    afterEach(() => vi.restoreAllMocks())

    it("scrolls the current tab into view when it changes", async () => {
      const user = userEvent.setup()
      vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(600)
      vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300)
      vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(80)
      vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
        if (this.getAttribute("role") === "tab") return rect(this.textContent === "Historique" ? 400 : 0, 80)
        return rect(0, 300)
      })
      render(<Sections variant="underline" />)
      const list = screen.getByRole("tablist", { name: "Sections" })
      expect(list.scrollLeft).toBe(0)
      await user.click(screen.getByRole("tab", { name: "Historique" }))
      expect(list.scrollLeft).toBe(180)
    })
  })
})

describe("the controls keep their v4 events where a page relies on them", () => {
  it("a Checkbox press inside a clickable row does not reach the row when the row stops it", () => {
    const onRow = vi.fn()
    render(
      <div role="row" onClick={onRow}>
        <Checkbox aria-label="Choisir" onClick={(event) => event.stopPropagation()} />
      </div>,
    )
    fireEvent.click(screen.getByRole("checkbox", { name: "Choisir" }))
    expect(onRow).not.toHaveBeenCalled()
    expect(screen.getByRole("checkbox", { name: "Choisir" })).toHaveAttribute("data-checked")
  })
})
