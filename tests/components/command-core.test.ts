import { describe, expect, it, vi } from "vitest"

import {
  buildSections,
  COMMAND_WORDS,
  commandLanguage,
  countRows,
  createCollator,
  createLocalRecentStore,
  createSourceRunner,
  findMatch,
  MAX_ROWS,
  memoryRecentStore,
  pushRecent,
  rankItems,
  RECENT_KEY,
  scoreItem,
  type CommandItem,
  type SourceState,
} from "@/components/ui/command-core"

// W3-30 (D-94 proposed): the command menu's model, with no React.

const words = COMMAND_WORDS.en
const item = (id: string, label: string, group = "goto", extra: Partial<CommandItem> = {}): CommandItem => ({ id, label, group, ...extra })

describe("command-core: the filter", () => {
  const collator = createCollator("fr")

  it("ignores accents and case, as Base UI's useFilter does", () => {
    expect(findMatch("Étiquette de boîte", "etiquette", collator)).toBe("start")
    expect(findMatch("Étiquette de boîte", "BOITE", collator)).toBe("start")
    expect(findMatch("Créer une commande", "creer", collator)).toBe("start")
    expect(findMatch("Brodé", "brode", collator)).toBe("start")
    expect(findMatch("Job queue", "xyz", collator)).toBeNull()
  })

  it("tells a match that starts a word from one inside a word", () => {
    expect(findMatch("Change status", "stat", collator)).toBe("start")
    expect(findMatch("Change status", "tatu", collator)).toBe("inside")
    expect(findMatch("J-2418", "2418", collator)).toBe("start")
  })

  it("ranks a word start above a substring, and the label above the keywords", () => {
    const items = [
      item("a", "Restart the press"), // "art" inside a word of the label
      item("b", "Copy link", "context", { keywords: ["art", "artwork"] }), // "art" starts a keyword
      item("c", "Artwork proofs"), // "art" starts the label
    ]
    expect(rankItems(items, "art", collator).map((entry) => entry.id)).toEqual(["c", "a", "b"])
    expect(scoreItem(items[2], "art", collator)).toBeGreaterThan(scoreItem(items[0], "art", collator))
    expect(scoreItem(items[0], "art", collator)).toBeGreaterThan(scoreItem(items[1], "art", collator))
  })

  it("needs every word of the query, in any order, and keeps the given order on a tie", () => {
    const items = [item("a", "Production table"), item("b", "Job queue"), item("c", "Project record"), item("d", "Table of jobs")]
    expect(rankItems(items, "table prod", collator).map((entry) => entry.id)).toEqual(["a"])
    expect(rankItems(items, "pro", collator).map((entry) => entry.id)).toEqual(["a", "c"])
    expect(rankItems(items, "", collator).map((entry) => entry.id)).toEqual(["a", "b", "c", "d"])
  })

  it("finds an item by a keyword in the other language", () => {
    const items = [item("queue", "Job queue", "goto", { keywords: ["file des travaux"] })]
    expect(rankItems(items, "travaux", collator).map((entry) => entry.id)).toEqual(["queue"])
  })
})

describe("command-core: the sections", () => {
  const items = [
    item("goto-queue", "Job queue"),
    item("goto-table", "Production table"),
    item("new-job", "New job", "create"),
    item("export", "Export the month", "reports"),
  ]
  const context = { label: "J-2418", items: [item("open", "Open", "context"), item("archive", "Archive", "context")] }

  it("orders Recent, the context, Go to, Create, then the product's groups by their order", () => {
    const sections = buildSections({ items, query: "", context, recent: ["new-job"], words, groups: [{ id: "reports", label: "Reports", order: 10 }] })
    expect(sections.map((section) => section.id)).toEqual(["recent", "context", "goto", "create", "reports"])
    expect(sections.map((section) => section.label)).toEqual(["Recent", "Actions for J-2418", "Go to", "Create", "Reports"])
    expect(sections[0].items.map((row) => row.key)).toEqual(["recent:new-job"])
  })

  it("shows Recent only while the query is empty, and only ids still registered", () => {
    expect(buildSections({ items, query: "job", recent: ["new-job"], words }).map((section) => section.id)).toEqual(["goto", "create"])
    const sections = buildSections({ items, query: "", recent: ["gone", "goto-table"], words })
    expect(sections[0].items.map((row) => row.item.id)).toEqual(["goto-table"])
  })

  it("hides an empty group and filters the context with the rest", () => {
    const sections = buildSections({ items, query: "arch", context, words })
    expect(sections.map((section) => section.id)).toEqual(["context"])
    expect(buildSections({ items, query: "zzz", context, words })).toEqual([])
  })

  it("leaves out a dropped context, and shows at most 50 rows", () => {
    expect(buildSections({ items, query: "", context: null, words }).some((section) => section.id === "context")).toBe(false)
    const many = Array.from({ length: 80 }, (_, index) => item(`i${index}`, `Item ${index}`))
    expect(countRows(buildSections({ items: many, query: "", words }))).toBe(MAX_ROWS)
  })

  it("adds the sources' results to their group", () => {
    const sections = buildSections({ items, query: "2418", words, found: [item("job-2418", "J-2418 · 24 caps", "jobs")], groups: [{ id: "jobs", label: "Jobs", order: 5 }] })
    expect(sections.map((section) => section.id)).toEqual(["jobs"])
  })

  it("keeps a source's results in the server's order, even those it matched on another field (Δ-257)", () => {
    const found = [item("ECH-4003", "Check the heat press temperature log", "echelon"), item("ECH-9", "Commander le film DTF", "echelon")]
    const sections = buildSections({ items: [], query: "chandails de hockey", words, found, groups: [{ id: "echelon", label: "ECHELON", order: 5 }] })
    expect(sections.map((section) => section.items.map((row) => row.item.id))).toEqual([["ECH-4003", "ECH-9"]])
  })

  it("ranks a group's registered items first, then lists its found results; still at most 50 rows (Δ-257)", () => {
    const registered = [item("J-9", "J-9 Tuques", "jobs"), item("J-2418", "J-2418 Casquettes", "jobs")]
    const found = Array.from({ length: 60 }, (_, index) => item(`found-${index}`, `Commande ${index}`, "jobs"))
    const sections = buildSections({ items: registered, query: "2418", words, found, groups: [{ id: "jobs", label: "Jobs", order: 5 }] })
    expect(sections.map((section) => section.id)).toEqual(["jobs"])
    const ids = sections[0].items.map((row) => row.item.id)
    expect(ids).toEqual(["J-2418", ...Array.from({ length: 49 }, (_, index) => `found-${index}`)])
    expect(countRows(sections)).toBe(50)
  })

  it("speaks French on a French page", () => {
    document.documentElement.lang = "fr-CA"
    expect(commandLanguage()).toBe("fr")
    expect(COMMAND_WORDS.fr.context("3 travaux")).toBe("Actions pour 3 travaux")
    expect(COMMAND_WORDS.fr.count(12)).toBe("12 résultats")
    document.documentElement.lang = "en"
    expect(commandLanguage()).toBe("en")
  })
})

