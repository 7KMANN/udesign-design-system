import * as React from "react"
import { fireEvent, render } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { isSingleKey, matchShortcut, parseShortcut, useShortcut } from "@/components/ui/use-shortcut"

// useShortcut (W3-04, D-88 proposed): the one way a component binds a key, with the guards of plan
// 3.3. A single key never fires in a field, with a modifier, during IME composition, in a dialog,
// a menu or a list box, or with data-single-keys="off"; a handled key calls preventDefault.

function Bound({ shortcut, handler, options }: { shortcut: string | string[]; handler: (event: KeyboardEvent) => void | boolean; options?: Parameters<typeof useShortcut>[2] }) {
  useShortcut(shortcut, handler, options)
  return (
    <div>
      <input aria-label="Champ" />
      <div contentEditable suppressContentEditableWarning aria-label="Note" />
      <div role="dialog" aria-label="Fenêtre">
        <button type="button">Dans la fenêtre</button>
      </div>
      <div role="menu" aria-label="Menu">
        <button type="button" role="menuitem">Élément</button>
      </div>
      <button type="button">Ailleurs</button>
    </div>
  )
}

const press = (target: Element | Document, key: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init })
  ;(target === document ? document.body : target).dispatchEvent(event)
  return event
}

afterEach(() => {
  document.documentElement.removeAttribute("data-single-keys")
})

describe("parseShortcut and matchShortcut", () => {
  it("reads modifiers, named keys and the plus sign", () => {
    expect(parseShortcut("shift+x")).toMatchObject({ key: "x", shift: true })
    expect(parseShortcut("mod+k")).toMatchObject({ key: "k", mod: true })
    expect(parseShortcut("space").key).toBe(" ")
    expect(parseShortcut("esc").key).toBe("Escape")
    expect(parseShortcut("shift++")).toMatchObject({ key: "+", shift: true })
  })

  it("matches letters in either case, Shift as written, mod as Ctrl or Cmd by platform", () => {
    expect(matchShortcut({ key: "J", shiftKey: false, altKey: false, ctrlKey: false, metaKey: false }, "j")).toBe(true)
    expect(matchShortcut({ key: "J", shiftKey: true, altKey: false, ctrlKey: false, metaKey: false }, "j")).toBe(false)
    expect(matchShortcut({ key: "J", shiftKey: true, altKey: false, ctrlKey: false, metaKey: false }, "shift+j")).toBe(true)
    expect(matchShortcut({ key: "k", shiftKey: false, altKey: false, ctrlKey: true, metaKey: false }, "mod+k", false)).toBe(true)
    expect(matchShortcut({ key: "k", shiftKey: false, altKey: false, ctrlKey: false, metaKey: true }, "mod+k", true)).toBe(true)
    expect(matchShortcut({ key: "k", shiftKey: false, altKey: false, ctrlKey: true, metaKey: false }, "mod+k", true)).toBe(false)
    expect(matchShortcut({ key: "?", shiftKey: true, altKey: false, ctrlKey: false, metaKey: false }, "?")).toBe(true)
  })

  it("calls a letter a single key, and Space, Escape, Enter or a modified key not", () => {
    expect(isSingleKey("j")).toBe(true)
    expect(isSingleKey("shift+x")).toBe(true)
    for (const key of ["space", "Escape", "Enter", "ArrowDown", "mod+a", "alt+j"]) expect(isSingleKey(key), key).toBe(false)
  })
})

