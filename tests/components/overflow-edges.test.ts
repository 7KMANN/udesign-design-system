import { afterEach, describe, expect, it } from "vitest"

import { watchOverflowEdges } from "@/components/ui/overflow-edges"

// v5.2.0 (P-09 and the board's trivia line): a row that scrolls sideways says that more follow. The
// core marks the ends that hide content, data-overflow-start and data-overflow-end, from the scroll
// position and the sizes; the stylesheet fades those ends. No React: ViewTabs, Board and the static
// ud-board run it.

function scroller({ scrollWidth, clientWidth, scrollLeft = 0 }: { scrollWidth: number; clientWidth: number; scrollLeft?: number }) {
  const element = document.createElement("div")
  const box = { scrollWidth, clientWidth, scrollLeft }
  Object.defineProperty(element, "scrollWidth", { get: () => box.scrollWidth, configurable: true })
  Object.defineProperty(element, "clientWidth", { get: () => box.clientWidth, configurable: true })
  Object.defineProperty(element, "scrollLeft", { get: () => box.scrollLeft, set: (value: number) => void (box.scrollLeft = value), configurable: true })
  document.body.append(element)
  return { element, box }
}

afterEach(() => {
  document.body.innerHTML = ""
})

describe("watchOverflowEdges", () => {
  it("marks no end when everything fits", () => {
    const { element } = scroller({ scrollWidth: 300, clientWidth: 300 })
    watchOverflowEdges(element)
    expect(element.hasAttribute("data-overflow-start")).toBe(false)
    expect(element.hasAttribute("data-overflow-end")).toBe(false)
  })

  it("marks the end while more follow, then the start once scrolled, then the start alone at the end", () => {
    const { element, box } = scroller({ scrollWidth: 600, clientWidth: 300 })
    watchOverflowEdges(element)
    expect(element.hasAttribute("data-overflow-start")).toBe(false)
    expect(element.hasAttribute("data-overflow-end")).toBe(true)

    box.scrollLeft = 120
    element.dispatchEvent(new Event("scroll"))
    expect(element.hasAttribute("data-overflow-start")).toBe(true)
    expect(element.hasAttribute("data-overflow-end")).toBe(true)

    box.scrollLeft = 300
    element.dispatchEvent(new Event("scroll"))
    expect(element.hasAttribute("data-overflow-start")).toBe(true)
    expect(element.hasAttribute("data-overflow-end")).toBe(false)
  })

  it("forgives a pixel of rounding at either end", () => {
    const { element } = scroller({ scrollWidth: 600.6, clientWidth: 300, scrollLeft: 300 })
    watchOverflowEdges(element)
    expect(element.hasAttribute("data-overflow-end")).toBe(false)
  })

  it("reads a right-to-left scroll, whose position is negative", () => {
    const { element, box } = scroller({ scrollWidth: 600, clientWidth: 300 })
    watchOverflowEdges(element)
    box.scrollLeft = -300
    element.dispatchEvent(new Event("scroll"))
    expect(element.hasAttribute("data-overflow-start")).toBe(true)
    expect(element.hasAttribute("data-overflow-end")).toBe(false)
  })

  it("checks again with update(), and stop() takes the marks and the listener away", () => {
    const { element, box } = scroller({ scrollWidth: 300, clientWidth: 300 })
    const watch = watchOverflowEdges(element)
    expect(element.hasAttribute("data-overflow-end")).toBe(false)
    box.scrollWidth = 500
    watch.update()
    expect(element.hasAttribute("data-overflow-end")).toBe(true)

    watch.stop()
    expect(element.hasAttribute("data-overflow-end")).toBe(false)
    box.scrollLeft = 100
    element.dispatchEvent(new Event("scroll"))
    expect(element.hasAttribute("data-overflow-start")).toBe(false)
  })

  it("watches its size and its children's, so a tab added or a narrower window counts", () => {
    const observed: Element[] = []
    const Original = globalThis.ResizeObserver
    let callback: ResizeObserverCallback = () => {}
    globalThis.ResizeObserver = class {
      constructor(fn: ResizeObserverCallback) {
        callback = fn
      }
      observe(target: Element) {
        observed.push(target)
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver
    try {
      const { element, box } = scroller({ scrollWidth: 300, clientWidth: 300 })
      element.append(document.createElement("a"), document.createElement("a"))
      watchOverflowEdges(element)
      expect(observed).toEqual([element, ...element.children])
      box.clientWidth = 200
      callback([], {} as ResizeObserver)
      expect(element.hasAttribute("data-overflow-end")).toBe(true)
    } finally {
      globalThis.ResizeObserver = Original
    }
  })
})
