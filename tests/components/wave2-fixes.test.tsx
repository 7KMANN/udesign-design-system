import * as React from "react"
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from "@/components/ui/context-menu"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu"
import { Picker } from "@/components/ui/picker"
import { Toaster, toast, undoStack } from "@/components/ui/toaster"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { readRegionAttributes } from "@/components/ui/use-overlay"
import { toast as staticToast } from "../../js/static/toast"

// Wave 2's review fixes (ECH-527, round 28, Δ-141), the parts jsdom can hold. The long press, the
// forced colours, the corners and the toast's targets on a phone are measured in the browser:
// tests/e2e/ops-actions.spec.ts, tests/e2e/wave2-finish.spec.ts.

afterEach(() => {
  document.documentElement.lang = "fr-CA"
})

// A mouse comes over the trigger: Base UI's tooltip reads the pointer's type on pointerenter and
// waits its delay from the mouse's last move over it (wave 5, W5-12).
function hoverWithMouse(element: HTMLElement) {
  fireEvent.pointerEnter(element, { pointerType: "mouse" })
  fireEvent.mouseEnter(element)
  fireEvent.mouseMove(element)
}

describe("Tooltip's delay comes from its provider (fix 2)", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("a hover inside <TooltipProvider delayDuration={0}> opens after 0ms", () => {
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger>Explain status</TooltipTrigger>
          <TooltipContent>Current semantic state</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )
    act(() => {
      hoverWithMouse(screen.getByRole("button", { name: "Explain status" }))
    })
    act(() => {
      vi.advanceTimersByTime(0)
    })
    expect(screen.getByRole("tooltip")).toHaveTextContent("Current semantic state")
  })

  it("a hover with no provider above waits the 400ms delay: still closed at 399ms", () => {
    render(
      <Tooltip>
        <TooltipTrigger>Explain status</TooltipTrigger>
        <TooltipContent>Current semantic state</TooltipContent>
      </Tooltip>,
    )
    act(() => {
      hoverWithMouse(screen.getByRole("button", { name: "Explain status" }))
    })
    act(() => {
      vi.advanceTimersByTime(399)
    })
    expect(screen.queryByRole("tooltip")).toBeNull()
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(screen.getByRole("tooltip")).toHaveTextContent("Current semantic state")
  })

  it("a Tooltip's own delayDuration still wins over its provider's", () => {
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip delayDuration={700}>
          <TooltipTrigger>Explain status</TooltipTrigger>
          <TooltipContent>Current semantic state</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )
    act(() => {
      hoverWithMouse(screen.getByRole("button", { name: "Explain status" }))
    })
    act(() => {
      vi.advanceTimersByTime(699)
    })
    expect(screen.queryByRole("tooltip")).toBeNull()
  })
})

describe("Picker: picking what is already chosen changes nothing (fix 3)", () => {
  const items = [
    { value: "emb-1", label: "Embroidery 1" },
    { value: "emb-2", label: "Embroidery 2" },
  ]

  it("re-picking the chosen option does not call onValueChange, and the popup closes", async () => {
    document.documentElement.lang = "en"
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Picker label="Station" items={items} value="emb-1" onValueChange={onValueChange} />)
    const trigger = screen.getByRole("combobox")
    await user.click(trigger)
    await user.click(await screen.findByRole("option", { name: "Embroidery 1" }))
    expect(onValueChange).not.toHaveBeenCalled()
    await waitFor(() => expect(screen.queryByRole("option", { name: "Embroidery 1" })).toBeNull())
    expect(trigger).toHaveAccessibleName("Station: Embroidery 1")
    // Another option still applies.
    await user.click(trigger)
    await user.click(await screen.findByRole("option", { name: "Embroidery 2" }))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith("emb-2")
  })
})

describe("A right click on an open menu keeps the browser's menu off it (fix 10)", () => {
  it("Menu: the contextmenu on an item is prevented and stays in the popup; the caller's handler runs", async () => {
    const user = userEvent.setup()
    const outside = vi.fn()
    const own = vi.fn()
    render(
      <div onContextMenu={outside}>
        <Menu>
          <MenuTrigger>Actions</MenuTrigger>
          <MenuContent aria-label="Actions" onContextMenu={own}>
            <MenuItem>Copy link</MenuItem>
          </MenuContent>
        </Menu>
      </div>,
    )
    await user.click(screen.getByRole("button", { name: "Actions" }))
    const item = await screen.findByRole("menuitem", { name: "Copy link" })
    const event = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2 })
    act(() => {
      item.dispatchEvent(event)
    })
    expect(event.defaultPrevented).toBe(true)
    expect(own).toHaveBeenCalledTimes(1)
    expect(outside).not.toHaveBeenCalled()
    expect(screen.getByRole("menu", { name: "Actions" })).toBeInTheDocument()
  })

  it("ContextMenu: a right click on its open item is prevented, and the menu stays open", async () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger render={<div />}>
          <span>UD-2044</span>
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="Actions for UD-2044">
          <MenuItem>Open</MenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    )
    act(() => {
      fireEvent.contextMenu(screen.getByText("UD-2044"), { clientX: 20, clientY: 20 })
    })
    const item = await screen.findByRole("menuitem", { name: "Open" })
    const event = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2 })
    act(() => {
      item.dispatchEvent(event)
    })
    expect(event.defaultPrevented).toBe(true)
    expect(screen.getByRole("menu", { name: "Actions for UD-2044" })).toBeInTheDocument()
  })
})

