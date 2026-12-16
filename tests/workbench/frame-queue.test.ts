import { describe, expect, it } from "vitest"
import { queueFrame } from "../../showcase/src/workbench/example-kit"

// The skeptic's pass, fix list item 9 (wave 5): a workbench page of 28 frames sent every frame's
// requests at once on the dev server, and Chromium refused hundreds of them, leaving frames on
// "Loading frame". At most three frames load at once; a frame gives its turn back on its load, its
// error or its ready message, and the next waiting frame starts.

const flush = () => new Promise<void>((resolve) => queueMicrotask(resolve))

describe("the workbench frame queue (fix list item 9)", () => {
  it("starts at most three frames at once, and the next when one gives its turn back", async () => {
    const started: number[] = []
    const giveBack = Array.from({ length: 5 }, (_, index) => queueFrame(() => null, () => started.push(index)))
    await flush()
    expect(started).toHaveLength(3)
    expect(document.documentElement.dataset.wbxFramesLoading).toBe("3")
    giveBack[started[0]]()
    await flush()
    expect(started).toHaveLength(4)
    // Giving a turn back twice frees nothing more.
    giveBack[started[0]]()
    await flush()
    expect(started).toHaveLength(4)
    giveBack[1]()
    await flush()
    expect(started).toHaveLength(5)
    for (const done of giveBack) done()
    await flush()
    expect(document.documentElement.dataset.wbxFramesLoading).toBe("0")
  })

  it("a frame that leaves while waiting never starts", async () => {
    const started: string[] = []
    const holders = [0, 1, 2].map((index) => queueFrame(() => null, () => started.push(`hold-${index}`)))
    const leaving = queueFrame(() => null, () => started.push("leaving"))
    const staying = queueFrame(() => null, () => started.push("staying"))
    await flush()
    leaving()
    holders[0]()
    await flush()
    expect(started).toContain("staying")
    expect(started).not.toContain("leaving")
    for (const done of [...holders, staying]) done()
    await flush()
  })
})