describe("command-core: Recent", () => {
  it("puts the newest first and keeps the last 5", () => {
    let ids: string[] = []
    for (const id of ["a", "b", "c", "d", "e", "f", "c"]) ids = pushRecent(ids, id)
    expect(ids).toEqual(["c", "f", "e", "d", "b"])
  })

  it("stores the ids in localStorage under ud-command-recent", () => {
    localStorage.removeItem(RECENT_KEY)
    const store = createLocalRecentStore()
    expect(store.read()).toEqual([])
    store.write(["a", "b"])
    expect(JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]")).toEqual(["a", "b"])
    expect(createLocalRecentStore().read()).toEqual(["a", "b"])
    localStorage.setItem(RECENT_KEY, "not json")
    expect(createLocalRecentStore().read()).toEqual([])
  })

  it("keeps nothing when the storage throws", () => {
    const broken = { getItem: () => { throw new Error("denied") }, setItem: () => { throw new Error("denied") } }
    const store = createLocalRecentStore(RECENT_KEY, broken)
    expect(() => store.write(["a"])).not.toThrow()
    expect(store.read()).toEqual([])
    const memory = memoryRecentStore(["x"])
    memory.write(["y"])
    expect(memory.read()).toEqual(["y"])
  })
})

describe("command-core: sources", () => {
  it("waits 150ms after the last change and aborts the search before it", async () => {
    vi.useFakeTimers()
    const signals: AbortSignal[] = []
    const search = vi.fn((query: string, signal: AbortSignal) => {
      signals.push(signal)
      return new Promise<CommandItem[]>((resolve) => setTimeout(() => resolve([item(`job-${query}`, `Job ${query}`, "")]), 100))
    })
    const states: SourceState[] = []
    const runner = createSourceRunner({ sources: [{ group: "jobs", search }], onChange: (state) => states.push(state) })
    runner.run("24")
    vi.advanceTimersByTime(100)
    runner.run("241")
    vi.advanceTimersByTime(149)
    expect(search).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(search).toHaveBeenCalledTimes(1)
    expect(search.mock.calls[0][0]).toBe("241")
    runner.run("2418")
    expect(signals[0].aborted).toBe(true)
    vi.advanceTimersByTime(150)
    await vi.advanceTimersByTimeAsync(100)
    const last = states[states.length - 1]
    expect(last.status).toBe("done")
    expect(last.query).toBe("2418")
    expect(last.items.map((entry) => [entry.id, entry.group])).toEqual([["job-2418", "jobs"]])
    // The aborted search never reported.
    expect(states.some((state) => state.status === "done" && state.query === "241")).toBe(false)
    vi.useRealTimers()
  })

  it("turns failed on a rejection, and retry runs the last query at once", async () => {
    vi.useFakeTimers()
    let fail = true
    const search = vi.fn(() => (fail ? Promise.reject(new Error("offline")) : Promise.resolve([item("j", "Job", "jobs")])))
    const states: SourceState[] = []
    const runner = createSourceRunner({ sources: [{ group: "jobs", search }], onChange: (state) => states.push(state) })
    runner.run("job")
    await vi.advanceTimersByTimeAsync(150)
    expect(states[states.length - 1].status).toBe("failed")
    fail = false
    runner.retry()
    await vi.advanceTimersByTimeAsync(0)
    expect(states[states.length - 1].status).toBe("done")
    runner.run("")
    expect(states[states.length - 1].status).toBe("idle")
    vi.useRealTimers()
  })
})
