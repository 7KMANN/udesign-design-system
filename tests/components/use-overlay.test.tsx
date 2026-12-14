import * as React from "react"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import {
  OverlayHostContext,
  findHostElement,
  useEscapeGuard,
  useHostContainer,
  usePortalAnchor,
  useRegionAttributes,
  useTopOverlayHost,
  withBaseClassName,
} from "@/components/ui/use-overlay"

// Wave 2, slice 1 (W2-04, W2-05, W2-06, W2-08): the overlay foundation every Base UI popup uses
// (base-ui-spike.md sections 3 and 4, D-76 proposed). The browsers measure the rest in
// tests/e2e/overlay-nesting-*.spec.ts.

function Probe({ container, onRead }: { container?: Parameters<typeof useHostContainer>[1]; onRead: (read: { host: unknown; region: unknown }) => void }) {
  const [anchor, node] = usePortalAnchor()
  const host = useHostContainer(node, container)
  const region = useRegionAttributes(node)
  onRead({ host, region })
  return anchor
}

const lastRead = () => {
  const reads: { host: unknown; region: unknown }[] = []
  return { reads, onRead: (read: { host: unknown; region: unknown }) => reads.push(read), last: () => reads.at(-1)! }
}

describe("useHostContainer: where a popup portals (W2-04)", () => {
  it("takes the host the context gives first", () => {
    const element = document.createElement("div")
    const probe = lastRead()
    render(
      <div role="dialog">
        <OverlayHostContext.Provider value={{ element, toastSlot: null }}>
          <Probe onRead={probe.onRead} />
        </OverlayHostContext.Provider>
      </div>,
    )
    expect(probe.last().host).toBe(element)
  })

  it("falls back to the nearest dialog in the DOM when there is no context", () => {
    const probe = lastRead()
    render(
      <div role="dialog" data-testid="radix-dialog">
        <div>
          <Probe onRead={probe.onRead} />
        </div>
      </div>,
    )
    expect(probe.last().host).toBe(screen.getByTestId("radix-dialog"))
  })

  it("skips a dialog that Base UI owns (inside its portal) and keeps looking outward", () => {
    const probe = lastRead()
    render(
      <div role="alertdialog" data-testid="outer">
        <div data-base-ui-portal="">
          <div role="dialog">
            <Probe onRead={probe.onRead} />
          </div>
        </div>
      </div>,
    )
    expect(probe.last().host).toBe(screen.getByTestId("outer"))
  })

  it("portals to the body when there is no host at all, and a container prop wins over everything", () => {
    const probe = lastRead()
    const { rerender } = render(<Probe onRead={probe.onRead} />)
    expect(probe.last().host).toBeUndefined()
    const mine = document.createElement("section")
    rerender(
      <div role="dialog">
        <Probe container={mine} onRead={probe.onRead} />
      </div>,
    )
    expect(probe.last().host).toBe(mine)
  })

  it("findHostElement reads null for a node outside any dialog", () => {
    expect(findHostElement(null)).toBeNull()
    expect(findHostElement(document.body)).toBeNull()
  })
})

describe("useRegionAttributes: a portalled overlay keeps its region (W2-04, plan 2.4)", () => {
  it("copies the nearest data-scenario, data-density and data-density-default, and never <html>'s", () => {
    document.documentElement.setAttribute("data-density", "compact")
    try {
      const probe = lastRead()
      render(
        <div data-scenario="task" data-density-default="compact">
          <div data-density="default">
            <Probe onRead={probe.onRead} />
          </div>
        </div>,
      )
      expect(probe.last().region).toEqual({ "data-scenario": "task", "data-density": "default", "data-density-default": "compact" })
      const bare = lastRead()
      render(<Probe onRead={bare.onRead} />)
      expect(bare.last().region).toEqual({})
    } finally {
      document.documentElement.removeAttribute("data-density")
    }
  })
})

describe("useEscapeGuard: the first Escape closes the popup only (W2-04, spike section 4)", () => {
  function Guarded({ open, onWindowEscape }: { open: boolean; onWindowEscape: (prevented: boolean) => void }) {
    const ref = useEscapeGuard()
    React.useEffect(() => {
      const listener = (event: KeyboardEvent) => onWindowEscape(event.defaultPrevented)
      window.addEventListener("keydown", listener)
      return () => window.removeEventListener("keydown", listener)
    }, [onWindowEscape])
    return <div ref={ref} data-testid="popup" {...(open ? { "data-open": "" } : {})} />
  }

  it("prevents Escape while the popup is open, so the host's own listener skips it", () => {
    const seen = vi.fn()
    const { rerender } = render(<Guarded open onWindowEscape={seen} />)
    fireEvent.keyDown(document.body, { key: "Escape" })
    expect(seen).toHaveBeenLastCalledWith(true)
    rerender(<Guarded open={false} onWindowEscape={seen} />)
    fireEvent.keyDown(document.body, { key: "Escape" })
    expect(seen).toHaveBeenLastCalledWith(false)
  })

  it("leaves Escape alone during an IME composition and for other keys", () => {
    const seen = vi.fn()
    render(<Guarded open onWindowEscape={seen} />)
    fireEvent.keyDown(document.body, { key: "Escape", isComposing: true })
    expect(seen).toHaveBeenLastCalledWith(false)
    fireEvent.keyDown(document.body, { key: "Enter" })
    expect(seen).toHaveBeenLastCalledWith(false)
  })
})

