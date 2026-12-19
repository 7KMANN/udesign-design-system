import * as React from "react"
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import axe from "axe-core"

import { AddFilter, FilterBar, FilterChip, FilterDrawer, filterBarWords, useFilterBar, useViewAddress, type FilterBarField } from "@/components/ui/filter-bar"
import { createAddressState, memoryAddress, type FilterValue } from "@/components/ui/view-state"

// The filter bar (W3-17, W3-18, D-90 proposed): a chip's parts and names; no bar while nothing is
// set, "+ Filter" and F; choosing a field opens its values at once; change, remove, clear; the polite
// count; the phone's "Filters (n)". The look, the 375 drawer and the address round trip in a real
// browser are tests/e2e/filters-and-views.spec.ts.

const FIELDS: FilterBarField[] = [
  {
    id: "status",
    label: "Status",
    kind: "enum",
    plural: "statuses",
    options: [
      { value: "waiting", label: "Waiting" },
      { value: "production", label: "In production" },
      { value: "ready", label: "Ready" },
    ],
  },
  {
    id: "method",
    label: "Method",
    kind: "enum",
    plural: "methods",
    options: [
      { value: "Embroidery", label: "Embroidery" },
      { value: "DTF", label: "DTF" },
    ],
  },
]

let latest: FilterValue[] = []

function Screen({ initial = [], count = 7, onChange }: { initial?: FilterValue[]; count?: number; onChange?: (next: FilterValue[]) => void }) {
  const [filters, setFilters] = React.useState<FilterValue[]>(initial)
  latest = filters
  const bar = useFilterBar({
    fields: FIELDS,
    value: filters,
    onValueChange: (next) => {
      onChange?.(next)
      setFilters(next)
    },
    lang: "en",
    words: { result: (n) => `${n} jobs` },
  })
  return (
    <>
      <div role="toolbar" aria-label="Jobs">
        <AddFilter bar={bar} />
        <FilterDrawer bar={bar} />
      </div>
      <FilterBar bar={bar} count={count} />
      <input aria-label="Notes" />
    </>
  )
}

function setNarrow(narrow: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (query: string) => ({ matches: narrow && /max-width/.test(query), media: query, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }),
  })
}

beforeEach(() => {
  document.documentElement.lang = "en"
  setNarrow(false)
})
afterEach(() => {
  latest = []
  document.documentElement.lang = "fr-CA"
})

