// A row that scrolls sideways says that more follow (v5.2.0, P-09). watchOverflowEdges marks the ends
// of a scroller that hide content: data-overflow-start once it is scrolled from its start, and
// data-overflow-end while more follow past its end. The stylesheet fades a marked end over --space-8
// (ViewTabs' nav through its classes, .ud-board in dist/tokens.css), so a word or a column cut at the
// edge reads as more to come, not as a fault. It watches the scroll, the scroller's size and its
// children's (a view added, a window made narrower). No React: ViewTabs, Board and the static ud-board
// (dist/ud-static.js) run it.

export interface OverflowEdgesWatch {
  /** Checks again, for a change the watch cannot see. */
  update: () => void
  /** Stops watching and takes the marks away. */
  stop: () => void
}

/** A pixel of rounding is no overflow. */
const SLACK = 1

function mark(element: Element, name: string, on: boolean): void {
  if (on === element.hasAttribute(name)) return
  if (on) element.setAttribute(name, "")
  else element.removeAttribute(name)
}

/** Marks the ends of element that hide content, now and as it scrolls or changes size. */
export function watchOverflowEdges(element: HTMLElement): OverflowEdgesWatch {
  const update = () => {
    // Right to left, scrollLeft runs from 0 down to a negative number: its size is the distance from the start.
    const scrolled = Math.abs(element.scrollLeft)
    const hidden = element.scrollWidth - element.clientWidth
    mark(element, "data-overflow-start", scrolled > SLACK)
    mark(element, "data-overflow-end", hidden - scrolled > SLACK)
  }
  update()
  element.addEventListener("scroll", update, { passive: true })

  let resize: ResizeObserver | null = null
  let children: MutationObserver | null = null
  if (typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(update)
    resize = observer
    observer.observe(element)
    for (const child of Array.from(element.children)) observer.observe(child)
    if (typeof MutationObserver !== "undefined") {
      children = new MutationObserver((records) => {
        for (const record of records) record.addedNodes.forEach((node) => node instanceof Element && observer.observe(node))
        update()
      })
      children.observe(element, { childList: true })
    }
  }

  return {
    update,
    stop: () => {
      element.removeEventListener("scroll", update)
      resize?.disconnect()
      children?.disconnect()
      mark(element, "data-overflow-start", false)
      mark(element, "data-overflow-end", false)
    },
  }
}
