import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { SUGGEST_DELAY, createSuggestRunner, type Suggestion, type SuggestState } from "@/components/ui/autocomplete-core"

// v5.1.0 slice C (autocomplete, Δ-270): the runner behind Autocomplete, with no React. It asks the
// server 150ms after the last key, aborts the request before it, and never lets an older answer
// show after a newer one (the plan's Review Focus 2).

interface Call {
  text: string
  signal: AbortSignal
  resolve: (items: readonly Suggestion[]) => void
  reject: (error: unknown) => void
}

function fakeServer() {
  const calls: Call[] = []
  const suggest = vi.fn((text: string, signal: AbortSignal) => {
    return new Promise<readonly Suggestion[]>((resolve, reject) => {
      calls.push({ text, signal, resolve, reject })
    })
  })
  return { calls, suggest }
}

const flush = () => Promise.resolve().then(() => undefined)

describe("createSuggestRunner (autocomplete, Δ-270)", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("waits 150ms after the last key and asks once", () => {
    const { calls, suggest } = fakeServer()
    const states: SuggestState[] = []
    const runner = createSuggestRunner({ suggest, onState: (state) => states.push(state), minLength: 1 })
    expect(SUGGEST_DELAY).toBe(150)
    runner.input("r")
    vi.advanceTimersByTime(50)
    runner.input("ru")
    vi.advanceTimersByTime(50)
    runner.input("rue")
    vi.advanceTimersByTime(149)
    expect(suggest).toHaveBeenCalledTimes(0)
    // The wait shows at once, for the newest text.
    expect(states.at(-1)).toEqual({ status: "loading", text: "rue" })
    vi.advanceTimersByTime(1)
    expect(suggest).toHaveBeenCalledTimes(1)
    expect(calls[0].text).toBe("rue")
    runner.dispose()
  })

  it("aborts the older request, and an older answer never shows after a newer one", async () => {
    const { calls, suggest } = fakeServer()
    const states: SuggestState[] = []
    const runner = createSuggestRunner({ suggest, onState: (state) => states.push(state) })
    runner.input("ru")
    vi.advanceTimersByTime(SUGGEST_DELAY)
    runner.input("rue")
    expect(calls[0].signal.aborted).toBe(true)
    vi.advanceTimersByTime(SUGGEST_DELAY)
    expect(calls.map((call) => call.text)).toEqual(["ru", "rue"])
    expect(calls[1].signal.aborted).toBe(false)
    // The newer answer first, then the older one, which a server that ignores the abort still sends.
    calls[1].resolve([{ value: "1", label: "rue Principale" }])
    await flush()
    calls[0].resolve([{ value: "2", label: "ruelle Verte" }])
    await flush()
    expect(states.at(-1)).toEqual({ status: "ready", text: "rue", items: [{ value: "1", label: "rue Principale" }] })
    expect(states.some((state) => state.status === "ready" && state.text === "ru")).toBe(false)
    // A failure of the aborted one never shows either.
    runner.input("rue d")
    vi.advanceTimersByTime(SUGGEST_DELAY)
    runner.input("rue de")
    calls[2].reject(new DOMException("aborted", "AbortError"))
    await flush()
    expect(states.at(-1)).toEqual({ status: "loading", text: "rue de" })
    runner.dispose()
  })

  it("under minLength it asks nothing and goes idle", () => {
    const { suggest } = fakeServer()
    const states: SuggestState[] = []
    const runner = createSuggestRunner({ suggest, onState: (state) => states.push(state) })
    runner.input("r")
    vi.advanceTimersByTime(SUGGEST_DELAY * 4)
    expect(suggest).not.toHaveBeenCalled()
    expect(states).toEqual([{ status: "idle" }])
    // Spaces do not count: "  r " is one character.
    runner.input("  r ")
    vi.advanceTimersByTime(SUGGEST_DELAY * 4)
    expect(suggest).not.toHaveBeenCalled()
    // Back under minLength after a search: the wait is dropped and nothing is asked.
    runner.input("ru")
    runner.input("r")
    vi.advanceTimersByTime(SUGGEST_DELAY * 4)
    expect(suggest).not.toHaveBeenCalled()
    expect(states.at(-1)).toEqual({ status: "idle" })
    runner.dispose()
  })

  it("a failure shows failed, and retry asks again for the same text", async () => {
    const { calls, suggest } = fakeServer()
    const states: SuggestState[] = []
    const runner = createSuggestRunner({ suggest, onState: (state) => states.push(state) })
    runner.input("rue")
    vi.advanceTimersByTime(SUGGEST_DELAY)
    calls[0].reject(new Error("offline"))
    await flush()
    expect(states.at(-1)).toEqual({ status: "failed", text: "rue" })
    runner.retry()
    // A retry asks at once, without the wait, and shows the wait again.
    expect(states.at(-1)).toEqual({ status: "loading", text: "rue" })
    expect(calls.map((call) => call.text)).toEqual(["rue", "rue"])
    calls[1].resolve([])
    await flush()
    expect(states.at(-1)).toEqual({ status: "ready", text: "rue", items: [] })
    runner.dispose()
  })

  it("a suggest that throws at once fails too, and dispose aborts and stops every state", async () => {
    const states: SuggestState[] = []
    const runner = createSuggestRunner({
      suggest: () => {
        throw new Error("bad config")
      },
      onState: (state) => states.push(state),
    })
    runner.input("rue")
    vi.advanceTimersByTime(SUGGEST_DELAY)
    await flush()
    expect(states.at(-1)).toEqual({ status: "failed", text: "rue" })

    const { calls, suggest } = fakeServer()
    const after: SuggestState[] = []
    const other = createSuggestRunner({ suggest, onState: (state) => after.push(state) })
    other.input("rue")
    vi.advanceTimersByTime(SUGGEST_DELAY)
    other.dispose()
    expect(calls[0].signal.aborted).toBe(true)
    const count = after.length
    calls[0].resolve([{ value: "1", label: "rue Principale" }])
    await flush()
    other.input("rue S")
    other.dispose()
    vi.advanceTimersByTime(SUGGEST_DELAY)
    expect(suggest).toHaveBeenCalledTimes(1)
    // dispose sent nothing more than the wait typed after it.
    expect(after.slice(count)).toEqual([{ status: "loading", text: "rue S" }])
  })

  it("the same text again while it waits or shows asks nothing more", () => {
    const { suggest } = fakeServer()
    const runner = createSuggestRunner({ suggest, onState: () => undefined })
    runner.input("rue")
    vi.advanceTimersByTime(100)
    runner.input("rue")
    vi.advanceTimersByTime(100)
    expect(suggest).toHaveBeenCalledTimes(1)
    runner.dispose()
  })
  // React's StrictMode mounts, unmounts and mounts again: dispose then the same text must ask again.
  it("after dispose the same text asks again, so a remount is not left waiting", async () => {
    const { calls, suggest } = fakeServer()
    const states: SuggestState[] = []
    const runner = createSuggestRunner({ suggest, onState: (state) => states.push(state) })
    runner.input("rue S")
    runner.dispose()
    runner.input("rue S")
    vi.advanceTimersByTime(SUGGEST_DELAY)
    expect(suggest).toHaveBeenCalledTimes(1)
    calls[0].resolve([{ value: "a", label: "1200 rue Shefford" }])
    await flush()
    expect(states.at(-1)).toEqual({ status: "ready", text: "rue S", items: [{ value: "a", label: "1200 rue Shefford" }] })
    runner.dispose()
  })
})
