import * as React from "react"
import { act, render, renderHook, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { ViewTabs } from "@/components/ui/saved-views"
import { createLocalViewStore, memoryAddress, type SavedView, type ViewStore } from "@/components/ui/saved-views-core"
import { toast } from "@/components/ui/toaster"
import { useViewState, type UseViewStateOptions } from "@/components/ui/use-view-state"

// useViewState (W3-26) and ViewTabs (W3-27), D-91 proposed: the working state from the address,
// dirty after normalising, save, save as new, discard, built-in views saved only as new, unsaved
// changes kept per view for the page's life, a failing store; the tabs' links, the dot and its hidden
// words, the view menu and the delete that confirms first.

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

const BUILT_IN: SavedView[] = [
  { id: "all", name: "All jobs", scope: "built-in", state: { filters: [] } },
  { id: "mine", name: "Mine", scope: "built-in", state: { filters: [{ field: "owner", op: "is", values: ["Maya"] }] } },
]
const RUSH: SavedView = { id: "rush", name: "Rush", scope: "personal", state: { filters: [{ field: "status", op: "is", values: ["hold"] }] } }
const FIELDS = [{ id: "status" }, { id: "owner" }]
const DEFAULTS = { sort: { id: "due", desc: false } }

function setup(initial = "", store?: ViewStore, extra: Partial<UseViewStateOptions> = {}) {
  const address = memoryAddress(initial)
  const views = store ?? createLocalViewStore("views", { storage: memoryStorage(), seed: [RUSH] })
  const hook = renderHook(() => useViewState({ store: views, builtIn: BUILT_IN, fields: FIELDS, address, defaults: DEFAULTS, lang: "en", ...extra }))
  return { address, hook, store: views }
}

afterEach(() => {
  vi.restoreAllMocks()
  document.documentElement.lang = "fr-CA"
})

describe("useViewState", () => {
  it("opens on the default view, clean, and reads a view and its snapshot from the address", async () => {
    const { hook } = setup()
    await waitFor(() => expect(hook.result.current.ready).toBe(true))
    expect(hook.result.current.view.id).toBe("all")
    expect(hook.result.current.dirty).toBe(false)
    expect(hook.result.current.views.map((v) => v.id)).toEqual(["all", "mine", "rush"])

    const linked = setup("view=rush&status=hold,production")
    await waitFor(() => expect(linked.hook.result.current.view.id).toBe("rush"))
    expect(linked.hook.result.current.state.filters).toEqual([{ field: "status", op: "is", values: ["hold", "production"] }])
    expect(linked.hook.result.current.dirty).toBe(true)
  })

  it("is not dirty for the same values in another order or the default sort", async () => {
    const { hook } = setup("view=rush&status=hold&sort=due")
    await waitFor(() => expect(hook.result.current.view.id).toBe("rush"))
    expect(hook.result.current.dirty).toBe(false)
  })

  it("a change replaces the entry and writes the snapshot; changing it back cleans the address", async () => {
    const { address, hook } = setup("page=ops-queue&view=rush")
    await waitFor(() => expect(hook.result.current.view.id).toBe("rush"))
    act(() => hook.result.current.update({ group: "status" }))
    expect(address.entries).toEqual(["page=ops-queue&view=rush&status=hold&group=status"])
    expect(hook.result.current.dirty).toBe(true)
    act(() => hook.result.current.update({ group: undefined }))
    expect(address.entries).toEqual(["page=ops-queue&view=rush"])
    expect(hook.result.current.dirty).toBe(false)
  })

  it("two updates in one handler build on each other", async () => {
    const { hook } = setup()
    await waitFor(() => expect(hook.result.current.ready).toBe(true))
    act(() => {
      hook.result.current.update({ group: "status" })
      hook.result.current.update({ sort: { id: "code", desc: true } })
    })
    expect(hook.result.current.state.group).toBe("status")
    expect(hook.result.current.state.sort).toEqual({ id: "code", desc: true })
  })

  it("a view switch pushes; the unsaved change of the view left is kept for the page's life", async () => {
    const { address, hook } = setup("view=rush")
    await waitFor(() => expect(hook.result.current.view.id).toBe("rush"))
    act(() => hook.result.current.update({ q: "caps" }))
    act(() => hook.result.current.select("mine"))
    expect(address.entries).toEqual(["view=rush&status=hold&q=caps", "view=mine"])
    expect(hook.result.current.dirty).toBe(false)
    expect([...hook.result.current.dirtyIds]).toEqual(["rush"])
    act(() => hook.result.current.select("rush"))
    expect(hook.result.current.state.q).toBe("caps")
    expect(hook.result.current.dirty).toBe(true)
  })

  it("Back reads the address again", async () => {
    const { address, hook } = setup("view=all")
    await waitFor(() => expect(hook.result.current.ready).toBe(true))
    act(() => hook.result.current.select("mine"))
    expect(hook.result.current.view.id).toBe("mine")
    act(() => address.back())
    expect(hook.result.current.view.id).toBe("all")
  })

  it("save stores the working state into the view and leaves it clean", async () => {
    const { address, hook, store } = setup("view=rush")
    await waitFor(() => expect(hook.result.current.view.id).toBe("rush"))
    act(() => hook.result.current.update({ group: "status" }))
    await act(async () => {
      expect(await hook.result.current.save()).toBe(true)
    })
    expect(hook.result.current.dirty).toBe(false)
    expect(address.read().toString()).toBe("view=rush")
    expect((await store.list()).find((v) => v.id === "rush")?.state.group).toBe("status")
  })

  it("a built-in view is only saved as new; save as new pushes the new view and leaves the first as saved", async () => {
    const { address, hook } = setup("view=mine")
    await waitFor(() => expect(hook.result.current.ready).toBe(true))
    act(() => hook.result.current.update({ group: "status" }))
    await act(async () => {
      expect(await hook.result.current.save()).toBe(false)
    })
    let created: SavedView | null = null
    await act(async () => {
      created = await hook.result.current.saveAsNew("Mine by status")
    })
    expect(created).toMatchObject({ id: "mine-by-status", scope: "personal" })
    expect(hook.result.current.view.id).toBe("mine-by-status")
    expect(hook.result.current.dirty).toBe(false)
    expect(address.entries.at(-1)).toBe("view=mine-by-status")
    expect(hook.result.current.dirtyIds.has("mine")).toBe(false)
  })

  it("discard drops the change", async () => {
    const { address, hook } = setup("view=rush&status=hold,done")
    await waitFor(() => expect(hook.result.current.view.id).toBe("rush"))
    expect(hook.result.current.dirty).toBe(true)
    act(() => hook.result.current.discard())
    expect(hook.result.current.dirty).toBe(false)
    expect(address.read().toString()).toBe("view=rush")
  })

  it("a store that fails shows an error toast and the view stays dirty", async () => {
    const error = vi.spyOn(toast, "error").mockImplementation(() => "id")
    const failing: ViewStore = {
      list: async () => [RUSH],
      save: async () => {
        throw new Error("offline")
      },
      remove: async () => undefined,
    }
    const { hook } = setup("view=rush", failing)
    await waitFor(() => expect(hook.result.current.view.id).toBe("rush"))
    act(() => hook.result.current.update({ group: "status" }))
    await act(async () => {
      expect(await hook.result.current.save()).toBe(false)
    })
    expect(error).toHaveBeenCalledWith("The view “Rush” was not saved")
    expect(hook.result.current.dirty).toBe(true)
  })

  it("rename, duplicate, set as default and remove", async () => {
    const { hook, store } = setup("view=rush")
    await waitFor(() => expect(hook.result.current.view.id).toBe("rush"))
    await act(async () => {
      await hook.result.current.rename("rush", "Rush orders")
    })
    expect(hook.result.current.view.name).toBe("Rush orders")
    await act(async () => {
      await hook.result.current.duplicate("rush")
    })
    expect(hook.result.current.view).toMatchObject({ id: "rush-orders-copy", name: "Rush orders copy" })
    await act(async () => {
      await hook.result.current.setDefault("rush")
    })
    expect(hook.result.current.defaultId).toBe("rush")
    expect(await store.getDefault?.()).toBe("rush")
    await act(async () => {
      await hook.result.current.remove("rush")
    })
    expect(hook.result.current.views.map((v) => v.id)).toEqual(["all", "mine", "rush-orders-copy"])
    expect(hook.result.current.defaultId).toBe("all")
  })

  it("Set as default on a built-in view keeps the person's display for it, never its filters", async () => {
    const { hook } = setup("view=mine")
    await waitFor(() => expect(hook.result.current.ready).toBe(true))
    act(() => hook.result.current.update((state) => ({ ...state, group: "status", filters: [] })))
    expect(hook.result.current.displayDirty).toBe(true)
    await act(async () => {
      await hook.result.current.saveDisplay()
    })
    expect(hook.result.current.view.state.group).toBe("status")
    expect(hook.result.current.view.state.filters).toEqual(BUILT_IN[1].state.filters)
    expect(hook.result.current.displayDirty).toBe(false)
    expect(hook.result.current.dirty).toBe(true)
  })
})

function Tabs({ initial = "", store }: { initial?: string; store?: ViewStore }) {
  const [address] = React.useState(() => memoryAddress(initial))
  const [views] = React.useState(() => store ?? createLocalViewStore("views", { storage: memoryStorage(), seed: [RUSH] }))
  const state = useViewState({ store: views, builtIn: BUILT_IN, fields: FIELDS, address, defaults: DEFAULTS })
  return <ViewTabs views={state} />
}

describe("ViewTabs", () => {
  // v5.2.0 (P-09): at 375 the views were cut mid-word with nothing saying more follow. The nav marks
  // the end that hides views (overflow-edges.ts), and that end fades over 2rem.
  it("fades the end of its nav while views are hidden past it", async () => {
    document.documentElement.lang = "en"
    const width = vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.dataset.slot === "view-tabs-nav" ? 480 : 0
    })
    const client = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.dataset.slot === "view-tabs-nav" ? 240 : 0
    })
    render(<Tabs />)
    const nav = await screen.findByRole("navigation", { name: "Views" })
    await waitFor(() => expect(nav).toHaveAttribute("data-overflow-end"))
    expect(nav).not.toHaveAttribute("data-overflow-start")
    expect(nav.className).toMatch(/data-\[overflow-end\]:\[mask-image:linear-gradient\(to_right,black_calc\(100%-var\(--space-8\)\),transparent\)\]/)
    expect(nav.className).toMatch(/data-\[overflow-start\]:\[mask-image:/)
    width.mockRestore()
    client.mockRestore()
  })

  it("is a nav of links, the active one aria-current, each with its own address", async () => {
    document.documentElement.lang = "en"
    render(<Tabs initial="page=ops-queue&view=rush" />)
    const nav = await screen.findByRole("navigation", { name: "Views" })
    await waitFor(() => expect(within(nav).getByRole("link", { name: "Rush" })).toHaveAttribute("aria-current", "page"))
    expect(within(nav).getByRole("link", { name: "Mine" })).toHaveAttribute("href", "?page=ops-queue&view=mine")
    await userEvent.click(within(nav).getByRole("link", { name: "Mine" }))
    expect(within(nav).getByRole("link", { name: "Mine" })).toHaveAttribute("aria-current", "page")
  })

  it("a dirty view shows the dot with hidden words and one Save view", async () => {
    document.documentElement.lang = "en"
    render(<Tabs initial="view=rush&status=done" />)
    const link = await screen.findByRole("link", { name: "Rush, unsaved changes" })
    expect(link.querySelector('[data-slot="view-tab-dirty"]')).toHaveAttribute("aria-hidden", "true")
    await userEvent.click(screen.getByRole("button", { name: "Save view" }))
    await waitFor(() => expect(screen.queryByRole("button", { name: "Save view" })).toBeNull())
    expect(screen.getByRole("link", { name: "Rush" })).toBeInTheDocument()
  })

  it("speaks French on a French page", async () => {
    render(<Tabs initial="view=rush&status=done" />)
    expect(await screen.findByRole("navigation", { name: "Vues" })).toBeInTheDocument()
    expect(await screen.findByRole("link", { name: "Rush, modifications non enregistrées" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Enregistrer la vue" })).toBeInTheDocument()
  })

  it("the view menu acts on the active view, and Delete asks first", async () => {
    document.documentElement.lang = "en"
    const store = createLocalViewStore("views", { storage: memoryStorage(), seed: [RUSH] })
    const remove = vi.spyOn(store, "remove")
    render(<Tabs initial="view=rush&status=done" store={store} />)
    await screen.findByRole("link", { name: "Rush, unsaved changes" })
    await userEvent.click(screen.getByRole("button", { name: "View options" }))
    const menu = await screen.findByRole("menu")
    expect(within(menu).getAllByRole("menuitem").map((item) => item.textContent)).toEqual([
      "Save as new view",
      "Discard changes",
      "Rename",
      "Duplicate",
      "Set as default",
      "Delete",
    ])
    await userEvent.click(within(menu).getByRole("menuitem", { name: "Delete" }))
    const confirm = await screen.findByRole("alertdialog", { name: "Delete the view Rush" })
    expect(remove).not.toHaveBeenCalled()
    await userEvent.click(within(confirm).getByRole("button", { name: "Delete the view Rush" }))
    await waitFor(() => expect(remove).toHaveBeenCalledWith("rush"))
    await waitFor(() => expect(screen.queryByRole("link", { name: /Rush/ })).toBeNull())
    expect(screen.getByRole("link", { name: "All jobs" })).toHaveAttribute("aria-current", "page")
  })

  it("a built-in view's menu has no Rename or Delete; + names a new view", async () => {
    document.documentElement.lang = "en"
    render(<Tabs initial="view=mine&status=done" />)
    await screen.findByRole("link", { name: "Mine, unsaved changes" })
    await userEvent.click(screen.getByRole("button", { name: "View options" }))
    const menu = await screen.findByRole("menu")
    expect(within(menu).queryByRole("menuitem", { name: "Rename" })).toBeNull()
    expect(within(menu).queryByRole("menuitem", { name: "Delete" })).toBeNull()
    await userEvent.keyboard("{Escape}")
    await userEvent.click(screen.getByRole("button", { name: "New view" }))
    const name = await screen.findByRole("textbox", { name: "View name" })
    await userEvent.type(name, "Done by Maya{Enter}")
    await waitFor(() => expect(screen.getByRole("link", { name: "Done by Maya" })).toHaveAttribute("aria-current", "page"))
  })
})
