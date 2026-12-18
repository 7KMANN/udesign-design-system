import { afterEach, describe, expect, it, vi } from "vitest"

import {
  browserAddress,
  createAddressState,
  formatFilterParam,
  matchesFilters,
  memoryAddress,
  normalizeFilters,
  ownParams,
  parseFilterParam,
  parseSort,
  readViewState,
  sameViewState,
  toQueryString,
  writeModeFor,
  writeViewState,
  type ViewStateConfig,
} from "@/components/ui/view-state"

// view-state.ts (W3-16, D-90 proposed): a list's view in the address. Each param, only the list's own
// params, every other param kept, replace for a filter, the search, the sort or a display change, push
// for a view switch, and Back and Forward read again. The browser round trip (reload, Back) is
// measured in tests/e2e/filters-and-views.spec.ts.

const CONFIG: ViewStateConfig = {
  fields: [
    { id: "status", label: "Statut", kind: "enum", options: [] },
    { id: "owner", label: "Responsable", kind: "person", options: [], param: "who" },
  ],
}
const params = (query: string) => new URLSearchParams(query)

describe("the params (W3-16)", () => {
  it("reads several values as one is filter and a leading ! as is not", () => {
    expect(parseFilterParam("status", "hold,production")).toEqual({ field: "status", op: "is", values: ["hold", "production"] })
    expect(parseFilterParam("status", "!done")).toEqual({ field: "status", op: "is-not", values: ["done"] })
    expect(parseFilterParam("status", "")).toBeNull()
    expect(parseFilterParam("status", "!")).toBeNull()
    expect(parseFilterParam("status", null)).toBeNull()
  })

  it("escapes a comma, a percent sign and a leading ! inside a value, and reads them back", () => {
    const filter = { field: "status", op: "is" as const, values: ["a,b", "!c", "50%"] }
    const raw = formatFilterParam(filter)
    expect(raw).toBe("a%2Cb,%21c,50%25")
    expect(parseFilterParam("status", raw)).toEqual(filter)
    // A value someone typed by hand that is not valid escaping is kept as written.
    expect(parseFilterParam("status", "50%")?.values).toEqual(["50%"])
  })

  it("reads the sort ascending or descending", () => {
    expect(parseSort("due")).toEqual({ id: "due", desc: false })
    expect(parseSort("-due")).toEqual({ id: "due", desc: true })
    expect(parseSort("-")).toBeUndefined()
    expect(parseSort(null)).toBeUndefined()
  })

  it("reads every param of the list", () => {
    const state = readViewState(params("status=hold,production&who=!maya&q=casquette&sort=-due&group=status&cols=code,due&view=urgent&page=3"), CONFIG)
    expect(state).toEqual({
      filters: [
        { field: "status", op: "is", values: ["hold", "production"] },
        { field: "owner", op: "is-not", values: ["maya"] },
      ],
      q: "casquette",
      sort: { id: "due", desc: true },
      group: "status",
      columns: ["code", "due"],
      view: "urgent",
      page: 3,
    })
  })

  it("reads the page number under the name the page gives it", () => {
    const config = { ...CONFIG, params: { page: "pg" } }
    expect(readViewState(params("page=ops-queue&pg=2"), config).page).toBe(2)
    expect(readViewState(params("page=ops-queue"), config).page).toBeUndefined()
    expect(ownParams(config)).toContain("pg")
    expect(ownParams(config)).not.toContain("page")
    expect(readViewState(params("pg=1"), config).page).toBeUndefined()
    expect(readViewState(params("pg=x"), config).page).toBeUndefined()
  })

  it("owns page by default, so an app that routes by page names the list's page param", () => {
    const next = writeViewState(params("page=ops-queue&q=x"), { filters: [], q: "x" }, CONFIG)
    expect(next.toString()).toBe("q=x")
  })

  it("reads only its own params", () => {
    const state = readViewState(params("design=operations&theme=dark&method=DTF&status=ready"), CONFIG)
    expect(state).toEqual({ filters: [{ field: "status", op: "is", values: ["ready"] }] })
  })

  it("readViewState keeps a single field's first value and is (filter-chip-single, Δ-281)", () => {
    // A server read that takes one value and cannot negate: an address written by hand or by an older
    // link keeps the first value, and "is not" is dropped.
    const single: ViewStateConfig = { fields: [{ id: "status", single: true }, { id: "owner", param: "who" }] }
    expect(readViewState(params("status=!paye,non-paye&who=!maya,jules"), single)).toEqual({
      filters: [
        { field: "status", op: "is", values: ["paye"] },
        { field: "owner", op: "is-not", values: ["maya", "jules"] },
      ],
    })
    expect(readViewState(params("status=paye"), single).filters).toEqual([{ field: "status", op: "is", values: ["paye"] }])
    expect(readViewState(params("status=!"), single).filters).toEqual([])
  })
})

