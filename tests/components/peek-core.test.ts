import { describe, expect, it } from "vitest"

import {
  clampPeekWidth,
  PEEK_WIDTH_KEY,
  PEEK_WIDTH_MAX,
  PEEK_WIDTH_MIN,
  peekAddress,
  peekModeFor,
  peekPosition,
  peekStep,
  peekWidthFromKey,
  readPeekWidth,
  writePeekWidth,
} from "@/components/ui/peek-core"
import { memoryAddress } from "@/components/ui/view-state"

// Wave 4 slice 2 (W4-10; D-96 and Δ-197 proposed): the peek's logic without React. The width a
// person sets, where it is kept, the keys of the resize handle, the position and the address
// (open pushes, a step replaces, close goes back).

/** A Storage stand-in. */
function store(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  }
}

describe("peekModeFor (D-96)", () => {
  it("is docked from 1024, floating from 768, a drawer under it", () => {
    expect(peekModeFor(1440)).toBe("docked")
    expect(peekModeFor(1024)).toBe("docked")
    expect(peekModeFor(1023)).toBe("floating")
    expect(peekModeFor(768)).toBe("floating")
    expect(peekModeFor(767)).toBe("drawer")
    expect(peekModeFor(375)).toBe("drawer")
  })
})

describe("clampPeekWidth (D-96)", () => {
  it("holds a width between 360 and 720", () => {
    expect(PEEK_WIDTH_MIN).toBe(360)
    expect(PEEK_WIDTH_MAX).toBe(720)
    expect(clampPeekWidth(200)).toBe(360)
    expect(clampPeekWidth(500.4)).toBe(500)
    expect(clampPeekWidth(900)).toBe(720)
    expect(clampPeekWidth(Number.NaN)).toBe(360)
  })

  it("never leaves the list under 22rem when the panes' width is known", () => {
    // 1000px of panes: the list keeps 352px, so the peek is at most 648.
    expect(clampPeekWidth(700, 1000)).toBe(648)
    // A larger root font size moves the floor with it (22rem at 20px is 440).
    expect(clampPeekWidth(700, 1000, 20)).toBe(560)
    // Panes too narrow for both: the peek keeps its 360 floor.
    expect(clampPeekWidth(500, 600)).toBe(360)
    // Unknown panes: 720 is the only ceiling.
    expect(clampPeekWidth(700, null)).toBe(700)
    expect(clampPeekWidth(700, 0)).toBe(700)
  })
})

describe("the stored width (D-96)", () => {
  it("is kept under ud-peek-width, rounded, and forgotten with null", () => {
    const local = store()
    expect(PEEK_WIDTH_KEY).toBe("ud-peek-width")
    writePeekWidth(480.6, local)
    expect(local.data.get("ud-peek-width")).toBe("481")
    expect(readPeekWidth(local)).toBe(481)
    writePeekWidth(null, local)
    expect(local.data.has("ud-peek-width")).toBe(false)
    expect(readPeekWidth(local)).toBeNull()
  })

  it("reads back clamped, and ignores what is not a width", () => {
    expect(readPeekWidth(store({ "ud-peek-width": "2000" }))).toBe(720)
    expect(readPeekWidth(store({ "ud-peek-width": "12" }))).toBe(360)
    expect(readPeekWidth(store({ "ud-peek-width": "wide" }))).toBeNull()
    expect(readPeekWidth(store({ "ud-peek-width": "-4" }))).toBeNull()
    expect(readPeekWidth(store({ other: "500" }), "other")).toBe(500)
  })

  it("survives a store that refuses, and no store at all", () => {
    const refusing = {
      getItem: () => {
        throw new Error("denied")
      },
      setItem: () => {
        throw new Error("denied")
      },
      removeItem: () => {
        throw new Error("denied")
      },
    }
    expect(readPeekWidth(refusing)).toBeNull()
    expect(() => writePeekWidth(500, refusing)).not.toThrow()
    expect(() => writePeekWidth(null, refusing)).not.toThrow()
    expect(readPeekWidth(null)).toBeNull()
    expect(() => writePeekWidth(500, null)).not.toThrow()
  })
})