describe("FilterChip (W3-17)", () => {
  it("is a named group of four parts: the field, the operator, the value and the remove", () => {
    render(<FilterChip lang="en" field={FIELDS[0]} value={{ field: "status", op: "is", values: ["production"] }} />)
    const chip = screen.getByRole("group", { name: "Status filter" })
    expect(chip).toHaveClass("ud-filter-chip")
    // Four parts in the flow; the overlays' hidden portal anchors and the Picker's hidden input take
    // no room (so no extra 1px gap).
    const shown = [...chip.children].filter((child) => !(child as HTMLElement).hidden && !(child instanceof HTMLInputElement))
    const parts = ["ud-filter-chip-field", "ud-filter-chip-op", "ud-filter-chip-value", "ud-filter-chip-remove"]
    expect(shown.map((child) => parts.find((part) => child.classList.contains(part)))).toEqual(parts)
    expect(chip.lastElementChild).toHaveClass("ud-filter-chip-remove")
    expect(chip.children[0]).toHaveClass("ud-filter-chip-field")
    expect(chip.children[0]).toHaveTextContent("Status")
    const op = within(chip).getByRole("button", { name: "Status filter operator: is" })
    expect(op).toHaveClass("ud-filter-chip-op")
    expect(op).toHaveTextContent(/^is$/)
    const value = within(chip).getByRole("combobox", { name: /^Status/ })
    expect(value).toHaveClass("ud-filter-chip-value")
    expect(value).toHaveTextContent(/^In production$/)
    const remove = within(chip).getByRole("button", { name: "Remove Status filter" })
    expect(remove).toHaveClass("ud-filter-chip-remove")
    // The x is drawn by the stylesheet: the button holds no icon of its own.
    expect(remove.querySelector("svg")).toBeNull()
    // Never the accent.
    expect(chip.outerHTML).not.toMatch(/--primary\b/)
  })

  it("names several values by their count, and is not by its word", () => {
    render(<FilterChip lang="en" field={FIELDS[0]} value={{ field: "status", op: "is-not", values: ["production", "ready"] }} />)
    expect(screen.getByRole("combobox", { name: /^Status/ })).toHaveTextContent(/^2 statuses$/)
    expect(screen.getByRole("button", { name: "Status filter operator: is not" })).toHaveTextContent(/^is not$/)
  })

  it("speaks French by default", () => {
    document.documentElement.lang = "fr-CA"
    render(<FilterChip field={{ ...FIELDS[0], label: "Statut", plural: "statuts" }} value={{ field: "status", op: "is", values: ["production", "ready"] }} />)
    expect(screen.getByRole("group", { name: "Filtre Statut" })).toBeInTheDocument()
    // Kaleb, 2026-12-18 (v510-filter-single): "English everywhere: is, is not". The operator is the
    // same English word in every language; the field, the values and the labels stay French.
    expect(screen.getByRole("button", { name: "Opérateur du filtre Statut: is" })).toHaveTextContent(/^is$/)
    expect(screen.getByRole("button", { name: "Retirer le filtre Statut" })).toBeInTheDocument()
    expect(screen.getByRole("combobox", { name: /^Statut/ })).toHaveTextContent("2 statuts")
    expect(filterBarWords(undefined, "fr").filters(3)).toBe("Filtres (3)")
  })

  it("changes its operator through its menu, and goes when removed", async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const onRemove = vi.fn()
    render(<FilterChip lang="en" field={FIELDS[0]} value={{ field: "status", op: "is", values: ["ready"] }} onValueChange={onValueChange} onRemove={onRemove} />)
    await user.click(screen.getByRole("button", { name: "Status filter operator: is" }))
    await user.click(await screen.findByRole("menuitemradio", { name: "is not" }))
    expect(onValueChange).toHaveBeenCalledWith({ field: "status", op: "is-not", values: ["ready"] })
    // The choice closes the menu: the next press reaches the chip, not a backdrop.
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument())
    await user.click(screen.getByRole("button", { name: "Remove Status filter" }))
    expect(onRemove).toHaveBeenCalledTimes(1)
  })

  it("takes the disabled roles when held", () => {
    render(<FilterChip lang="en" disabled field={FIELDS[0]} value={{ field: "status", op: "is", values: ["ready"] }} />)
    expect(screen.getByRole("button", { name: "Remove Status filter" })).toBeDisabled()
    expect(screen.getByRole("button", { name: /operator/ })).toBeDisabled()
    // Δ-181: the group says it is held, so its greyed field text is not read as live text.
    expect(screen.getByRole("group", { name: "Status filter" })).toHaveAttribute("aria-disabled", "true")
  })

  it("a live chip carries no aria-disabled", () => {
    render(<FilterChip lang="en" field={FIELDS[0]} value={{ field: "status", op: "is", values: ["ready"] }} />)
    expect(screen.getByRole("group", { name: "Status filter" })).not.toHaveAttribute("aria-disabled")
  })
})

