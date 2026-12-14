import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it } from "vitest"

import * as combobox from "@/components/ui/combobox"
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox"
import { Picker } from "@/components/ui/picker"

// Wave 2 open issues 1 and 2 (ECH-527), the parts jsdom can hold. Base UI prevents the pointerdown on
// every Combobox option; after a prevented pointerdown WebKit sends no click for a tap, so the option
// never selected (measured in Playwright's WebKit at 375: tests/e2e/overlay-nesting.ts check 2). On a
// touch pointer the option now lets the pointerdown through; a mouse and a pen stay as Base UI made
// them. The Picker's backdrop prevents its mousedown, so a press on it keeps the focus in the popup
// until the popup closes (open issue 2, measured in Playwright's Firefox at 375).

afterEach(() => {
  document.documentElement.lang = "fr-CA"
})

/** Dispatches a primary pointerdown of the given pointer type; true when something prevented it. */
function pointerDownPrevented(target: Element, pointerType: "mouse" | "pen" | "touch"): boolean {
  const event = new MouseEvent("pointerdown", { bubbles: true, cancelable: true, button: 0 })
  Object.defineProperty(event, "pointerType", { value: pointerType })
  Object.defineProperty(event, "isPrimary", { value: true })
  Object.defineProperty(event, "pointerId", { value: 1 })
  target.dispatchEvent(event)
  return event.defaultPrevented
}

const GARMENTS = ["Tee PC54", "Hoodie PC78H"]

describe("A tap on an option keeps its click (wave 2 open issue 1)", () => {
  it("Combobox: a touch pointerdown on an option is left alone; a mouse and a pen are prevented, as Base UI does", async () => {
    document.documentElement.lang = "en"
    const user = userEvent.setup()
    render(
      <Combobox items={GARMENTS}>
        <ComboboxInput aria-label="Garment" />
        <ComboboxContent>
          <ComboboxList>{(item: string) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList>
        </ComboboxContent>
      </Combobox>,
    )
    await user.click(screen.getByRole("button", { name: "Show options" }))
    const option = await screen.findByRole("option", { name: "Hoodie PC78H" })
    expect(pointerDownPrevented(option, "touch"), "touch: no preventDefault, so WebKit still sends the tap's click").toBe(false)
    expect(pointerDownPrevented(option, "mouse"), "mouse: Base UI keeps the focus in the field").toBe(true)
    expect(pointerDownPrevented(option, "pen")).toBe(true)
  })

  it("Picker: the same on its options and on its create row", async () => {
    document.documentElement.lang = "en"
    const user = userEvent.setup()
    render(<Picker label="Status" items={[{ value: "ready", label: "Ready" }, { value: "done", label: "Done" }]} onCreate={() => undefined} />)
    await user.click(screen.getByRole("combobox"))
    const option = await screen.findByRole("option", { name: "Done" })
    expect(pointerDownPrevented(option, "touch")).toBe(false)
    expect(pointerDownPrevented(option, "mouse")).toBe(true)
    await user.type(screen.getByRole("combobox", { name: "Search" }), "Rush")
    const create = await screen.findByRole("option", { name: "Create “Rush”" })
    expect(pointerDownPrevented(create, "touch")).toBe(false)
    expect(pointerDownPrevented(create, "mouse")).toBe(true)
  })

  it("tapSelects swallows the next preventDefault of a touch press only, then the event's own method is back", () => {
    const calls: string[] = []
    const make = (pointerType: string) => {
      const event = { pointerType, preventDefault: () => calls.push(`${pointerType} prevented`) } as unknown as React.PointerEvent<HTMLElement>
      return event
    }
    const touch = make("touch")
    combobox.tapSelects(touch)
    touch.preventDefault()
    touch.preventDefault()
    const mouse = make("mouse")
    combobox.tapSelects(mouse)
    mouse.preventDefault()
    expect(calls).toEqual(["touch prevented", "mouse prevented"])
  })
})

describe("A press on the Picker's backdrop keeps the focus in the popup (wave 2 open issue 2)", () => {
  it("the backdrop prevents its mousedown, so the focus does not leave the popup before it closes", async () => {
    document.documentElement.lang = "en"
    const user = userEvent.setup()
    render(<Picker label="Status" items={[{ value: "ready", label: "Ready" }]} />)
    await user.click(screen.getByRole("combobox"))
    await screen.findByRole("option", { name: "Ready" })
    const backdrop = document.querySelector('[data-slot="picker-backdrop"]')!
    expect(backdrop).not.toBeNull()
    const mousedown = new MouseEvent("mousedown", { bubbles: true, cancelable: true, button: 0 })
    backdrop.dispatchEvent(mousedown)
    expect(mousedown.defaultPrevented).toBe(true)
  })
})
