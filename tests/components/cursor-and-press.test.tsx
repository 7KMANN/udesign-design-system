import * as React from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ChoiceGroup } from "@/components/ui/choice-group"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { IconButton } from "@/components/ui/icon-button"
import { NativeSelect } from "@/components/ui/native-select"
import { NavGroup, NavItem } from "@/components/ui/nav-item"
import { Pressable } from "@/components/ui/pressable"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TaskCheck } from "@/components/ui/task-check"
import { applyTailwind } from "./tailwind"

// Kaleb, 2026-12-12: "most buttons dont use the clicl effect the mouse stays the same". Tailwind 4's
// preflight sets cursor: default on <button>, so the React parts lost the hand the static ud-btn kept.
// The pointer says what a press does, on every interactive part: the hand when enabled, not-allowed
// when disabled, progress while pending. A disabled part keeps the pointer's events, so it can say so
// (no pointer-events: none), and its press is withheld (tests/e2e/press.spec.ts presses each one).
async function cursorOf(element: Element) {
  const remove = await applyTailwind(document.body)
  try {
    return getComputedStyle(element).cursor
  } finally {
    remove()
  }
}

const noop = () => {}

describe("the pointer over every interactive part", () => {
  it("Button and IconButton: the hand, not-allowed when disabled, progress while pending", async () => {
    render(
      <>
        <Button>Send</Button>
        <Button disabled>Locked</Button>
        <Button pending>Sending</Button>
        <Button variant="link">Details</Button>
        <IconButton icon={<svg aria-hidden="true" />} label="Save" variant="ghost" />
        <IconButton icon={<svg aria-hidden="true" />} label="Delete" variant="ghost" disabled />
        <Button render={<a href="/jobs" />}>Jobs</Button>
      </>,
    )
    expect(await cursorOf(screen.getByRole("button", { name: "Send" }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("button", { name: "Locked" }))).toBe("not-allowed")
    expect(await cursorOf(screen.getByRole("button", { name: "Sending" }))).toBe("progress")
    expect(await cursorOf(screen.getByRole("button", { name: "Details" }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("button", { name: "Save" }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("button", { name: "Delete" }))).toBe("not-allowed")
    expect(await cursorOf(screen.getByRole("link", { name: "Jobs" }))).toBe("pointer")
  })

  it("a disabled part keeps the pointer's events, so its not-allowed shows", async () => {
    const { container } = render(
      <>
        <Button disabled>Locked</Button>
        <Pressable disabled>Order UD-1042</Pressable>
        <NavItem disabled>Archive</NavItem>
        <Tabs defaultValue="one">
          <TabsList variant="track">
            <TabsTrigger value="one">One</TabsTrigger>
            <TabsTrigger value="two" disabled>Two</TabsTrigger>
          </TabsList>
        </Tabs>
      </>,
    )
    const remove = await applyTailwind(container)
    try {
      for (const element of container.querySelectorAll("button:disabled")) {
        expect(getComputedStyle(element).pointerEvents, element.textContent ?? "").not.toBe("none")
        expect(getComputedStyle(element).cursor, element.textContent ?? "").toBe("not-allowed")
      }
    } finally {
      remove()
    }
  })

  it("Tabs, ChoiceGroup, Checkbox, Switch and TaskCheck", async () => {
    render(
      <>
        <Tabs defaultValue="one">
          <TabsList variant="track">
            <TabsTrigger value="one">One</TabsTrigger>
            <TabsTrigger value="two">Two</TabsTrigger>
            <TabsTrigger value="three" disabled>Three</TabsTrigger>
          </TabsList>
        </Tabs>
        <ChoiceGroup aria-label="Size" choices={[{ value: "m", label: "Medium" }, { value: "l", label: "Large", disabled: true }]} />
        <ChoiceGroup aria-label="Colour" variant="swatch" choices={[{ value: "navy", label: "Navy", swatch: "#1f2a44" }]} />
        <ChoiceGroup aria-label="Method" variant="rows" choices={[{ value: "dtf", label: "DTF" }]} />
        <Checkbox aria-label="Ship together" />
        <Checkbox aria-label="Locked box" disabled />
        <Switch aria-label="Email me" />
        <Switch aria-label="Locked switch" disabled />
        <div data-scenario="task">
          <TaskCheck aria-label="Send the proof" hue="day" checked={false} onCheckedChange={noop} />
          <TaskCheck aria-label="Locked task" hue="day" checked={false} onCheckedChange={noop} disabled />
        </div>
      </>,
    )
    expect(await cursorOf(screen.getByRole("tab", { name: "Two" }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("tab", { name: "Three" }))).toBe("not-allowed")
    expect(await cursorOf(screen.getByRole("radio", { name: /^Medium/ }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("radio", { name: /^Large/ }))).toBe("not-allowed")
    expect(await cursorOf(screen.getByRole("radio", { name: /^Navy/ }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("radio", { name: /^DTF/ }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("checkbox", { name: "Ship together" }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("checkbox", { name: "Locked box" }))).toBe("not-allowed")
    expect(await cursorOf(screen.getByRole("switch", { name: "Email me" }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("switch", { name: "Locked switch" }))).toBe("not-allowed")
    expect(await cursorOf(screen.getByRole("checkbox", { name: "Send the proof" }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("checkbox", { name: "Locked task" }))).toBe("not-allowed")
  })

  it("Select's trigger, NativeSelect and Slider", async () => {
    render(
      <>
        <Select>
          <SelectTrigger aria-label="Size"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="m">Medium</SelectItem></SelectContent>
        </Select>
        <Select disabled>
          <SelectTrigger aria-label="Locked size"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="m">Medium</SelectItem></SelectContent>
        </Select>
        <NativeSelect aria-label="Garment"><option>Hoodie</option></NativeSelect>
        <NativeSelect aria-label="Locked garment" disabled><option>Hoodie</option></NativeSelect>
        <Slider aria-label="Tension" defaultValue={[40]} />
        <Slider aria-label="Locked tension" defaultValue={[40]} disabled />
      </>,
    )
    expect(await cursorOf(screen.getByRole("combobox", { name: "Size" }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("combobox", { name: "Locked size" }))).toBe("not-allowed")
    expect(await cursorOf(screen.getByRole("combobox", { name: "Garment" }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("combobox", { name: "Locked garment" }))).toBe("not-allowed")
    // v5 (W5-07): Base UI's thumb holds a native range input that takes the name; the hand is the
    // thumb's. jsdom has no layout, so Base UI keeps an edge-aligned thumb hidden until it measures.
    const thumbOf = (name: string) => screen.getByLabelText(name, { selector: 'input[type="range"]' }).closest('[data-slot="slider-thumb"]')!
    expect(await cursorOf(thumbOf("Tension"))).toBe("pointer")
    expect(await cursorOf(thumbOf("Locked tension"))).toBe("not-allowed")
  })

  it("Select's items: the hand, not-allowed on a disabled one", async () => {
    // jsdom has no scrollIntoView; an open Select scrolls its chosen item into view.
    const scrollIntoView = Element.prototype.scrollIntoView
    Element.prototype.scrollIntoView ??= () => {}
    const host = document.createElement("div")
    document.body.appendChild(host)
    try {
      render(
        <Select open defaultValue="m">
          <SelectTrigger aria-label="Size"><SelectValue /></SelectTrigger>
          <SelectContent container={host}>
            <SelectItem value="m">Medium</SelectItem>
            <SelectItem value="xl" disabled>Extra large</SelectItem>
          </SelectContent>
        </Select>,
      )
      expect(await cursorOf(screen.getByRole("option", { name: "Medium" }))).toBe("pointer")
      expect(await cursorOf(screen.getByRole("option", { name: "Extra large" }))).toBe("not-allowed")
    } finally {
      host.remove()
      Element.prototype.scrollIntoView = scrollIntoView
    }
  })

  it("NavItem and NavGroup, Pressable and the Table's sort header", async () => {
    render(
      <>
        <NavGroup label="Orders">
          <NavItem current>Production</NavItem>
          <NavItem>Quotes</NavItem>
          <NavItem disabled>Archive</NavItem>
        </NavGroup>
        <Pressable>Order UD-1042</Pressable>
        <Pressable disabled>Order UD-1043</Pressable>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead sort="ascending" onSort={noop}>Due</TableHead>
            </TableRow>
          </TableHeader>
        </Table>
      </>,
    )
    expect(await cursorOf(screen.getByRole("button", { name: "Production" }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("button", { name: "Quotes" }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("button", { name: "Archive" }))).toBe("not-allowed")
    expect(await cursorOf(screen.getByRole("button", { name: "Orders" }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("button", { name: "Order UD-1042" }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("button", { name: "Order UD-1043" }))).toBe("not-allowed")
    expect(await cursorOf(screen.getByRole("button", { name: /Due/ }))).toBe("pointer")
  })

  it("the Dialog and Sheet close buttons, not-allowed while the action holds them", async () => {
    render(
      <>
        <Dialog open>
          <DialogContent closeLabel="Close the dialog">
            <DialogTitle>Send the proof</DialogTitle>
            <DialogDescription>To the client.</DialogDescription>
          </DialogContent>
        </Dialog>
        <Sheet open>
          <SheetContent closeLabel="Close the sheet" closeDisabled>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>For the queue.</SheetDescription>
          </SheetContent>
        </Sheet>
      </>,
    )
    expect(await cursorOf(screen.getByRole("button", { name: "Close the dialog", hidden: true }))).toBe("pointer")
    expect(await cursorOf(screen.getByRole("button", { name: "Close the sheet", hidden: true }))).toBe("not-allowed")
  })
})

describe("NavItem, current and disabled", () => {
  // Static ud-nav-item already dimmed it; React kept the current label at full strength because its
  // aria-current colour came after the disabled one.
  it("dims the current item's label when it is disabled, as ud-nav-item does", async () => {
    const { container } = render(
      <>
        <NavItem current disabled>Production</NavItem>
        <NavItem current>Orders</NavItem>
      </>,
    )
    const remove = await applyTailwind(container)
    try {
      const locked = screen.getByRole("button", { name: "Production" })
      expect(locked).toHaveAttribute("aria-current", "page")
      expect(getComputedStyle(locked).color).toBe("var(--interactive-disabled-foreground)")
      expect(getComputedStyle(locked).backgroundColor).toBe("var(--sidebar-accent)")
      expect(getComputedStyle(screen.getByRole("button", { name: "Orders" })).color).toBe("var(--sidebar-accent-foreground)")
    } finally {
      remove()
    }
  })
})