describe("writing (W3-16)", () => {
  it("keeps every other param and its place, and rewrites its own where they were", () => {
    const before = params("page=ops-queue&status=ready&design=operations&q=old")
    const next = writeViewState(before, { filters: [{ field: "status", op: "is-not", values: ["done"] }], q: "casquette" }, { ...CONFIG, params: { page: "pg" } })
    expect(next.toString()).toBe("page=ops-queue&status=%21done&design=operations&q=casquette")
    expect(toQueryString(next)).toBe("?page=ops-queue&status=!done&design=operations&q=casquette")
    // The input is left alone.
    expect(before.get("q")).toBe("old")
  })

  it("adds new params at the end, in a fixed order, and drops the empty and the default ones", () => {
    const config = { ...CONFIG, params: { page: "pg" }, defaults: { sort: { id: "due", desc: false }, group: "none" } }
    const next = writeViewState(
      params("page=ops-table"),
      {
        filters: [
          { field: "owner", op: "is", values: ["maya", "léo"] },
          { field: "status", op: "is", values: [] },
        ],
        q: "  ",
        sort: { id: "due", desc: false },
        group: "none",
        view: "mine",
        page: 1,
      },
      config,
    )
    expect(toQueryString(next)).toBe("?page=ops-table&view=mine&who=maya,l%C3%A9o")
    const later = writeViewState(next, { filters: [], sort: { id: "due", desc: true }, columns: ["code"], page: 4 }, config)
    expect(toQueryString(later)).toBe("?page=ops-table&sort=-due&cols=code&pg=4")
  })

  it("keeps the commas readable and reads the same back", () => {
    const next = writeViewState(params(""), { filters: [{ field: "status", op: "is", values: ["hold", "a,b"] }] }, CONFIG)
    const query = toQueryString(next)
    expect(query).toBe("?status=hold,a%252Cb")
    expect(readViewState(new URLSearchParams(query), CONFIG).filters[0].values).toEqual(["hold", "a,b"])
  })

  it("pushes for a view switch and replaces for everything else", () => {
    expect(writeModeFor({ filters: [] }, { filters: [], view: "urgent" })).toBe("push")
    expect(writeModeFor({ filters: [], view: "urgent" }, { filters: [] })).toBe("push")
    expect(writeModeFor({ filters: [], view: "urgent" }, { filters: [{ field: "status", op: "is", values: ["ready"] }], view: "urgent" })).toBe("replace")
    expect(writeModeFor({ filters: [] }, { filters: [], q: "x", sort: { id: "due", desc: true }, group: "status" })).toBe("replace")
  })
})

