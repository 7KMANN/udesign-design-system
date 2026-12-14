import * as React from "react"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it } from "vitest"

import { ChoiceGroup } from "@/components/ui/choice-group"
import { DisplayOptions } from "@/components/ui/display-options"
import { createLocalViewStore, memoryAddress, type SavedView } from "@/components/ui/saved-views-core"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useViewState, type ViewStateApi } from "@/components/ui/use-view-state"

// ToggleGroup (W3-24), the segmented ChoiceGroup (W3-25) and DisplayOptions (W3-28), D-91 and D-93
// proposed: pressed state as aria-pressed with a check, one Tab stop and the arrows; the segmented
// variant keeps the radio group's keys; Display opens on Shift+V, writes the view's group, sort,
// switches and visible columns, Reset goes back to the view's, Set as default saves it.

function memoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => void data.set(key, value),
  }
}

afterEach(() => {
  document.documentElement.lang = "fr-CA"
})

describe("ToggleGroup", () => {
  function Columns({ initial = ["code"] }: { initial?: string[] }) {
    const [value, setValue] = React.useState(initial)
    return (
      <>
        <ToggleGroup aria-label="Colonnes" value={value} onValueChange={setValue}>
          <ToggleGroupItem value="code">Numéro</ToggleGroupItem>
          <ToggleGroupItem value="client">Client</ToggleGroupItem>
          <ToggleGroupItem value="total" disabled>
            Total
          </ToggleGroupItem>
        </ToggleGroup>
        <output>{value.join(",")}</output>
      </>
    )
  }

  it("is a named group of buttons, each with aria-pressed and the ud-toggle classes", () => {
    render(<Columns />)
    const group = screen.getByRole("group", { name: "Colonnes" })
    expect(group).toHaveClass("ud-toggle-group")
    const code = within(group).getByRole("button", { name: "Numéro" })
    expect(code).toHaveAttribute("aria-pressed", "true")
    expect(code).toHaveClass("ud-toggle")
    expect(code.querySelector("svg.ud-toggle-check")).toHaveAttribute("aria-hidden", "true")
    expect(within(group).getByRole("button", { name: "Client" })).toHaveAttribute("aria-pressed", "false")
  })

  it("presses several on at once, each on its own", async () => {
    render(<Columns />)
    await userEvent.click(screen.getByRole("button", { name: "Client" }))
    expect(screen.getByRole("status")).toHaveTextContent("code,client")
    await userEvent.click(screen.getByRole("button", { name: "Numéro" }))
    expect(screen.getByRole("status")).toHaveTextContent("client")
  })

  it("is one Tab stop; the arrows move between the buttons and skip a disabled one", async () => {
    render(
      <>
        <button type="button">Avant</button>
        <Columns />
        <button type="button">Après</button>
      </>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Avant" }))
    await userEvent.tab()
    expect(screen.getByRole("button", { name: "Numéro" })).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    expect(screen.getByRole("button", { name: "Client" })).toHaveFocus()
    await userEvent.keyboard(" ")
    expect(screen.getByRole("button", { name: "Client" })).toHaveAttribute("aria-pressed", "true")
    await userEvent.tab()
    expect(screen.getByRole("button", { name: "Après" })).toHaveFocus()
  })
})

describe("ChoiceGroup segmented", () => {
  it("renders the ud-choice-group classes with data-variant and keeps the radio group's keys", async () => {
    function Scope() {
      const [value, setValue] = React.useState("mine")
      return (
        <ChoiceGroup
          variant="segmented"
          aria-label="Portée"
          value={value}
          onValueChange={setValue}
          choices={[
            { value: "mine", label: "Les miennes" },
            { value: "team", label: "L'équipe" },
            { value: "all", label: "Toutes" },
          ]}
        />
      )
    }
    const { container } = render(<Scope />)
    const root = container.querySelector('[data-slot="choice-group"]')
    expect(root).toHaveClass("ud-choice-group")
    expect(root).toHaveAttribute("data-variant", "segmented")
    const group = screen.getByRole("radiogroup", { name: "Portée" })
    const mine = within(group).getByRole("radio", { name: "Les miennes" })
    expect(mine).toHaveAttribute("aria-checked", "true")
    expect(mine).toHaveClass("ud-choice")
    expect(mine.querySelector(".ud-choice-label")).toHaveAttribute("data-text", "Les miennes")
    mine.focus()
    await userEvent.keyboard("{ArrowRight}")
    expect(within(group).getByRole("radio", { name: "L'équipe" })).toHaveAttribute("aria-checked", "true")
  })
})

const BUILT_IN: SavedView[] = [{ id: "all", name: "All jobs", scope: "built-in", state: { filters: [], group: "status" } }]
let latest: ViewStateApi | null = null

function Display({ inline = false, address = "" }: { inline?: boolean; address?: string }) {
  const [store] = React.useState(() => createLocalViewStore("views", { storage: memoryStorage() }))
  const [memory] = React.useState(() => memoryAddress(address))
  const views = useViewState({ store, builtIn: BUILT_IN, address: memory, defaults: { sort: { id: "due", desc: false } }, lang: "en" })
  latest = views
  return (
    <DisplayOptions
      views={views}
      inline={inline}
      lang="en"
      groupBy={[
        { value: "status", label: "Status" },
        { value: "owner", label: "Owner" },
      ]}
      sortBy={[
        { value: "due", label: "Due date" },
        { value: "total", label: "Total" },
      ]}
      switches={[{ value: "completed", label: "Show completed jobs" }]}
      columns={[
        { value: "code", label: "Code" },
        { value: "client", label: "Client" },
        { value: "total", label: "Total" },
      ]}
    />
  )
}

describe("DisplayOptions", () => {
  it("is a ghost Display button that Shift+V opens and closes", async () => {
    render(<Display />)
    const trigger = screen.getByRole("button", { name: "Display" })
    expect(trigger).toHaveAttribute("aria-keyshortcuts", "Shift+V")
    expect(screen.queryByRole("dialog")).toBeNull()
    await userEvent.keyboard("{Shift>}V{/Shift}")
    const dialog = await screen.findByRole("dialog", { name: "Display" })
    expect(within(dialog).getByRole("combobox", { name: "Group by" })).toHaveValue("status")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("writes group, sort, the switch and the visible columns", async () => {
    render(<Display inline />)
    await waitFor(() => expect(latest?.ready).toBe(true))
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Group by" }), "")
    expect(latest?.state.group).toBeUndefined()
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Sort by" }), "total")
    await userEvent.click(screen.getByRole("button", { name: "Descending" }))
    expect(latest?.state.sort).toEqual({ id: "total", desc: true })
    await userEvent.click(screen.getByRole("switch", { name: "Show completed jobs" }))
    expect(latest?.state.options).toEqual({ completed: true })
    const columns = screen.getByRole("group", { name: "Visible properties" })
    expect(within(columns).getAllByRole("button").map((b) => b.getAttribute("aria-pressed"))).toEqual(["true", "true", "true"])
    await userEvent.click(within(columns).getByRole("button", { name: "Client" }))
    // A set: the address keeps them sorted, the page shows them in its own order.
    expect([...(latest?.state.columns ?? [])].sort()).toEqual(["code", "total"])
    await userEvent.click(within(columns).getByRole("button", { name: "Client" }))
    // Every one on again is no list, the same as a view that never chose.
    expect(latest?.state.columns).toBeUndefined()
  })

  it("Reset and Set as default wait for a change; Reset goes back to the view's display", async () => {
    render(<Display inline />)
    await waitFor(() => expect(latest?.ready).toBe(true))
    const reset = screen.getByRole("button", { name: "Reset" })
    const setDefault = screen.getByRole("button", { name: "Set as default" })
    expect(reset).toBeDisabled()
    expect(setDefault).toBeDisabled()
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Group by" }), "owner")
    expect(reset).toBeEnabled()
    await userEvent.click(reset)
    expect(latest?.state.group).toBe("status")
    expect(reset).toBeDisabled()
  })

  it("Set as default saves the display into the view", async () => {
    render(<Display inline />)
    await waitFor(() => expect(latest?.ready).toBe(true))
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Group by" }), "owner")
    await userEvent.click(screen.getByRole("button", { name: "Set as default" }))
    await waitFor(() => expect(latest?.view.state.group).toBe("owner"))
    expect(latest?.dirty).toBe(false)
    expect(screen.getByRole("button", { name: "Set as default" })).toBeDisabled()
  })

  it("the inline section has no button and Shift+V does nothing", async () => {
    render(<Display inline />)
    expect(screen.queryByRole("button", { name: "Display" })).toBeNull()
    expect(screen.getByRole("heading", { name: "Display" })).toBeInTheDocument()
    await act(async () => {
      await userEvent.keyboard("{Shift>}V{/Shift}")
    })
    expect(screen.queryByRole("dialog")).toBeNull()
  })
})