describe("readRegionAttributes (fix 7)", () => {
  it("reads the element's own region and those above it, never <html>'s", () => {
    document.documentElement.setAttribute("data-density", "compact")
    const { container } = render(
      <div data-scenario="task">
        <section data-density="default" data-testid="shell">
          <p data-testid="inside">Step</p>
        </section>
      </div>,
    )
    expect(readRegionAttributes(screen.getByTestId("inside"))).toEqual({ "data-scenario": "task", "data-density": "default" })
    expect(readRegionAttributes(screen.getByTestId("shell"))).toEqual({ "data-scenario": "task", "data-density": "default" })
    expect(readRegionAttributes(container)).toEqual({})
    expect(readRegionAttributes(null)).toEqual({})
    document.documentElement.removeAttribute("data-density")
  })
})

describe("Toasts copy the region they came from (fix 7) and undo in their own language (fix 9)", () => {
  beforeEach(() => {
    undoStack.clear()
  })
  afterEach(() => {
    act(() => {
      toast.dismiss()
      staticToast.dismiss()
    })
    undoStack.clear()
    document.querySelectorAll(".ud-toast-region").forEach((node) => node.remove())
  })

  it("an undo toast fired from a compact region carries its density; a hold stays the task scenario's", async () => {
    document.documentElement.lang = "en"
    render(
      <>
        <Toaster />
        <section data-density="compact" data-testid="pane">
          <button type="button">Step done</button>
        </section>
        <section data-scenario="report" data-testid="other" />
      </>,
    )
    act(() => {
      toast.undo("Pressing done on UD-2044", () => undefined, { from: screen.getByTestId("pane") })
      toast.undo("Tick", () => undefined, { from: screen.getByTestId("other"), hold: true })
    })
    const pane = (await screen.findByText("Pressing done on UD-2044")).closest('[data-slot="toast"]') as HTMLElement
    expect(pane).toHaveAttribute("data-density", "compact")
    expect(pane).not.toHaveAttribute("data-scenario")
    const tick = (await screen.findByText("Tick")).closest('[data-slot="toast"]') as HTMLElement
    expect(tick).toHaveAttribute("data-scenario", "task")
  })

  it("an undo from a fr-CA region on an en page says Succès : Annulé, with lang=fr, and keeps the region", async () => {
    document.documentElement.lang = "en"
    render(
      <>
        <Toaster />
        <div lang="fr-CA" data-density="compact" data-testid="region" />
      </>,
    )
    act(() => {
      toast.undo("Tâche faite", () => undefined, { from: screen.getByTestId("region") })
    })
    await userEvent.click(await screen.findByRole("button", { name: /^Annuler/ }))
    const done = (await screen.findByText("Annulé")).closest('[data-slot="toast"]') as HTMLElement
    expect(done).toHaveAttribute("lang", "fr")
    expect(done).toHaveAttribute("data-density", "compact")
    expect(within(done).getByText("Succès :")).toHaveClass("sr-only")
    expect(done.textContent).not.toContain("Success")
  })

  it("an English toast's tone word ends in a colon with no space before it", async () => {
    document.documentElement.lang = "en"
    render(<Toaster />)
    act(() => {
      toast.success("Link copied")
    })
    const shown = (await screen.findByText("Link copied")).closest('[data-slot="toast"]') as HTMLElement
    const word = within(shown).getByText("Success:")
    expect(word.textContent).toBe("Success: ")
  })

  it("static: the undone toast speaks the undo's language, and copies the region of from", async () => {
    document.documentElement.lang = "en"
    const region = document.createElement("div")
    region.setAttribute("lang", "fr-CA")
    region.setAttribute("data-density", "compact")
    document.body.appendChild(region)
    const restore = vi.fn()
    staticToast.undo("Tâche faite", restore, { from: region })
    const undoBox = Array.from(document.querySelectorAll<HTMLElement>(".ud-toast")).find((node) => node.textContent?.includes("Tâche faite"))!
    expect(undoBox).toHaveAttribute("data-density", "compact")
    undoBox.querySelector<HTMLButtonElement>("[data-ud-toast-action]")!.click()
    await waitFor(() => expect(restore).toHaveBeenCalledTimes(1))
    const done = await waitFor(() => {
      const found = Array.from(document.querySelectorAll<HTMLElement>(".ud-toast")).find((node) => node.querySelector(".ud-toast-title")?.textContent === "Annulé")
      expect(found).toBeDefined()
      return found!
    })
    expect(done).toHaveAttribute("lang", "fr")
    expect(done).toHaveAttribute("data-density", "compact")
    expect(done.querySelector(".ud-toast-icon")).toHaveAttribute("aria-label", "Succès")
    region.remove()
  })
})