describe("peekWidthFromKey: the separator's keys (D-96)", () => {
  it("ArrowLeft widens, ArrowRight narrows, by 16 or 64 with Shift", () => {
    expect(peekWidthFromKey("ArrowLeft", false, 400)).toBe(416)
    expect(peekWidthFromKey("ArrowRight", false, 400)).toBe(384)
    expect(peekWidthFromKey("ArrowLeft", true, 400)).toBe(464)
    expect(peekWidthFromKey("ArrowRight", true, 400)).toBe(360)
  })

  it("Home is the narrowest, End the widest the panes allow, Enter the default", () => {
    expect(peekWidthFromKey("Home", false, 500)).toBe(360)
    expect(peekWidthFromKey("End", false, 500)).toBe(720)
    expect(peekWidthFromKey("End", false, 500, 1000)).toBe(648)
    expect(peekWidthFromKey("Enter", false, 500)).toBe("default")
    expect(peekWidthFromKey("a", false, 500)).toBeNull()
    expect(peekWidthFromKey("Tab", false, 500)).toBeNull()
  })
})

describe("peekPosition and peekStep", () => {
  const ids = ["J-1", "J-2", "J-3"]

  it("gives the 1-based position and the count", () => {
    expect(peekPosition(ids, "J-2")).toEqual({ index: 2, count: 3 })
    expect(peekPosition(ids, "J-9")).toEqual({ index: 0, count: 3 })
    expect(peekPosition(ids, null)).toEqual({ index: 0, count: 3 })
  })

  it("steps and stops at the ends, never wraps", () => {
    expect(peekStep(ids, "J-2", 1)).toBe("J-3")
    expect(peekStep(ids, "J-2", -1)).toBe("J-1")
    expect(peekStep(ids, "J-3", 1)).toBeNull()
    expect(peekStep(ids, "J-1", -1)).toBeNull()
    // An item not in the list: the first going down, the last going up.
    expect(peekStep(ids, null, 1)).toBe("J-1")
    expect(peekStep(ids, "J-9", -1)).toBe("J-3")
    expect(peekStep([], "J-1", 1)).toBeNull()
  })
})

describe("peekAddress on memoryAddress (Δ-197)", () => {
  it("open pushes, a step replaces, close goes back to the entry before", () => {
    const address = memoryAddress("?view=mine")
    const peek = peekAddress(address)
    expect(peek.read()).toBeNull()
    peek.open("J-2")
    expect(address.entries).toEqual(["view=mine", "view=mine&item=J-2"])
    expect(peek.read()).toBe("J-2")
    peek.step("J-3")
    expect(address.entries).toEqual(["view=mine", "view=mine&item=J-3"])
    // Open again while open: a replace, not a second entry.
    peek.open("J-1")
    expect(address.entries).toHaveLength(2)
    peek.close()
    expect(peek.read()).toBeNull()
    expect(address.read().get("view")).toBe("mine")
  })

  it("a deep link closes in place: the entry was not the peek's own", () => {
    const address = memoryAddress("?item=J-4&view=mine")
    const peek = peekAddress(address)
    expect(peek.read()).toBe("J-4")
    peek.close()
    expect(address.entries).toEqual(["view=mine"])
  })

  it("a filter that changed the address while it showed closes in place, so Back keeps the filter", () => {
    const address = memoryAddress("?view=mine")
    const peek = peekAddress(address)
    peek.open("J-2")
    const params = address.read()
    params.set("status", "hold")
    address.write(params, "replace")
    peek.close()
    expect(peek.read()).toBeNull()
    expect(address.read().get("status")).toBe("hold")
    expect(address.entries).toHaveLength(2)
  })

  it("Back from outside clears its claim, so a later close never steps back twice", () => {
    const address = memoryAddress("")
    const peek = peekAddress(address)
    let told = 0
    const off = peek.subscribe(() => (told += 1))
    peek.open("J-2")
    address.back()
    expect(told).toBe(1)
    expect(peek.read()).toBeNull()
    // The step replaces from here; closing replaces too, never another back.
    peek.step("J-5")
    expect(address.entries[0]).toBe("item=J-5")
    peek.close()
    expect(address.entries[0]).toBe("")
    off()
  })

  it("uses its own param, and a back it is given", () => {
    const address = memoryAddress("")
    let backs = 0
    const peek = peekAddress(address, { param: "job", back: () => (backs += 1) })
    peek.open("J-7")
    expect(address.read().get("job")).toBe("J-7")
    peek.close()
    expect(backs).toBe(1)
  })

  it("without any back, close replaces", () => {
    const entries: string[] = [""]
    const plain = {
      read: () => new URLSearchParams(entries[entries.length - 1]),
      write: (params: URLSearchParams, mode: "push" | "replace") => {
        if (mode === "push") entries.push(params.toString())
        else entries[entries.length - 1] = params.toString()
      },
      subscribe: () => () => undefined,
    }
    const peek = peekAddress(plain)
    peek.open("J-1")
    peek.close()
    expect(entries).toEqual(["", ""])
  })
})