describe("useShortcut (D-88)", () => {
  it("fires on the document and calls preventDefault", () => {
    const handler = vi.fn()
    render(<Bound shortcut="j" handler={handler} />)
    const event = press(document, "j")
    expect(handler).toHaveBeenCalledTimes(1)
    expect(event.defaultPrevented).toBe(true)
  })

  it("leaves the event alone when the handler returns false", () => {
    const handler = vi.fn(() => false)
    render(<Bound shortcut="t" handler={handler} />)
    const event = press(document, "t")
    expect(handler).toHaveBeenCalledTimes(1)
    expect(event.defaultPrevented).toBe(false)
  })

  it("never fires a single key while typing in a field or an editable region", () => {
    const handler = vi.fn()
    const { getByLabelText } = render(<Bound shortcut="j" handler={handler} />)
    press(getByLabelText("Champ"), "j")
    press(getByLabelText("Note"), "j")
    expect(handler).not.toHaveBeenCalled()
  })

  it("never fires a single key with Ctrl, Alt or Meta held", () => {
    const handler = vi.fn()
    render(<Bound shortcut="j" handler={handler} />)
    press(document, "j", { ctrlKey: true })
    press(document, "j", { altKey: true })
    press(document, "j", { metaKey: true })
    expect(handler).not.toHaveBeenCalled()
  })

  it("never fires during IME composition", () => {
    const handler = vi.fn()
    render(<Bound shortcut="j" handler={handler} />)
    press(document, "j", { isComposing: true })
    press(document, "Process", { keyCode: 229 })
    expect(handler).not.toHaveBeenCalled()
  })

  it("never fires while a dialog or a menu has the focus: they own their keys", () => {
    const handler = vi.fn()
    const { getByText } = render(<Bound shortcut={["j", "Escape"]} handler={handler} />)
    press(getByText("Dans la fenêtre"), "j")
    press(getByText("Dans la fenêtre"), "Escape")
    press(getByText("Élément"), "j")
    expect(handler).not.toHaveBeenCalled()
    press(getByText("Ailleurs"), "j")
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it("stands a single key down when the person turned them off; Space and Escape keep working", () => {
    const handler = vi.fn()
    render(<Bound shortcut={["x", "space", "Escape", "mod+a"]} handler={handler} />)
    document.documentElement.setAttribute("data-single-keys", "off")
    press(document, "x")
    expect(handler).not.toHaveBeenCalled()
    press(document, " ")
    press(document, "Escape")
    press(document, "a", { ctrlKey: true })
    expect(handler).toHaveBeenCalledTimes(3)
  })

  it("skips an event another handler already took", () => {
    const handler = vi.fn()
    render(<Bound shortcut="j" handler={handler} />)
    const event = new KeyboardEvent("keydown", { key: "j", bubbles: true, cancelable: true })
    event.preventDefault()
    document.body.dispatchEvent(event)
    expect(handler).not.toHaveBeenCalled()
  })

  it("lets Ctrl or Cmd+K through from a field with allowInFields, never a single key", () => {
    const handler = vi.fn()
    const { getByLabelText } = render(<Bound shortcut={["mod+k", "j"]} handler={handler} options={{ allowInFields: true }} />)
    fireEvent.keyDown(getByLabelText("Champ"), { key: "k", ctrlKey: true })
    fireEvent.keyDown(getByLabelText("Champ"), { key: "k", metaKey: true })
    expect(handler).toHaveBeenCalledTimes(1)
    fireEvent.keyDown(getByLabelText("Champ"), { key: "j" })
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it("listens inside one element with a ref target, and not at all while disabled", () => {
    const handler = vi.fn()
    function Scoped({ enabled }: { enabled: boolean }) {
      const ref = React.useRef<HTMLDivElement>(null)
      useShortcut("j", handler, { target: ref, enabled })
      return (
        <>
          <div ref={ref}>
            <button type="button">Dedans</button>
          </div>
          <button type="button">Dehors</button>
        </>
      )
    }
    const { getByText, rerender } = render(<Scoped enabled />)
    press(getByText("Dehors"), "j")
    expect(handler).not.toHaveBeenCalled()
    press(getByText("Dedans"), "j")
    expect(handler).toHaveBeenCalledTimes(1)
    rerender(<Scoped enabled={false} />)
    press(getByText("Dedans"), "j")
    expect(handler).toHaveBeenCalledTimes(1)
  })
})
