import { describe, expect, it } from "vitest"

import {
  createLocalViewStore,
  formatQuery,
  isSameView,
  memoryAddress,
  normaliseView,
  readViewParams,
  viewIdFor,
  viewParamNames,
  writeViewParams,
  type SavedView,
} from "@/components/ui/saved-views-core"

// Saved views' model and address (W3-26, D-91 proposed): normalise and isSameView, the snapshot in the
// address (only the view's own params, the others kept), the empty-search marker, the local store and
// one that fails.

const names = viewParamNames([{ id: "status" }, { id: "owner", param: "who" }])

function memoryStorage(fail = false): Storage {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => void data.delete(key),
    setItem: (key, value) => {
      if (fail) throw new Error("QuotaExceededError")
      data.set(key, value)
    },
  }
}

describe("normaliseView and isSameView", () => {
  it("sorts values and filters, drops empty filters, a blank search and switches that are off", () => {
    expect(
      normaliseView({
        filters: [
          { field: "status", op: "is", values: ["production", "hold", "hold"] },
          { field: "method", op: "is", values: [] },
          { field: "owner", op: "is-not", values: ["Théo"] },
        ],
        q: "  ",
        options: { completed: false, archived: true },
        columns: ["total", "code"],
      }),
    ).toEqual({
      filters: [
        { field: "owner", op: "is-not", values: ["Théo"] },
        { field: "status", op: "is", values: ["hold", "production"] },
      ],
      columns: ["code", "total"],
      options: { archived: true },
    })
  })

  it("drops the page's default sort, so choosing it again is not a change", () => {
    const defaults = { sort: { id: "due", desc: false } }
    expect(isSameView({ filters: [], sort: { id: "due", desc: false } }, { filters: [] }, defaults)).toBe(true)
    expect(isSameView({ filters: [], sort: { id: "due", desc: true } }, { filters: [] }, defaults)).toBe(false)
    expect(isSameView({ filters: [{ field: "s", op: "is", values: ["b", "a"] }] }, { filters: [{ field: "s", op: "is", values: ["a", "b"] }] })).toBe(true)
  })

  it("makes a readable, unique id from a name", () => {
    expect(viewIdFor("Rush, cette semaine", [])).toBe("rush-cette-semaine")
    expect(viewIdFor("Mine", ["mine", "mine-2"])).toBe("mine-3")
    expect(viewIdFor("!!!", [])).toBe("view")
  })
})

describe("the address", () => {
  it("reads no state while only the view is named: the view's own applies", () => {
    expect(readViewParams(new URLSearchParams("page=ops-queue&view=mine"), names)).toEqual({ view: "mine", state: null })
  })

  it("reads each param: is, is not, search, sort both ways, group, columns, switches", () => {
    const { view, state } = readViewParams(new URLSearchParams("view=mine&status=hold,production&who=!Théo&q=caps&sort=-due&group=status&cols=code,client&opts=completed"), names)
    expect(view).toBe("mine")
    expect(state).toEqual({
      filters: [
        { field: "status", op: "is", values: ["hold", "production"] },
        { field: "owner", op: "is-not", values: ["Théo"] },
      ],
      q: "caps",
      sort: { id: "due", desc: true },
      group: "status",
      columns: ["code", "client"],
      options: { completed: true },
    })
  })

  it("writes only its own params and keeps the others in their order", () => {
    const params = writeViewParams(new URLSearchParams("page=ops-queue&theme=dark&status=old&view=old"), names, "mine", {
      filters: [{ field: "owner", op: "is", values: ["Maya"] }],
      sort: { id: "due", desc: true },
    })
    expect(formatQuery(params)).toBe("?page=ops-queue&theme=dark&view=mine&who=Maya&sort=-due")
  })

  it("marks a snapshot that holds nothing with an empty search, so a reload does not read the clean view", () => {
    const params = writeViewParams(new URLSearchParams("view=mine"), names, "mine", { filters: [] })
    expect(formatQuery(params)).toBe("?view=mine&q=")
    expect(readViewParams(params, names).state).toEqual({ filters: [] })
  })

  it("keeps the separators readable in the query", () => {
    expect(formatQuery(new URLSearchParams([["status", "hold,production"], ["q", "a b&c"]]))).toBe("?status=hold,production&q=a%20b%26c")
  })

  it("a memory address pushes and goes back", () => {
    const address = memoryAddress("view=all")
    let heard = 0
    address.subscribe(() => (heard += 1))
    address.write(new URLSearchParams("view=mine"), "push")
    address.write(new URLSearchParams("view=mine&q=x"), "replace")
    expect(address.entries()).toEqual(["view=all", "view=mine&q=x"])
    address.back()
    expect(address.read().get("view")).toBe("all")
    expect(heard).toBe(1)
  })
})

describe("createLocalViewStore", () => {
  const view: SavedView = { id: "rush", name: "Rush", scope: "personal", state: { filters: [{ field: "status", op: "is", values: ["b", "a"] }] } }

  it("starts from its seed, saves normalised, replaces by id, removes and keeps the default", async () => {
    const store = createLocalViewStore("views", { storage: memoryStorage(), seed: [{ ...view, id: "seed", name: "Seed" }] })
    expect((await store.list()).map((v) => v.id)).toEqual(["seed"])
    const saved = await store.save(view)
    expect(saved.state.filters[0].values).toEqual(["a", "b"])
    await store.save({ ...view, name: "Rush, renamed" })
    expect((await store.list()).map((v) => v.name)).toEqual(["Seed", "Rush, renamed"])
    await store.remove("seed")
    expect((await store.list()).map((v) => v.id)).toEqual(["rush"])
    expect(await store.getDefault?.()).toBeNull()
    await store.setDefault?.("rush")
    expect(await store.getDefault?.()).toBe("rush")
  })

  it("rejects when the storage throws (private mode, quota)", async () => {
    const store = createLocalViewStore("views", { storage: memoryStorage(true) })
    await expect(store.save(view)).rejects.toThrow("QuotaExceededError")
  })
})