describe("comparing and matching (W3-16)", () => {
  it("compares two states after sorting values and dropping empty filters and the default sort", () => {
    const a = { filters: [{ field: "status", op: "is" as const, values: ["ready", "hold"] }, { field: "owner", op: "is" as const, values: [] }] }
    const b = { filters: [{ field: "status", op: "is" as const, values: ["hold", "ready"] }], sort: { id: "due", desc: false } }
    expect(sameViewState(a, b, { sort: { id: "due", desc: false } })).toBe(true)
    expect(sameViewState(a, { ...b, q: "x" })).toBe(false)
    expect(normalizeFilters(a.filters)).toEqual([{ field: "status", op: "is", values: ["hold", "ready"] }])
  })

  it("matches a row on any of its values, and is not on none of them", () => {
    const row = { status: "production", methods: ["Embroidery", "DTF"] }
    const valuesOf = (r: typeof row, field: string) => (field === "status" ? [r.status] : r.methods)
    expect(matchesFilters(row, [{ field: "method", op: "is", values: ["DTF"] }], valuesOf)).toBe(true)
    expect(matchesFilters(row, [{ field: "method", op: "is-not", values: ["DTF"] }], valuesOf)).toBe(false)
    expect(matchesFilters(row, [{ field: "status", op: "is-not", values: ["done"] }, { field: "method", op: "is", values: ["Patch"] }], valuesOf)).toBe(false)
    expect(matchesFilters(row, [{ field: "status", op: "is", values: [] }], valuesOf)).toBe(true)
  })
})

describe("the address store (W3-16)", () => {
  it("gives the same object until its own params change, and picks replace or push", () => {
    const address = memoryAddress("?page=ops-queue&status=ready")
    const store = createAddressState(address, { ...CONFIG, params: { page: "pg" } })
    const first = store.read()
    expect(store.read()).toBe(first)
    const listener = vi.fn()
    store.subscribe(listener)
    store.write({ ...first, q: "casquette" })
    expect(address.entries).toEqual(["page=ops-queue&status=ready&q=casquette"])
    expect(listener).toHaveBeenCalledTimes(1)
    expect(store.read()).not.toBe(first)
    expect(store.read().q).toBe("casquette")
    store.write({ ...store.read(), view: "urgent" })
    expect(address.entries).toEqual(["page=ops-queue&status=ready&q=casquette", "page=ops-queue&status=ready&q=casquette&view=urgent"])
    // A param that is not the list's changes nothing the store gives.
    const kept = store.read()
    address.entries[address.entries.length - 1] += "&theme=dark"
    expect(store.read()).toBe(kept)
  })
})

describe("the browser's address (W3-16)", () => {
  afterEach(() => window.history.replaceState(null, "", "/"))

  it("replaces for a filter, pushes for a view, keeps the page's own params, and reads again on Back and Forward", async () => {
    window.history.replaceState(null, "", "/?page=ops-queue&design=operations")
    const store = createAddressState(browserAddress(), { ...CONFIG, params: { page: "pg" } })
    const length = window.history.length
    store.write({ filters: [{ field: "status", op: "is", values: ["hold", "production"] }] })
    expect(window.location.search).toBe("?page=ops-queue&design=operations&status=hold,production")
    expect(window.history.length).toBe(length)
    store.write({ ...store.read(), view: "urgent" })
    expect(window.location.search).toBe("?page=ops-queue&design=operations&status=hold,production&view=urgent")
    expect(window.history.length).toBe(length + 1)
    // Writing the same state again leaves the history alone.
    store.write(store.read(), "push")
    expect(window.history.length).toBe(length + 1)

    const changed = vi.fn()
    store.subscribe(changed)
    const back = new Promise((resolve) => window.addEventListener("popstate", resolve, { once: true }))
    window.history.back()
    await back
    expect(changed).toHaveBeenCalled()
    expect(store.read().view).toBeUndefined()
    expect(store.read().filters).toEqual([{ field: "status", op: "is", values: ["hold", "production"] }])
    const forward = new Promise((resolve) => window.addEventListener("popstate", resolve, { once: true }))
    window.history.forward()
    await forward
    expect(store.read().view).toBe("urgent")
  })
})
