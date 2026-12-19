import * as React from "react"
import axe from "axe-core"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Alert } from "@/components/ui/alert"
import { AppShell, AppShellPane, AppShellPanes, AppShellSidebar, AppShellToolbar } from "@/components/ui/app-shell"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DescriptionDetails, DescriptionList, DescriptionTerm } from "@/components/ui/description-list"
import { Field, FieldLabel } from "@/components/ui/field"
import { IconButton } from "@/components/ui/icon-button"
import { Input } from "@/components/ui/input"
import { Lockup } from "@/components/ui/lockup"
import { NativeSelect } from "@/components/ui/native-select"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Moment } from "@/components/ui/moment"
import { ContactFooter, PageCanvas, PageHeader, PageSection } from "@/components/ui/page-canvas"
import { Pressable } from "@/components/ui/pressable"
import { Skeleton } from "@/components/ui/skeleton"
import { ProgressRing } from "@/components/ui/progress-ring"
import { ResponsiveCollection } from "@/components/ui/responsive-collection"
import { RollingConsistencyChip } from "@/components/ui/rolling-consistency-chip"
import { Slider } from "@/components/ui/slider"
import { StatusBadge } from "@/components/ui/status-badge"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

import { applyTailwind } from "./tailwind"

describe("UDesign registry accessibility contracts", () => {
  it("lets a card title take the heading level its page outline needs, h3 by default", () => {
    render(
      <>
        <Card><CardHeader><CardTitle>Default</CardTitle></CardHeader></Card>
        <Card><CardHeader><CardTitle as="h2">Section</CardTitle></CardHeader></Card>
      </>,
    )

    expect(screen.getByRole("heading", { name: "Default" }).tagName).toBe("H3")
    expect(screen.getByRole("heading", { name: "Section" }).tagName).toBe("H2")
  })

  it("gives icon actions a required accessible name and touch target", () => {
    render(<IconButton icon={<span aria-hidden="true">+</span>} label="Add record" />)

    const button = screen.getByRole("button", { name: "Add record" })
    // A square at --control-height, never under the touch floor (D-69).
    expect(button).toHaveClass("size-[var(--control-height)]", "min-h-[var(--touch-target-min)]", "min-w-[var(--touch-target-min)]")
  })

  it("announces busy status without replacing domain text", () => {
    render(<StatusBadge busy tone="progress">Processing</StatusBadge>)

    expect(screen.getByText("Processing")).toHaveAttribute("aria-busy", "true")
  })

  it("keeps mobile and desktop collection renderings explicit", () => {
    render(<ResponsiveCollection mount="both" desktop={<span>Desktop table</span>} mobile={<span>Mobile cards</span>} />)

    expect(screen.getByText("Mobile cards").parentElement).toHaveClass("md:hidden")
    expect(screen.getByText("Desktop table").parentElement).toHaveClass("hidden", "md:block")
  })

  it("labels scrollable tables as keyboard regions", () => {
    render(
      <Table scrollLabel="Invoice results">
        <TableBody><TableRow><TableCell>Invoice 42</TableCell></TableRow></TableBody>
      </Table>,
    )

    expect(screen.getByRole("region", { name: "Invoice results" })).toHaveAttribute("tabindex", "0")
  })

  // D-21: tailwind-merge only drops a base padding class that conflicts with the
  // override, and sm:p-6 does not conflict with p-0. So a consumer's p-0 used to
  // give 0 on phones and 24px on desktop, silently. No breakpoint-prefixed
  // padding in the base class is what lets one p-0 win completely. cn merges as a
  // product's does (tailwind-merge), so the caller's p-0 is the only padding left.
  it.each([
    ["dialog", () => (
      <Dialog open>
        <DialogContent className="p-0"><DialogTitle>Edge</DialogTitle><DialogDescription>Flush.</DialogDescription></DialogContent>
      </Dialog>
    )],
    ["sheet", () => (
      <Sheet open>
        <SheetContent className="p-0"><SheetTitle>Edge</SheetTitle><SheetDescription>Flush.</SheetDescription></SheetContent>
      </Sheet>
    )],
  ])("lets a single p-0 remove all %s padding", (_, ui) => {
    render(ui())
    const padding = screen.getByRole("dialog").className.split(/\s+/).filter((c) => /^(?:[\w-]+:)*p-/.test(c))
    expect(padding.filter((c) => c.includes(":"))).toEqual([])
    expect(padding).toEqual(["p-0"])
    // D-22's hook: the operations profile sets --surface-padding from outside,
    // so the element may only declare the fallback, never the variable itself.
    expect(screen.getByRole("dialog").className).not.toContain("[--surface-padding:")
  })

  it("opens a labeled dialog with a mobile-safe content contract", async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger>Open details</DialogTrigger>
        <DialogContent closeLabel="Close record details">
          <DialogTitle>Record details</DialogTitle>
          <DialogDescription>Review this record.</DialogDescription>
        </DialogContent>
      </Dialog>,
    )

    await user.click(screen.getByRole("button", { name: "Open details" }))
    const dialog = screen.getByRole("dialog", { name: "Record details" })
    expect(dialog).toHaveClass("w-[var(--dialog-inline-size-mobile)]")
    expect(dialog).toHaveClass("max-h-[var(--dialog-block-size-max)]")
    expect(screen.getByRole("button", { name: "Close record details" })).toBeVisible()

    await user.keyboard("{Escape}")
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Open details" })).toHaveFocus()
  })

  // closeDisabled and hideClose touch the button only. Escape and a press outside stay
  // wired to onOpenChange, where the caller decides whether a running action may close.
  describe.each([
    ["dialog", Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription],
    ["sheet", Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription],
  ] as const)("%s close button", (_, Root, Content, Header, Title, Description) => {
    it("can be disabled while an action runs, and Escape still reaches onOpenChange", async () => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      render(
        <Root open onOpenChange={onOpenChange}>
          <Content closeDisabled closeLabel="Fermer"><Title>Envoi</Title><Description>La commande part.</Description></Content>
        </Root>,
      )
      const close = screen.getByRole("button", { name: "Fermer" })
      expect(close).toBeDisabled()
      expect(close).toHaveClass("disabled:bg-[var(--interactive-disabled)]", "disabled:text-[var(--interactive-disabled-foreground)]")
      await user.click(close)
      expect(onOpenChange).not.toHaveBeenCalled()
      await user.keyboard("{Escape}")
      // Base UI gives the reason second (v5.0.0, Δ-225).
      expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: "escape-key" }))
    })

    it("can be hidden, and Escape still reaches onOpenChange", async () => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      render(
        <Root open onOpenChange={onOpenChange}>
          <Content hideClose closeLabel="Fermer"><Title>Envoi</Title><Description>La commande part.</Description></Content>
        </Root>,
      )
      expect(screen.queryByRole("button", { name: "Fermer" })).toBeNull()
      await user.keyboard("{Escape}")
      // Base UI gives the reason second (v5.0.0, Δ-225).
      expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: "escape-key" }))
    })

    // The room is the title row's alone, so a block in the description reaches the
    // footer's edge (measured in Chromium by tests/e2e/showcase.spec.ts).
    it("takes its room from the title row only, and none once hidden", () => {
      // D-41, recomputed for 32px controls (D-69, W1-22): the room follows --control-height.
      const room = [
        "pr-[calc(var(--control-height)_+_0.75rem_-_var(--surface-padding,var(--surface-padding-default)))]",
        "min-h-[calc(var(--control-height)_/_2_+_0.75rem_-_var(--surface-padding,var(--surface-padding-default)))]",
      ]
      const { rerender } = render(
        <Root open>
          <Content closeLabel="Fermer"><Header><Title>Envoi</Title><Description>La commande part.</Description></Header></Content>
        </Root>,
      )
      expect(screen.getByRole("heading", { name: "Envoi" })).toHaveClass(...room)
      expect(screen.getByRole("heading", { name: "Envoi" }).parentElement).not.toHaveClass(room[0])
      expect(screen.getByText("La commande part.")).not.toHaveClass(room[0])
      rerender(
        <Root open>
          <Content hideClose closeLabel="Fermer"><Header><Title>Envoi</Title><Description>La commande part.</Description></Header></Content>
        </Root>,
      )
      for (const cls of room) expect(screen.getByRole("heading", { name: "Envoi" })).not.toHaveClass(cls)
    })

    it("is enabled and present by default", () => {
      render(
        <Root open>
          <Content closeLabel="Fermer"><Title>Envoi</Title><Description>La commande part.</Description></Content>
        </Root>,
      )
      expect(screen.getByRole("button", { name: "Fermer" })).toBeEnabled()
    })
  })

  it("supports checkbox, switch, and tab keyboard state changes", async () => {
    const user = userEvent.setup()
    render(
      <div>
        <Checkbox aria-label="Include archived" />
        <Switch aria-label="Live updates" />
        <Tabs defaultValue="one">
          <TabsList>
            <TabsTrigger value="one">One</TabsTrigger>
            <TabsTrigger value="two">Two</TabsTrigger>
          </TabsList>
          <TabsContent value="one">First panel</TabsContent>
          <TabsContent value="two">Second panel</TabsContent>
        </Tabs>
      </div>,
    )

    const checkbox = screen.getByRole("checkbox", { name: "Include archived" })
    const toggle = screen.getByRole("switch", { name: "Live updates" })
    await user.click(checkbox)
    await user.click(toggle)
    // v5 (W5-06, W5-07): Base UI's state attributes.
    expect(checkbox).toHaveAttribute("data-checked")
    expect(toggle).toHaveAttribute("data-checked")

    const firstTab = screen.getByRole("tab", { name: "One" })
    const secondTab = screen.getByRole("tab", { name: "Two" })
    firstTab.focus()
    await user.keyboard("{ArrowRight}")
    expect(secondTab).toHaveFocus()
    expect(secondTab).toHaveAttribute("data-active")
  })

  it("gives the slider thumb a keyboard-operable 44px touch target", async () => {
    const user = userEvent.setup()
    render(<Slider aria-label="Volume" defaultValue={[20]} />)

    // v5 (W5-07): the range input inside Base UI's thumb takes the focus and the keys; the thumb
    // around it is the 44px target. jsdom has no layout, so the thumb stays hidden until measured.
    const input = screen.getByLabelText("Volume", { selector: 'input[type="range"]' })
    const thumb = input.closest('[data-slot="slider-thumb"]')
    expect(thumb).toHaveClass("size-[var(--touch-target-min)]")

    input.focus()
    await user.keyboard("{ArrowRight}")
    expect(input).toHaveAttribute("aria-valuenow", "21")
  })

  // W0-07: an open overlay can be drawn inside a given element, such as a preview's frame, in
  // place of <body>. The dialog's and the sheet's overlay go with their content.
  it.each([
    ["dialog", Dialog, DialogContent, DialogTitle, DialogDescription, "dialog-overlay"],
    ["sheet", Sheet, SheetContent, SheetTitle, SheetDescription, "sheet-overlay"],
  ] as const)("renders an open %s and its overlay inside the container it is given", (name, Root, Content, Title, Description, overlay) => {
    const host = document.createElement("div")
    document.body.appendChild(host)
    render(
      <Root open>
        <Content container={host} closeLabel="Fermer"><Title>Envoi</Title><Description>La commande part.</Description></Content>
      </Root>,
    )
    const dialog = screen.getByRole("dialog", { name: "Envoi" })
    expect(host).toContainElement(dialog)
    expect(dialog).toHaveAttribute("data-slot", `${name}-content`)
    expect(host.querySelector(`[data-slot="${overlay}"]`)).not.toBeNull()
    host.remove()
  })

  it("renders an open tooltip and an open select list inside the container they are given", () => {
    const host = document.createElement("div")
    document.body.appendChild(host)
    render(
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger>Explain status</TooltipTrigger>
          <TooltipContent container={host}>Current semantic state</TooltipContent>
        </Tooltip>
        <Select open defaultValue="a">
          <SelectTrigger aria-label="Méthode"><SelectValue /></SelectTrigger>
          <SelectContent container={host}><SelectItem value="a">Brodé</SelectItem></SelectContent>
        </Select>
      </TooltipProvider>,
    )
    expect(host.querySelector('[data-slot="tooltip-content"]')).toHaveTextContent("Current semantic state")
    expect(host).toContainElement(screen.getByRole("listbox"))
    expect(host.querySelector('[data-slot="select-content"]')).not.toBeNull()
    host.remove()
  })

  // W0-01: the parts that wrap a Radix part pass their slot through to the element it renders.
  it("names every part with data-slot, the wrapped Radix parts included", () => {
    render(
      <>
        <Dialog>
          <DialogTrigger>Open details</DialogTrigger>
        </Dialog>
        <Tabs defaultValue="one" aria-label="Vues">
          <TabsList>
            <TabsTrigger value="one">One</TabsTrigger>
          </TabsList>
          <TabsContent value="one">First panel</TabsContent>
        </Tabs>
        <Select defaultValue="a">
          <SelectTrigger aria-label="Méthode"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="a">Brodé</SelectItem></SelectContent>
        </Select>
        <Checkbox aria-label="Ship together" defaultChecked />
        <Switch aria-label="Live updates" />
        <Slider aria-label="Volume" defaultValue={[20]} />
        <Textarea aria-label="Notes" />
        <Pressable>Order UD-1042</Pressable>
        <Skeleton className="h-4 w-16" />
        <ProgressRing completed={3} total={5} label="3 of 5 closed" />
      </>,
    )
    expect(screen.getByRole("button", { name: "Open details" })).toHaveAttribute("data-slot", "dialog-trigger")
    expect(screen.getByRole("tablist").parentElement).toHaveAttribute("data-slot", "tabs")
    expect(screen.getByRole("tablist")).toHaveAttribute("data-slot", "tabs-list")
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("data-slot", "tabs-trigger")
    expect(screen.getByRole("tabpanel")).toHaveAttribute("data-slot", "tabs-content")
    const trigger = screen.getByRole("combobox", { name: "Méthode" })
    expect(trigger).toHaveAttribute("data-slot", "select-trigger")
    expect(trigger.querySelector('[data-slot="select-value"]')).toHaveTextContent("Brodé")
    const checkbox = screen.getByRole("checkbox", { name: "Ship together" })
    expect(checkbox).toHaveAttribute("data-slot", "checkbox")
    expect(checkbox.querySelector('[data-slot="checkbox-box"] [data-slot="checkbox-indicator"]')).not.toBeNull()
    expect(screen.getByRole("switch", { name: "Live updates" })).toHaveAttribute("data-slot", "switch")
    expect(screen.getByRole("switch", { name: "Live updates" }).querySelector('[data-slot="switch-thumb"]')).not.toBeNull()
    const slider = screen.getByLabelText("Volume", { selector: 'input[type="range"]' }).closest('[data-slot="slider-thumb"]')
    expect(slider).not.toBeNull()
    expect(slider!.closest('[data-slot="slider"]')?.querySelector('[data-slot="slider-control"] > [data-slot="slider-track"] > [data-slot="slider-range"]')).not.toBeNull()
    expect(screen.getByRole("textbox", { name: "Notes" })).toHaveAttribute("data-slot", "textarea")
    expect(screen.getByRole("button", { name: "Order UD-1042" })).toHaveAttribute("data-slot", "pressable")
    expect(document.querySelector('[data-slot="skeleton"]')).not.toBeNull()
    expect(screen.getByRole("img", { name: "3 of 5 closed" })).toHaveAttribute("data-slot", "progress-ring")
  })

  // Written before {...props}, so a caller's own data-slot wins.
  it("lets a caller set its own data-slot", () => {
    render(<Pressable data-slot="order-row">Order UD-1042</Pressable>)
    expect(screen.getByRole("button", { name: "Order UD-1042" })).toHaveAttribute("data-slot", "order-row")
  })

  it("shows tooltip content from keyboard focus", async () => {
    const user = userEvent.setup()
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger>Explain status</TooltipTrigger>
          <TooltipContent>Current semantic state</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )

    await user.tab()
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Current semantic state")
  })

  it("renders representative controls without axe violations", async () => {
    const { container } = render(
      <main>
        <h1>Registry preview</h1>
        <label>Accept terms <Checkbox /></label>
        <Switch aria-label="Live updates" />
        <IconButton icon={<span aria-hidden="true">+</span>} label="Add record" />
        <StatusBadge tone="success">Complete</StatusBadge>
        <Tabs defaultValue="one"><TabsList><TabsTrigger value="one">One</TabsTrigger></TabsList><TabsContent value="one">Panel</TabsContent></Tabs>
      </main>,
    )

    const results = await axe.run(container)
    expect(results.violations).toEqual([])
  })

  it("renders a truthful numeric readout on the progress ring, not just an arc", () => {
    render(<ProgressRing completed={3} total={5} label="3 of 5 closed" />)

    const ring = screen.getByRole("img", { name: "3 of 5 closed" })
    expect(ring).toHaveTextContent("3/5")
  })

  it("gives the progress ring a safe, non-NaN empty state at total 0", () => {
    render(<ProgressRing completed={0} total={0} label="0 of 0 closed" />)

    const ring = screen.getByRole("img", { name: "0 of 0 closed" })
    expect(ring.innerHTML).not.toContain("NaN")
  })

  it("renders the rolling consistency chip as a plain count, tone stable regardless of value", () => {
    const { rerender } = render(<RollingConsistencyChip count={0} window={7} />)
    const lowCountElement = screen.getByText("0 of the last 7")
    expect(lowCountElement).toBeVisible()
    // Captured as a plain string, not a live DOM reference - rerender()
    // mutates this same node in place, so comparing the node after rerender
    // would trivially equal itself and prove nothing.
    const lowCountClassName = lowCountElement.className

    rerender(<RollingConsistencyChip count={7} window={7} />)
    const highCountElement = screen.getByText("7 of the last 7")
    // Same tone regardless of count - a low count must not read as a
    // warning and a high count must not read as success; it is a fact, not
    // a judgment (ADR-0004 rolling consistency, never a streak).
    expect(highCountElement.className).toContain("--tone-neutral-surface")
    expect(lowCountClassName).toBe(highCountElement.className)
  })

  it("keeps the moment wrapper inline, transform-only, with no icon/text content of its own", () => {
    render(
      <Moment intensity={2} active>
        <span data-testid="moment-child">Loop closed</span>
      </Moment>,
    )

    const child = screen.getByTestId("moment-child")
    const wrapper = child.parentElement as HTMLElement
    expect(wrapper).toHaveAttribute("data-slot", "moment")
    expect(wrapper).toHaveClass("inline-block")
    // No portal: the wrapper is a plain ancestor of the child in the same tree.
    expect(wrapper.contains(child)).toBe(true)
    // Renders exactly the caller's content - no injected icon/text of its own.
    expect(wrapper).toHaveTextContent("Loop closed")
    expect(wrapper.style.transform).toBe("scale(var(--moment-intensity-2-scale, 1))")
  })

  it("does not apply the moment scale before active is true", () => {
    render(
      <Moment intensity={1} active={false}>
        <span>Stage advanced</span>
      </Moment>,
    )

    const wrapper = screen.getByText("Stage advanced").parentElement as HTMLElement
    expect(wrapper.style.transform).toBe("scale(1)")
  })

  it("marks a pending action as busy without greying it out", () => {
    render(<Button pending>Save</Button>)

    const button = screen.getByRole("button")
    expect(button).toHaveAttribute("aria-busy", "true")
    // D-73: pending keeps focus, so it is aria-disabled, not disabled.
    expect(button).not.toBeDisabled()
    expect(button).toHaveAttribute("aria-disabled", "true")
    // A pending control keeps its own colours: disabled styling reads as
    // "broken", which is the opposite of what it is doing.
    expect(button.className).not.toContain("disabled:bg-[var(--interactive-disabled)]")
  })

  it("keeps a pending button's label in the layout so its width does not jump", () => {
    render(<Button pending>Save changes</Button>)

    // Transparent, still measured: this is what keeps the width.
    const label = screen.getByText("Save changes")
    expect(label).toHaveClass("opacity-0")
    expect(screen.getByRole("button")).toContainElement(label)
  })

  it("keeps a pending button's accessible name while it waits", async () => {
    const { container } = render(
      <>
        <Button pending>Save changes</Button>
        <Button pending size="icon" aria-label="Refresh"><span aria-hidden="true">R</span></Button>
      </>,
    )
    // With the real utilities applied, a label hidden with visibility drops out of the name.
    const removeStyles = await applyTailwind(container)
    try {
      const button = screen.getByRole("button", { name: "Save changes" })
      expect(button).toHaveAccessibleName("Save changes")
      expect(button).toHaveAttribute("aria-busy", "true")
      expect(screen.getByRole("button", { name: "Refresh" })).toHaveAttribute("aria-busy", "true")
    } finally {
      removeStyles()
    }
  })

  // D-47: one line by default, so a status in a table column stays whole; asked, a long label
  // wraps inside its container instead of running past a narrow card's edge (ban 29).
  it("holds a badge on one line unless asked to wrap inside its container", async () => {
    const { container } = render(
      <>
        <Badge tone="info">En production</Badge>
        <Badge tone="info" wrap>Brodé au nom de chaque joueur</Badge>
      </>,
    )
    const removeStyles = await applyTailwind(container)
    try {
      const line = getComputedStyle(screen.getByText("En production"))
      expect(line.whiteSpace).toBe("nowrap")
      const wrapped = getComputedStyle(screen.getByText("Brodé au nom de chaque joueur"))
      expect(wrapped.whiteSpace).toBe("normal")
      expect(wrapped.maxWidth).toBe("100%")
      expect(wrapped.overflowWrap).toBe("anywhere")
    } finally {
      removeStyles()
    }
  })

  // D-72 (W1-24): the tag by default, no dot and no border; the icon variant draws the tone's fixed
  // icon, hidden from assistive technology, before the word; outline is gone and renders the tag.
  it("draws the tag by default and the tone's fixed icon in the icon variant", () => {
    render(
      <>
        <Badge tone="success">Payé</Badge>
        <Badge tone="warning" variant="icon">Bientôt dû</Badge>
        {/* @ts-expect-error outline was removed in v4.0.0 */}
        <Badge tone="danger" variant="outline">En retard</Badge>
      </>,
    )
    const tag = screen.getByText("Payé")
    expect(tag).toHaveAttribute("data-variant", "subtle")
    expect(tag).toHaveClass("bg-[var(--tone-success-surface)]", "text-[var(--tone-success-foreground)]", "rounded-[var(--badge-radius,4px)]")
    expect(tag.className).not.toMatch(/(?:^|\s)border(?:-|\s|$)/)
    expect(tag.querySelector("svg")).toBeNull()
    const icon = screen.getByText("Bientôt dû")
    expect(icon).toHaveAttribute("data-variant", "icon")
    expect(icon).toHaveClass("text-[var(--foreground)]")
    expect(icon.className).not.toMatch(/bg-\[/)
    const svg = icon.querySelector('[data-slot="badge-icon"]')
    expect(svg).toHaveAttribute("aria-hidden", "true")
    expect(svg).toHaveClass("lucide-triangle-alert", "text-[var(--tone-warning-foreground)]")
    expect(screen.getByText("En retard")).toHaveAttribute("data-variant", "subtle")
  })

  it("puts a spinner before the word in the tag and in the icon's place when busy", () => {
    render(
      <>
        <StatusBadge busy tone="progress">En production</StatusBadge>
        <StatusBadge busy tone="progress" variant="icon">Brodage</StatusBadge>
      </>,
    )
    const tag = screen.getByText("En production")
    expect(tag).toHaveAttribute("aria-busy", "true")
    expect(tag.firstElementChild).toHaveAttribute("data-slot", "spinner")
    const icon = screen.getByText("Brodage")
    expect(icon.querySelector('[data-slot="badge-icon"]')).toBeNull()
    expect(icon.firstElementChild).toHaveAttribute("data-slot", "spinner")
  })

  // D-48: an alert shown with the page is part of the page. Only one whose appearance is the
  // news is a live region, so a banner never needs role="presentation" to stay quiet.
  it("makes an alert a live region only when asked, and lets an explicit role win", () => {
    render(
      <>
        <Alert tone="neutral">La boutique est fermée.</Alert>
        <Alert tone="success" live>Commande envoyée.</Alert>
        <Alert tone="danger" live="assertive">Le lien est perdu.</Alert>
        <Alert tone="info" live="polite" role="note">Note de produit.</Alert>
      </>,
    )
    expect(screen.getByText("La boutique est fermée.")).not.toHaveAttribute("role")
    expect(screen.getByText("La boutique est fermée.")).toHaveAttribute("data-slot", "alert")
    expect(screen.getAllByRole("status")).toHaveLength(1)
    expect(screen.getByRole("status")).toHaveTextContent("Commande envoyée.")
    expect(screen.getByRole("alert")).toHaveTextContent("Le lien est perdu.")
    expect(screen.getByRole("note")).toHaveTextContent("Note de produit.")
  })

  // D-57: one source for specifications, as UDesign Pages and Boutique each wrote them.
  it("lists labels beside their values, a pair optionally grouped in a div", async () => {
    const { container } = render(
      <main>
        <DescriptionList>
          <DescriptionTerm>Tissu</DescriptionTerm>
          <DescriptionDetails>Coton épais, 6,5 oz</DescriptionDetails>
          <div>
            <DescriptionTerm>Coupe</DescriptionTerm>
            <DescriptionDetails>Ample</DescriptionDetails>
          </div>
        </DescriptionList>
      </main>,
    )
    const list = container.querySelector("dl") as HTMLElement
    expect(list).toHaveClass("grid", "max-w-[72ch]", "grid-cols-[max-content_minmax(0,1fr)]", "gap-x-4", "gap-y-3", "[&>div]:contents")
    expect(screen.getByText("Tissu").tagName).toBe("DT")
    expect(screen.getByText("Tissu")).toHaveClass("font-semibold")
    expect(screen.getByText("Ample").tagName).toBe("DD")
    expect(screen.getByText("Ample")).toHaveClass("text-[var(--muted-foreground)]", "[overflow-wrap:anywhere]")
    // Laid out in Chromium by tests/e2e/components.spec.ts: jsdom cannot.
    expect((await axe.run(container)).violations).toEqual([])
  })

  // D-58: a placeholder where only phrasing content may go, such as a price inside a Pressable.
  it("draws a skeleton on a span inside a button, keeping the button's content phrasing", () => {
    const ref = React.createRef<HTMLDivElement>()
    render(
      <Pressable>
        <span>Heavy Tee</span>
        <Skeleton ref={ref} render={<span data-testid="price" className="inline-block h-4 w-16" />} />
      </Pressable>,
    )
    const button = screen.getByRole("button", { name: "Heavy Tee" })
    expect(button.querySelector("div")).toBeNull()
    const price = screen.getByTestId("price")
    expect(price.tagName).toBe("SPAN")
    expect(ref.current).toBe(price)
    expect(price).toHaveAttribute("aria-hidden", "true")
    expect(price).toHaveClass("inline-block", "h-4", "w-16", "bg-[var(--muted)]", "motion-safe:animate-[pulse_var(--motion-duration-ambient)_var(--motion-easing-standard)_infinite]")
    render(<Skeleton data-testid="block" className="h-6 w-24" />)
    expect(screen.getByTestId("block").tagName).toBe("DIV")
  })

  it("does not fire a click on a pending action", async () => {
    const onClick = vi.fn()
    render(<Button pending onClick={onClick}>Send</Button>)

    await userEvent.click(screen.getByRole("button"))
    expect(onClick).not.toHaveBeenCalled()
  })

  // D-73: a pending button keeps focus and ignores Enter, Space and its form's submit; when the
  // work ends it takes clicks again, with focus never having left it.
  it("keeps focus while pending and ignores Enter, Space and the form submit", async () => {
    const onClick = vi.fn()
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    const user = userEvent.setup()
    const { rerender } = render(
      <form onSubmit={onSubmit}>
        <Button type="submit" onClick={onClick}>Send</Button>
      </form>,
    )
    const button = screen.getByRole("button", { name: "Send" })
    button.focus()
    rerender(
      <form onSubmit={onSubmit}>
        <Button type="submit" pending onClick={onClick}>Send</Button>
      </form>,
    )
    expect(button).toHaveFocus()
    await user.keyboard("{Enter}")
    await user.keyboard(" ")
    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
    expect(button).toHaveFocus()
    rerender(
      <form onSubmit={onSubmit}>
        <Button type="submit" onClick={onClick}>Send</Button>
      </form>,
    )
    expect(button).not.toHaveAttribute("aria-disabled")
    await user.keyboard("{Enter}")
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it("keeps a disabled pending button disabled", () => {
    render(<Button pending disabled>Send</Button>)
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled()
  })
})

// D-20: the first structural components. Operations sits in AppShell, presentation in PageCanvas.
describe("UDesign page shells", () => {
  const operationsScreen = () => (
    <AppShell>
      <AppShellSidebar><nav aria-label="Main"><a href="#queue">Production</a></nav></AppShellSidebar>
      <AppShellToolbar><h1>Production queue</h1></AppShellToolbar>
      <AppShellPanes>
        <AppShellPane aria-label="Orders"><button type="button">UD-1042</button></AppShellPane>
        <AppShellPane aria-label="Order detail"><p>108 pieces</p></AppShellPane>
      </AppShellPanes>
    </AppShell>
  )

  it("holds the viewport on desktop and scrolls the panes, not the page", () => {
    const { container } = render(operationsScreen())
    expect(container.firstElementChild).toHaveClass("md:h-svh", "md:overflow-hidden")
    for (const pane of screen.getAllByRole("region")) expect(pane).toHaveClass("md:overflow-y-auto", "md:min-h-0")
    expect(screen.getByRole("main")).toContainElement(screen.getByRole("region", { name: "Order detail" }))
  })

  // Below md the rows were implicit and auto, so a page shorter than the screen
  // stretched the toolbar. The rows are explicit at every width now.
  it("keeps the toolbar's own height and gives the panes the rest, at every width", () => {
    const { container } = render(operationsScreen())
    const shell = container.firstElementChild as HTMLElement
    expect(shell).toHaveClass("grid-rows-[auto_minmax(0,1fr)]")
    expect([...shell.classList].filter((c) => c.includes("grid-rows-"))).toEqual(["grid-rows-[auto_minmax(0,1fr)]"])
  })

  // ECH-527: the shell reads its geometry from the token hooks, today's values as fallbacks,
  // and its parts carry data-slot so an overlay stylesheet can reach them.
  it("names its parts with data-slot and reads its geometry from the token hooks", () => {
    const { container } = render(operationsScreen())
    const shell = container.firstElementChild as HTMLElement
    expect(shell).toHaveAttribute("data-slot", "app-shell")
    expect(shell).toHaveClass("md:grid-cols-[var(--sidebar-width,14rem)_minmax(0,1fr)]")
    expect(shell.querySelector("aside")).toHaveAttribute("data-slot", "app-shell-sidebar")
    expect(shell.querySelector("header")).toHaveAttribute("data-slot", "app-shell-toolbar")
    expect(shell.querySelector("header")).toHaveClass("min-h-[var(--toolbar-height,var(--control-height))]", "px-[var(--toolbar-padding-x,1rem)]")
    expect(screen.getByRole("main")).toHaveAttribute("data-slot", "app-shell-panes")
    for (const pane of screen.getAllByRole("region")) expect(pane).toHaveAttribute("data-slot", "app-shell-pane")
  })

  it("lets the page scroll again on phones, where a fixed viewport traps content", () => {
    const { container } = render(operationsScreen())
    expect(container.firstElementChild).toHaveClass("min-h-svh")
    expect(container.firstElementChild).not.toHaveClass("h-svh")
    expect(container.firstElementChild).not.toHaveClass("overflow-hidden")
  })

  it("renders the operations shell without axe violations", async () => {
    const { container } = render(operationsScreen())
    expect((await axe.run(container)).violations).toEqual([])
  })

  it("centers presentation content in a column while a section bleeds to the edge", async () => {
    const { container } = render(
      <PageCanvas>
        <PageSection variant="band" aria-label="Chosen garments"><h2>Chosen garments</h2></PageSection>
      </PageCanvas>,
    )
    const section = screen.getByRole("region", { name: "Chosen garments" })
    expect(section.firstElementChild).toHaveClass("mx-auto", "max-w-6xl")
    expect(section).toHaveClass("bg-[var(--card)]")
    expect((await axe.run(container)).violations).toEqual([])
  })

  // D-56: a short head and the section after it meet at --space-8 each, 64px at every width.
  it("lets a section meet its neighbour at --space-8 on one edge, or both", () => {
    const padding = (compact?: "top" | "bottom" | "both") => {
      const { container, unmount } = render(<PageSection compact={compact}>Section</PageSection>)
      const classes = [...(container.firstElementChild as HTMLElement).classList].filter((c) => /^p[tby]-/.test(c))
      unmount()
      return classes
    }
    const full = "clamp(var(--space-8),8vw,calc(var(--space-8)*2))"
    expect(padding()).toEqual([`py-[${full}]`])
    expect(padding("bottom")).toEqual([`pt-[${full}]`, "pb-[var(--space-8)]"])
    expect(padding("top")).toEqual(["pt-[var(--space-8)]", `pb-[${full}]`])
    expect(padding("both")).toEqual(["py-[var(--space-8)]"])
  })

  // D-62: the lockup is the official logo, one SVG that sizes by height.
  it("draws the logo as an image named UDesign, with the name in the text colour", async () => {
    const { container } = render(<Lockup />)
    const logo = screen.getByRole("img", { name: "UDesign" })
    expect(logo).toHaveClass("h-8", "w-auto", "shrink-0")
    expect(logo).toHaveAttribute("viewBox", "0 0 850.39 218.49")
    expect(logo.querySelectorAll("rect")).toHaveLength(4)
    expect(logo.querySelector("rect")).toHaveAttribute("fill", "#c79f6b")
    const name = logo.querySelector("g[fill='currentColor']")!
    expect(name.querySelectorAll("path")).toHaveLength(7)
    expect((await axe.run(container)).violations).toEqual([])
  })

  it("hides the logo when the page already says UDesign, takes its height from className, and draws the tile alone as a mark", async () => {
    const { container, rerender } = render(<Lockup title="" />)
    expect(screen.queryByRole("img")).toBeNull()
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
    rerender(<Lockup variant="mark" className="h-6" />)
    const mark = screen.getByRole("img", { name: "UDesign" })
    // The height is the caller's: className reaches the svg, and cn (tailwind-merge in a consumer) keeps the later h-*.
    expect(mark).toHaveClass("h-6")
    expect(mark).toHaveAttribute("viewBox", "0 0 218.49 218.49")
    expect(mark.querySelectorAll("path")).toHaveLength(0)
    expect(mark.querySelectorAll("rect")).toHaveLength(4)
    expect((await axe.run(container)).violations).toEqual([])
  })

  // D-52: the lockup at left, at most one action at right, one row a touch target high on the
  // sections' column, whoever is on the page (measured in Chromium by the layout audit).
  it("opens a presentation page with the lockup at left and at most one action at right, in one row", async () => {
    const page = (action?: React.ReactNode) => (
      <PageCanvas>
        <PageHeader action={action}><Lockup /></PageHeader>
      </PageCanvas>
    )
    const { container, rerender } = render(page(<button type="button">Ce n’est pas vous ?</button>))
    const row = screen.getByRole("banner").firstElementChild as HTMLElement
    expect(row).toHaveClass("min-h-[var(--touch-target-min)]", "mx-auto", "max-w-6xl", "items-center", "justify-between")
    expect(row.children).toHaveLength(2)
    expect(screen.getByRole("button", { name: "Ce n’est pas vous ?" }).parentElement).toHaveClass("shrink-0", "whitespace-nowrap")
    expect((await axe.run(container)).violations).toEqual([])
    rerender(page())
    expect(screen.getByRole("banner").firstElementChild?.children).toHaveLength(1)
  })

  // D-53: the page supplies the contact; the footer holds none of its own.
  it("ends a presentation page with the public contact the page supplies, as links a thumb can reach", async () => {
    const { container, rerender } = render(
      <ContactFooter
        address="Entreprise exemple, 1 rue Exemple, Ville QC"
        phone={{ label: "819 555-0100", href: "tel:+18195550100" }}
        email={{ label: "contact@example.com", href: "mailto:contact@example.com" }}
      />,
    )
    expect(screen.getByRole("contentinfo")).toHaveTextContent("Entreprise exemple, 1 rue Exemple, Ville QC")
    const phone = screen.getByRole("link", { name: "819 555-0100" })
    expect(phone).toHaveAttribute("href", "tel:+18195550100")
    expect(screen.getByRole("link", { name: "contact@example.com" })).toHaveAttribute("href", "mailto:contact@example.com")
    expect(phone).toHaveClass("min-h-[var(--touch-target-min)]", "active:bg-[var(--interactive-pressed)]", "focus-visible:outline-[color:var(--interactive-focus)]")
    expect((await axe.run(container)).violations).toEqual([])
    rerender(<ContactFooter address="Entreprise exemple" />)
    expect(screen.queryAllByRole("link")).toEqual([])
    expect(screen.getByRole("contentinfo").textContent).toBe("Entreprise exemple")
  })

  // D-60: one rule above the footer. A band marks itself, and the footer drops its own rule after a
  // band that ends the page (Chromium measures it in tests/e2e/layout-audit.spec.ts).
  it("marks a band, and leaves the footer's rule to a band that ends the page", () => {
    const { container } = render(
      <>
        <PageSection>Champ</PageSection>
        <PageSection variant="band">Bande</PageSection>
        <ContactFooter address="Entreprise exemple" />
      </>,
    )
    const [canvas, band] = [...container.querySelectorAll("section")]
    expect(canvas).not.toHaveAttribute("data-band")
    expect(band).toHaveAttribute("data-band", "")
    expect(screen.getByRole("contentinfo")).toHaveClass(
      "border-t",
      "[[data-band]+&]:border-t-0",
      "[main:has(>[data-band]:last-child)+&]:border-t-0",
      "[main:has(>:last-child>[data-band]:last-child)+&]:border-t-0",
    )
  })

  // ECH-527: data-slot names each part, so an overlay stylesheet can reach it, and every
  // hairline is the border role rather than the colour a consumer's preflight sets.
  it("names its parts with data-slot and draws its hairlines in the border role", () => {
    const { container } = render(
      <Table>
        <TableHeader><TableRow><TableHead>Order</TableHead></TableRow></TableHeader>
        <TableBody><TableRow><TableCell>UD-1042</TableCell></TableRow></TableBody>
      </Table>,
    )
    const table = container.querySelector("table") as HTMLElement
    expect(table).toHaveAttribute("data-slot", "table")
    expect(table.querySelector("thead")).toHaveAttribute("data-slot", "table-header")
    // W1-18 (D-70): the header's line is --header-divider, drawn inside its cells; each body row's
    // line is --row-divider, on its cells, and the table's last row draws none.
    expect(table.querySelector("thead")).toHaveClass("[&>tr>th]:shadow-[inset_0_calc(var(--border-width,1px)*-1)_0_var(--header-divider)]")
    expect(table.querySelector("tbody")).toHaveAttribute("data-slot", "table-body")
    expect(table.parentElement).toHaveAttribute("data-slot", "table-container")
    for (const row of table.querySelectorAll("tr")) expect(row).toHaveAttribute("data-slot", "table-row")
    for (const row of table.querySelectorAll("tr")) {
      expect(row).toHaveClass("[tbody>&>*]:border-b-[length:var(--row-divider-width,1px)]", "[tbody>&>*]:border-b-[var(--row-divider)]", "[tbody:last-of-type>&:last-child>*]:border-b-0")
      expect(row.className).not.toMatch(/(^| )border-b-\[length:var\(--border-width/)
    }
    expect(screen.getByText("Order")).toHaveAttribute("data-slot", "table-head")
    expect(screen.getByText("UD-1042")).toHaveAttribute("data-slot", "table-cell")
    expect(screen.getByText("UD-1042")).toHaveClass("h-[var(--row-height,var(--touch-target-min))]", "px-[var(--cell-padding-x,1rem)]", "py-[var(--cell-padding-y,var(--surface-padding,1rem))]")
  })

  it("marks a numeric table column so each profile can render its figures", () => {
    render(
      <Table>
        <TableHeader><TableRow><TableHead numeric>Qty</TableHead></TableRow></TableHeader>
        <TableBody><TableRow><TableCell numeric>108</TableCell></TableRow></TableBody>
      </Table>,
    )
    expect(screen.getByText("108")).toHaveClass("text-right", "[font-family:var(--font-numeric)]")
    expect(screen.getByText("Qty")).toHaveClass("text-right")
  })
})

// Ban 9 allows a native control inside components/ui. NativeSelect is the platform's select
// dressed as SelectTrigger, for long lists, dense grids of selects, and phones.
describe("NativeSelect", () => {
  const options = (
    <>
      <option value="">Choisir une étape</option>
      <option value="waiting">En attente</option>
      <option value="production">En production</option>
    </>
  )

  it("is the platform's select: labelled, form-ready, with the ref on the select", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const ref = React.createRef<HTMLSelectElement>()
    render(<label>Étape <NativeSelect ref={ref} name="step" defaultValue="" onChange={onChange}>{options}</NativeSelect></label>)
    const select = screen.getByRole("combobox", { name: "Étape" })
    expect(select.tagName).toBe("SELECT")
    expect(ref.current).toBe(select)
    await user.selectOptions(select, "production")
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(select).toHaveValue("production")
  })

  it("puts className on the wrapper that holds the chevron, so a width sizes both", () => {
    render(<NativeSelect aria-label="Étape" className="sm:w-48">{options}</NativeSelect>)
    const select = screen.getByRole("combobox", { name: "Étape" })
    const wrapper = select.parentElement as HTMLElement
    expect(wrapper).toHaveAttribute("data-slot", "native-select")
    expect(wrapper).toHaveClass("relative", "w-full", "sm:w-48")
    expect(select).not.toHaveClass("sm:w-48")
    expect(wrapper.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
  })

  // One control family: if SelectTrigger gains a state, this fails until NativeSelect has it too.
  it("shares SelectTrigger's tokens, height, radius, focus, hover, pressed, disabled and invalid states", () => {
    render(
      <>
        <Select><SelectTrigger aria-label="Radix"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="a">A</SelectItem></SelectContent></Select>
        <NativeSelect aria-label="Native">{options}</NativeSelect>
      </>,
    )
    // Not the text size: the native field keeps 16px below md (iOS zoom), as Input does, and
    // reads --text-sm from md, where SelectTrigger reads it at every width.
    const shared = [...screen.getByRole("combobox", { name: "Radix" }).classList].filter((c) =>
      /^(?:h-|min-h-|rounded-|border|bg-|text-\[(?!length:)|duration-|ease-|hover:|active:bg-|focus-visible:|disabled:|aria-)/.test(c),
    )
    expect(shared.length).toBeGreaterThanOrEqual(15)
    const native = screen.getByRole("combobox", { name: "Native" })
    expect([...native.classList]).toEqual(expect.arrayContaining(shared))
    // The press scale sits on the wrapper, so the chevron moves with the field; an enabled field's
    // press only (Δ-93).
    expect(native.parentElement).toHaveClass("has-[select:enabled:active]:scale-[var(--motion-press-scale)]")
  })

  it("marks an invalid field with the same boundary as every other field", () => {
    render(
      <>
        <Input aria-label="Nom" aria-invalid="true" />
        <Textarea aria-label="Notes" aria-invalid="true" />
        <Select><SelectTrigger aria-label="Méthode" aria-invalid="true"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="a">A</SelectItem></SelectContent></Select>
        <NativeSelect aria-label="Étape" aria-invalid="true">{options}</NativeSelect>
      </>,
    )
    for (const field of [
      screen.getByRole("textbox", { name: "Nom" }),
      screen.getByRole("textbox", { name: "Notes" }),
      screen.getByRole("combobox", { name: "Méthode" }),
      screen.getByRole("combobox", { name: "Étape" }),
    ]) {
      expect(field).toHaveClass("aria-[invalid=true]:border-[var(--tone-danger-foreground)]")
      expect(field).toHaveAttribute("aria-invalid", "true")
    }
  })

  it("renders without axe violations, disabled included", async () => {
    const { container } = render(
      <main>
        <label>Étape <NativeSelect defaultValue="waiting">{options}</NativeSelect></label>
        <label>Poste <NativeSelect disabled defaultValue="">{options}</NativeSelect></label>
      </main>,
    )
    expect(screen.getByRole("combobox", { name: "Poste" })).toBeDisabled()
    expect((await axe.run(container)).violations).toEqual([])
  })
})

// The avatar signs a name that always stands beside it, so it is decorative: the initial
// is not announced twice, and it never stands alone.
describe("Avatar", () => {
  it("shows the first letter of the first word, uppercased", () => {
    const { container, rerender } = render(<Avatar name="Justin Côté" />)
    expect(container.firstElementChild).toHaveTextContent(/^J$/)

    rerender(<Avatar name="élise" />)
    expect(container.firstElementChild).toHaveTextContent(/^É$/)

    rerender(<Avatar name="  Anabelle Dumas" />)
    expect(container.firstElementChild).toHaveTextContent(/^A$/)
  })

  it("is hidden from assistive technology", () => {
    const { container } = render(<Avatar name="Justin Côté" />)
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true")
  })

  it("draws the large size larger than the medium one", () => {
    const { container, rerender } = render(<Avatar name="Justin" />)
    const md = container.firstElementChild?.className ?? ""
    rerender(<Avatar name="Justin" size="lg" />)
    const lg = container.firstElementChild?.className ?? ""
    expect(md).toContain("size-8")
    expect(lg).toContain("size-10")
    expect(lg).not.toBe(md)
  })

  it("keeps a caller's class", () => {
    const { container } = render(<Avatar className="shrink-0" name="Justin" />)
    expect(container.firstElementChild).toHaveClass("shrink-0")
  })

  // cn is a product's cn (clsx and tailwind-merge, as shadcn writes lib/utils.ts): the caller's
  // class comes after the component's own size, so the merge drops the component's.
  it("puts a caller's size after its own, so the merge lets the caller win", () => {
    const { container } = render(<Avatar className="size-12" name="Justin" />)
    const classes = (container.firstElementChild?.className ?? "").split(/\s+/)
    expect(classes).not.toContain("size-8")
    expect(classes.at(-1)).toBe("size-12")
  })

  // W0-08: the ref reaches the span (DESIGN.md "Registry components must": forward refs).
  it("forwards its ref to the span, and names its slot", () => {
    const ref = React.createRef<HTMLSpanElement>()
    const { container } = render(<Avatar ref={ref} name="Justin" />)
    expect(ref.current).toBe(container.firstElementChild)
    expect(ref.current?.tagName).toBe("SPAN")
    expect(ref.current).toHaveAttribute("data-slot", "avatar")
  })

  it("draws nothing when there is no letter to show, and leaves the ref empty", () => {
    const ref = React.createRef<HTMLSpanElement>()
    const { container } = render(<Avatar ref={ref} name="  " />)
    expect(container).toBeEmptyDOMElement()
    expect(ref.current).toBeNull()
  })

  it("draws nothing when there is no letter to show", () => {
    const { container, rerender } = render(<Avatar name="" />)
    expect(container).toBeEmptyDOMElement()

    rerender(<Avatar name="   " />)
    expect(container).toBeEmptyDOMElement()

    rerender(<Avatar name={"\t\n "} size="lg" />)
    expect(container).toBeEmptyDOMElement()
  })
})

// Wave 0, slice 2 (docs/research/2026-12-components/wave-0-plan.md 2.3).
describe("Control states (wave 0)", () => {
  // W0-16: "some" is filled like checked and draws a dash, so it never reads as checked or empty.
  it("draws a dash for a partly checked checkbox, and the check only when it is checked", async () => {
    const { container } = render(
      <>
        <Checkbox aria-label="Some sizes" checked="indeterminate" />
        <Checkbox aria-label="All sizes" checked />
      </>,
    )
    const removeStyles = await applyTailwind(container)
    try {
      const some = screen.getByRole("checkbox", { name: "Some sizes" })
      expect(some).toHaveAttribute("aria-checked", "mixed")
      expect(some.querySelector("svg.lucide-minus")).toBeVisible()
      expect(some.querySelector("svg.lucide-check")).not.toBeVisible()
      const all = screen.getByRole("checkbox", { name: "All sizes" })
      expect(all.querySelector("svg.lucide-check")).toBeVisible()
      expect(all.querySelector("svg.lucide-minus")).not.toBeVisible()
    } finally {
      removeStyles()
    }
  })

  // W0-21: a field whose control is disabled gives its label the disabled foreground, not a fade.
  it("gives a field's label the disabled colour when its control is disabled", async () => {
    const { container } = render(
      <>
        <Field>
          <FieldLabel htmlFor="w0-locked">Order number</FieldLabel>
          <Input id="w0-locked" disabled defaultValue="UD-1042" />
        </Field>
        <Field>
          <FieldLabel htmlFor="w0-open">Notes</FieldLabel>
          <Input id="w0-open" />
        </Field>
      </>,
    )
    const removeStyles = await applyTailwind(container)
    try {
      const locked = getComputedStyle(screen.getByText("Order number"))
      expect(locked.color).toBe("var(--interactive-disabled-foreground)")
      expect(locked.cursor).toBe("not-allowed")
      expect(locked.opacity).not.toBe("0.6")
      expect(getComputedStyle(screen.getByText("Notes")).color).not.toBe("var(--interactive-disabled-foreground)")
    } finally {
      removeStyles()
    }
  })

  // W0-21: a disabled tab and a disabled menu item use the disabled roles; opacity alone is not a
  // complete disabled treatment (DESIGN.md "Interaction states").
  it("disables a tab with the disabled roles, never by opacity", async () => {
    const { container } = render(
      <Tabs defaultValue="one" aria-label="Vues">
        <TabsList variant="track">
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two" disabled>Two</TabsTrigger>
        </TabsList>
      </Tabs>,
    )
    const removeStyles = await applyTailwind(container)
    try {
      const tab = getComputedStyle(screen.getByRole("tab", { name: "Two" }))
      expect(tab.opacity).not.toBe("0.5")
      expect(tab.color).toBe("var(--interactive-disabled-foreground)")
    } finally {
      removeStyles()
    }
  })
})