describe("Dialog and Sheet host their popups and copy their region (W2-05)", () => {
  function TopHost({ onRead }: { onRead: (host: ReturnType<typeof useTopOverlayHost>) => void }) {
    onRead(useTopOverlayHost())
    return null
  }

  it("a Dialog gives its content as the host and a toast slot, and registers as the top host", () => {
    const seen: ReturnType<typeof useTopOverlayHost>[] = []
    const { unmount } = render(
      <div data-scenario="task" data-density="compact">
        <TopHost onRead={(host) => seen.push(host)} />
        <Dialog open>
          <DialogContent closeLabel="Fermer">
            <DialogTitle>Commande</DialogTitle>
            <DialogDescription>Une commande.</DialogDescription>
          </DialogContent>
        </Dialog>
      </div>,
    )
    const content = document.querySelector<HTMLElement>('[data-slot="dialog-content"]')!
    expect(content.getAttribute("data-scenario")).toBe("task")
    expect(content.getAttribute("data-density")).toBe("compact")
    expect(content.querySelector('[data-slot="overlay-toast-slot"]')).not.toBeNull()
    expect(seen.at(-1)?.element).toBe(content)
    expect(seen.at(-1)?.toastSlot).toBe(content.querySelector('[data-slot="overlay-toast-slot"]'))
    // The open dialog is centred by inset-0, m-auto and h-fit, never a translate (spike 3.5).
    expect(content.className).toMatch(/\binset-0\b/)
    expect(content.className).toMatch(/\bm-auto\b/)
    expect(content.className).toMatch(/\bh-fit\b/)
    expect(content.className).not.toMatch(/translate-/)
    unmount()
  })

  it("a Sheet does the same", () => {
    render(
      <div data-scenario="ops">
        <Sheet open>
          <SheetContent closeLabel="Fermer">
            <SheetTitle>Filtres</SheetTitle>
            <SheetDescription>Les filtres de la file.</SheetDescription>
          </SheetContent>
        </Sheet>
      </div>,
    )
    const content = document.querySelector<HTMLElement>('[data-slot="sheet-content"]')!
    expect(content.getAttribute("data-scenario")).toBe("ops")
    expect(content.querySelector('[data-slot="overlay-toast-slot"]')).not.toBeNull()
  })
})

describe("Popover (W2-08, D-78 proposed)", () => {
  it("opens inside a Dialog's content, not on the body, and copies the region", async () => {
    const user = userEvent.setup()
    render(
      <div data-scenario="task">
        <Dialog open>
          <DialogContent closeLabel="Fermer">
            <DialogTitle>Commande</DialogTitle>
            <DialogDescription>Une commande.</DialogDescription>
            <Popover>
              <PopoverTrigger render={<Button variant="secondary" size="sm" />}>Détails</PopoverTrigger>
              <PopoverContent>
                <PopoverTitle>UD-1042</PopoverTitle>
              </PopoverContent>
            </Popover>
          </DialogContent>
        </Dialog>
      </div>,
    )
    await user.click(screen.getByRole("button", { name: "Détails" }))
    const popup = await screen.findByText("UD-1042")
    const content = document.querySelector('[data-slot="dialog-content"]')!
    expect(content.contains(popup)).toBe(true)
    const positioner = document.querySelector('[data-slot="popover-positioner"]')!
    expect(positioner.getAttribute("data-scenario")).toBe("task")
    expect(document.querySelector('[data-slot="popover-content"]')?.className).toMatch(/var\(--overlay-border,var\(--border\)\)/)
  })

  it("a Button rendered by the trigger keeps its variant and size and takes the trigger's slot (W2-06)", () => {
    render(
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" size="sm" />}>Détails</PopoverTrigger>
        <PopoverContent>Rien</PopoverContent>
      </Popover>,
    )
    const trigger = screen.getByRole("button", { name: "Détails" })
    expect(trigger.getAttribute("data-slot")).toBe("popover-trigger")
    expect(trigger.getAttribute("data-variant")).toBe("secondary")
    expect(trigger.getAttribute("data-size")).toBe("sm")
  })

  it("a Button on its own writes data-variant and data-size beside data-slot (W2-06)", () => {
    render(<Button variant="ghost">Annuler</Button>)
    const button = screen.getByRole("button", { name: "Annuler" })
    expect(button.getAttribute("data-slot")).toBe("button")
    expect(button.getAttribute("data-variant")).toBe("ghost")
    expect(button.getAttribute("data-size")).toBe("default")
  })
})

describe("withBaseClassName", () => {
  it("joins a base to a string or to a function of the state", () => {
    expect(withBaseClassName("a", "b")).toBe("a b")
    const fn = withBaseClassName("a", (state: { open: boolean }) => (state.open ? "b" : "c"))
    expect(typeof fn).toBe("function")
    expect((fn as (state: { open: boolean }) => string)({ open: true })).toBe("a b")
  })
})