describe("FilterBar and AddFilter (W3-18)", () => {
  it("shows no bar while nothing is set, only + Filter in the toolbar", () => {
    render(<Screen />)
    expect(screen.queryByRole("group", { name: "Filters" })).toBeNull()
    const add = screen.getByRole("button", { name: "Filter" })
    expect(add).toHaveAttribute("aria-keyshortcuts", "F")
    expect(add).toHaveClass("max-md:hidden")
    expect(screen.getByRole("button", { name: "Filters" })).toHaveClass("md:hidden")
  })

  it("adds a filter: the field from the menu, then its values open at once; a chip left empty goes", async () => {
    const user = userEvent.setup()
    render(<Screen />)
    await user.click(screen.getByRole("button", { name: "Filter" }))
    const menu = await screen.findByRole("menu", { name: "Filter by" })
    expect(within(menu).getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Status", "Method"])
    await user.click(within(menu).getByRole("menuitem", { name: "Status" }))
    // The values open without another press.
    const option = await screen.findByRole("option", { name: "In production" })
    await user.click(option)
    await waitFor(() => expect(latest).toEqual([{ field: "status", op: "is", values: ["production"] }]))
    await user.keyboard("{Escape}")
    const bar = await screen.findByRole("group", { name: "Filters" })
    expect(within(bar).getByRole("group", { name: "Status filter" })).toBeInTheDocument()
    // The toolbar's + Filter went; the bar has its own, for the field not yet set.
    expect(within(screen.getByRole("toolbar")).queryByRole("button", { name: "Filter" })).toBeNull()
    await user.click(within(bar).getByRole("button", { name: "Filter" }))
    const next = await screen.findByRole("menu", { name: "Filter by" })
    expect(within(next).getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Method"])
    await user.click(within(next).getByRole("menuitem", { name: "Method" }))
    await screen.findByRole("option", { name: "DTF" })
    // Closed with nothing chosen: the chip goes, nothing was written.
    await user.keyboard("{Escape}")
    await waitFor(() => expect(within(screen.getByRole("group", { name: "Filters" })).queryByRole("group", { name: "Method filter" })).toBeNull())
    expect(latest).toEqual([{ field: "status", op: "is", values: ["production"] }])
  })

  it("changes values at once and says the count politely", async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Screen initial={[{ field: "status", op: "is", values: ["ready"] }]} count={7} />)
    const count = document.querySelector('[data-slot="filter-count"]') as HTMLElement
    expect(count).toHaveAttribute("role", "status")
    expect(count).toHaveTextContent("")
    await user.click(screen.getByRole("combobox", { name: /^Status/ }))
    await user.click(await screen.findByRole("option", { name: "Waiting" }))
    await waitFor(() => expect(latest[0].values.sort()).toEqual(["ready", "waiting"]))
    rerender(<Screen initial={[]} count={4} />)
    await waitFor(() => expect(count).toHaveTextContent("jobs"))
  })

  it("removes a chip, and Clear takes every chip and the bar away and gives the focus to + Filter", async () => {
    const user = userEvent.setup()
    render(
      <Screen
        initial={[
          { field: "status", op: "is", values: ["ready"] },
          { field: "method", op: "is-not", values: ["DTF"] },
        ]}
      />,
    )
    await user.click(screen.getByRole("button", { name: "Remove Method filter" }))
    expect(latest).toEqual([{ field: "status", op: "is", values: ["ready"] }])
    await user.click(screen.getByRole("button", { name: "Clear" }))
    expect(latest).toEqual([])
    expect(screen.queryByRole("group", { name: "Filters" })).toBeNull()
    await waitFor(() => expect(screen.getByRole("button", { name: "Filter" })).toHaveFocus())
  })

  it("removing the last chip gives the focus to + Filter", async () => {
    const user = userEvent.setup()
    render(<Screen initial={[{ field: "status", op: "is", values: ["ready"] }]} />)
    await user.click(screen.getByRole("button", { name: "Remove Status filter" }))
    await waitFor(() => expect(screen.getByRole("button", { name: "Filter" })).toHaveFocus())
  })

  it("opens + Filter on F, never while typing", async () => {
    const user = userEvent.setup()
    render(<Screen />)
    await user.click(screen.getByRole("textbox", { name: "Notes" }))
    await user.keyboard("f")
    expect(screen.queryByRole("menu")).toBeNull()
    act(() => (document.activeElement as HTMLElement).blur())
    fireEvent.keyDown(document.body, { key: "f" })
    expect(await screen.findByRole("menu", { name: "Filter by" })).toBeInTheDocument()
  })

  it("under 768px, F and Filters (n) open the drawer, with a row per filter, + Add filter, Clear and Done", async () => {
    setNarrow(true)
    const user = userEvent.setup()
    render(<Screen initial={[{ field: "status", op: "is", values: ["ready"] }]} />)
    const trigger = screen.getByRole("button", { name: "Filters (1)" })
    fireEvent.keyDown(document.body, { key: "f" })
    const drawer = await screen.findByRole("dialog", { name: "Filters" })
    const row = within(drawer).getByRole("group", { name: "Status" })
    expect(within(row).getByRole("combobox", { name: "Status filter operator" })).toHaveValue("is")
    fireEvent.change(within(row).getByRole("combobox", { name: "Status filter operator" }), { target: { value: "is-not" } })
    expect(latest).toEqual([{ field: "status", op: "is-not", values: ["ready"] }])
    expect(within(drawer).getByRole("button", { name: "Add filter" })).toBeInTheDocument()
    await user.click(within(drawer).getByRole("button", { name: "Clear" }))
    expect(latest).toEqual([])
    await user.click(within(drawer).getByRole("button", { name: "Done" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(trigger).toHaveTextContent("Filters")
  })

  it("has no axe violation with two chips set", async () => {
    const { container } = render(
      <Screen
        initial={[
          { field: "status", op: "is", values: ["ready", "waiting"] },
          { field: "method", op: "is-not", values: ["DTF"] },
        ]}
      />,
    )
    const result = await axe.run(container, { rules: { "color-contrast": { enabled: false } } })
    expect(result.violations.map((violation) => violation.id)).toEqual([])
  })
})

// v5.1.0 (Δ-281): a field the server reads with one value and no "is not". Its chip keeps "is" as
// plain text in the operator's place, and its value Picker takes one value and closes on the choice.
const PAID: FilterBarField = {
  id: "paid",
  label: "Statut",
  kind: "enum",
  single: true,
  options: [
    { value: "paye", label: "Payé" },
    { value: "non-paye", label: "Non payé" },
  ],
}

function SingleScreen({ initial = [] }: { initial?: FilterValue[] }) {
  const [filters, setFilters] = React.useState<FilterValue[]>(initial)
  latest = filters
  const bar = useFilterBar({ fields: [PAID, FIELDS[1]], value: filters, onValueChange: setFilters, lang: "fr" })
  return (
    <>
      <div role="toolbar" aria-label="Achats">
        <AddFilter bar={bar} />
        <FilterDrawer bar={bar} />
      </div>
      <FilterBar bar={bar} />
    </>
  )
}

describe("a single field (filter-chip-single, Δ-281)", () => {
  it("a single field's chip has no operator menu and its picker takes one value (filter-chip-single, Δ-281)", async () => {
    const user = userEvent.setup()
    document.documentElement.lang = "fr-CA"
    render(<SingleScreen initial={[{ field: "paid", op: "is", values: ["paye"] }]} />)
    const chip = screen.getByRole("group", { name: /Statut/ })
    expect(chip.querySelector('button[data-slot="filter-chip-op"]')).toBeNull()
    expect(within(chip).queryByRole("button", { name: /Opérateur/ })).toBeNull()
    const fixed = within(chip).getByText("is")
    expect(fixed).toHaveAttribute("data-fixed")
    expect(fixed).toHaveClass("ud-filter-chip-op")
    expect(fixed.tagName).toBe("SPAN")
    // The four segments still read field, operator, value, remove, so every chip reads the same.
    const shown = [...chip.children].filter((child) => !(child as HTMLElement).hidden && !(child instanceof HTMLInputElement))
    expect(shown.map((child) => [...child.classList].find((name) => name.startsWith("ud-filter-chip-")))).toEqual(["ud-filter-chip-field", "ud-filter-chip-op", "ud-filter-chip-value", "ud-filter-chip-remove"])
    // Choose "Payé" then "Non payé": one value, and the Picker closes on each choice.
    const value = within(chip).getByRole("combobox", { name: /^Statut/ })
    expect(value).toHaveTextContent(/^Payé$/)
    await user.click(value)
    await user.click(await screen.findByRole("option", { name: "Non payé" }))
    await waitFor(() => expect(latest).toEqual([{ field: "paid", op: "is", values: ["non-paye"] }]))
    await waitFor(() => expect(screen.queryByRole("option")).toBeNull())
    expect(within(screen.getByRole("group", { name: /Statut/ })).getByRole("combobox", { name: /^Statut/ })).toHaveTextContent(/^Non payé$/)
  })

  it("+ Filtre adds a single field with one choice that closes its values (Δ-281)", async () => {
    const user = userEvent.setup()
    document.documentElement.lang = "fr-CA"
    render(<SingleScreen />)
    await user.click(screen.getByRole("button", { name: "Filtre" }))
    await user.click(within(await screen.findByRole("menu", { name: "Filtrer par" })).getByRole("menuitem", { name: "Statut" }))
    await user.click(await screen.findByRole("option", { name: "Payé" }))
    await waitFor(() => expect(latest).toEqual([{ field: "paid", op: "is", values: ["paye"] }]))
    await waitFor(() => expect(screen.queryByRole("option")).toBeNull())
  })

  it("the phone drawer's row says est as text and takes one value (Δ-281)", async () => {
    setNarrow(true)
    document.documentElement.lang = "fr-CA"
    render(<SingleScreen initial={[{ field: "paid", op: "is", values: ["paye"] }]} />)
    fireEvent.keyDown(document.body, { key: "f" })
    const drawer = await screen.findByRole("dialog", { name: "Filtres" })
    const row = within(drawer).getByRole("group", { name: "Statut" })
    expect(within(row).queryByRole("combobox", { name: /Opérateur/ })).toBeNull()
    expect(within(row).getByText("is")).toHaveAttribute("data-fixed")
    expect(within(row).getByRole("combobox", { name: /^Statut/ })).toHaveTextContent(/^Payé$/)
  })

  // The final review: useViewState's readViewParams, or a page's own value, can hand a single field
  // "is not" and several values (an old link, ?paid=!paye,non-paye). The bar fits it before it builds
  // the chips, so what the chip says is what the bar writes: the first value and "is".
  it("a single field handed is-not and several values shows and writes its first value and is (Δ-281)", async () => {
    const user = userEvent.setup()
    document.documentElement.lang = "fr-CA"
    render(
      <SingleScreen
        initial={[
          { field: "paid", op: "is-not", values: ["paye", "non-paye"] },
          { field: "method", op: "is", values: ["DTF"] },
        ]}
      />,
    )
    const chip = screen.getByRole("group", { name: /Statut/ })
    expect(within(chip).getByText("is")).toHaveAttribute("data-fixed")
    expect(within(chip).getByRole("combobox", { name: /^Statut/ })).toHaveTextContent(/^Payé$/)
    // The bar's next write, here removing the other chip, carries the value the chip shows.
    await user.click(screen.getByRole("button", { name: "Retirer le filtre Method" }))
    expect(latest).toEqual([{ field: "paid", op: "is", values: ["paye"] }])
  })

  it("a field with no single keeps its operator menu (Δ-281)", () => {
    render(<FilterChip lang="en" field={FIELDS[0]} value={{ field: "status", op: "is", values: ["ready"] }} />)
    expect(screen.getByRole("button", { name: "Status filter operator: is" })).not.toHaveAttribute("data-fixed")
  })
})

// Kaleb, 2026-12-18 (v510-filter-single): "English everywhere: is, is not". On a French page every
// element that shows an operator word carries lang="en", so a screen reader says it in English; the
// names around it ("Opérateur du filtre Statut") stay in the page's language. An English page marks
// nothing.
describe("the operator words are marked English on a French page (Δ-281)", () => {
  it("the chip's operator word and its menu's two choices carry lang=en", async () => {
    const user = userEvent.setup()
    document.documentElement.lang = "fr-CA"
    render(<FilterChip field={{ ...FIELDS[0], label: "Statut" }} value={{ field: "status", op: "is-not", values: ["ready"] }} />)
    const op = screen.getByRole("button", { name: "Opérateur du filtre Statut: is not" })
    // The button's name is a French sentence: the button keeps the page's language, its word does not.
    expect(op).not.toHaveAttribute("lang")
    expect(within(op).getByText("is not")).toHaveAttribute("lang", "en")
    await user.click(op)
    expect(await screen.findByRole("menuitemradio", { name: "is" })).toHaveAttribute("lang", "en")
    expect(screen.getByRole("menuitemradio", { name: "is not" })).toHaveAttribute("lang", "en")
  })

  it("a single field's word, and the drawer's operator choices and word, carry lang=en", async () => {
    document.documentElement.lang = "fr-CA"
    const { unmount } = render(<SingleScreen initial={[{ field: "paid", op: "is", values: ["paye"] }]} />)
    expect(within(screen.getByRole("group", { name: /Statut/ })).getByText("is")).toHaveAttribute("lang", "en")
    unmount()
    setNarrow(true)
    render(
      <SingleScreen
        initial={[
          { field: "paid", op: "is", values: ["paye"] },
          { field: "method", op: "is", values: ["DTF"] },
        ]}
      />,
    )
    fireEvent.keyDown(document.body, { key: "f" })
    const drawer = await screen.findByRole("dialog", { name: "Filtres" })
    expect(within(within(drawer).getByRole("group", { name: "Statut" })).getByText("is")).toHaveAttribute("lang", "en")
    const select = within(within(drawer).getByRole("group", { name: "Method" })).getByRole("combobox", { name: "Opérateur du filtre Method" })
    expect(select).not.toHaveAttribute("lang")
    expect([...(select as HTMLSelectElement).options].map((option) => [option.textContent, option.getAttribute("lang")])).toEqual([
      ["is", "en"],
      ["is not", "en"],
    ])
  })

  it("an English page marks nothing", async () => {
    const user = userEvent.setup()
    const { container } = render(<FilterChip lang="en" field={FIELDS[0]} value={{ field: "status", op: "is", values: ["ready"] }} />)
    expect(container.querySelector("[lang]")).toBeNull()
    await user.click(screen.getByRole("button", { name: "Status filter operator: is" }))
    expect(await screen.findByRole("menuitemradio", { name: "is not" })).not.toHaveAttribute("lang")
  })

  it("a caller's own operator words in the page's language take no lang (operatorLang)", () => {
    document.documentElement.lang = "fr-CA"
    render(<FilterChip words={{ is: "est", isNot: "n'est pas", operatorLang: undefined }} field={{ ...FIELDS[0], label: "Statut" }} value={{ field: "status", op: "is", values: ["ready"] }} />)
    const op = screen.getByRole("button", { name: "Opérateur du filtre Statut: est" })
    expect(op.querySelector("[lang]")).toBeNull()
    expect(filterBarWords(undefined, "fr").operatorLang).toBe("en")
    expect(filterBarWords(undefined, "en").operatorLang).toBeUndefined()
  })
})

describe("useViewAddress (W3-18)", () => {
  it("reads the store and writes through it", () => {
    const address = memoryAddress("status=ready")
    const store = createAddressState(address, { fields: FIELDS })
    let write: ((next: ReturnType<typeof store.read>) => void) | null = null
    function Probe() {
      const [view, writer] = useViewAddress(store)
      write = writer
      return <output>{view.filters.map((f) => f.values.join("+")).join("|")}</output>
    }
    render(<Probe />)
    expect(screen.getByRole("status")).toHaveTextContent("ready")
    act(() => write?.({ filters: [{ field: "method", op: "is", values: ["DTF"] }] }))
    expect(screen.getByRole("status")).toHaveTextContent("DTF")
    expect(address.entries).toEqual(["method=DTF"])
  })
})
