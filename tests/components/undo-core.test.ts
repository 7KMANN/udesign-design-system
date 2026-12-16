import { describe, expect, it, vi } from "vitest"

import {
  HOLD_FALLBACK_MS,
  TOAST_WORDS,
  UNDO_LIMIT,
  createPausableTimer,
  createUndoStack,
  isEditableTarget,
  isRedoShortcut,
  isUndoShortcut,
  readDurationMs,
  redoneTitle,
  shouldHandleRedoKey,
  shouldHandleUndoKey,
  toastLanguage,
  undoStack,
  type TimerClock,
  type UndoEntry,
} from "@/components/ui/undo-core"

// Wave 2, slice 3 (W2-19): the undo model with no React (D-77 proposed; Kaleb, Q3: "Apply now, 8s
// Annuler toast (Recommended)"). The Toaster (toaster.tsx) and the static script of slice 4 share it,
// so these hold both. The browser measures the timers against the tokens in
// tests/e2e/overlays-slice3.spec.ts.

const entry = (id: string, undo: UndoEntry["undo"] = () => undefined): UndoEntry => ({ id, title: `Change ${id}`, undo })

describe("the undo stack", () => {
  it("pops the newest entry first", () => {
    const stack = createUndoStack()
    stack.push(entry("a"))
    stack.push(entry("b"))
    expect(stack.peek()?.id).toBe("b")
    expect(stack.pop()?.id).toBe("b")
    expect(stack.pop()?.id).toBe("a")
    expect(stack.pop()).toBeUndefined()
  })

  it("keeps the last 20: the oldest leaves when a 21st arrives", () => {
    expect(UNDO_LIMIT).toBe(20)
    const stack = createUndoStack()
    for (let i = 1; i <= 21; i += 1) stack.push(entry(String(i)))
    expect(stack.size).toBe(20)
    expect(stack.has("1")).toBe(false)
    expect(stack.has("2")).toBe(true)
    expect(stack.peek()?.id).toBe("21")
  })

  it("moves an entry pushed again with the same id to the top, once", () => {
    const stack = createUndoStack()
    stack.push(entry("a"))
    stack.push(entry("b"))
    stack.push(entry("a"))
    expect(stack.size).toBe(2)
    expect(stack.pop()?.id).toBe("a")
    expect(stack.pop()?.id).toBe("b")
  })

  it("removes one entry wherever it is, and clears", () => {
    const stack = createUndoStack()
    stack.push(entry("a"))
    stack.push(entry("b"))
    stack.push(entry("c"))
    expect(stack.remove("b")).toBe(true)
    expect(stack.remove("b")).toBe(false)
    expect(stack.size).toBe(2)
    stack.clear()
    expect(stack.size).toBe(0)
  })

  it("tells its listeners after every change, until they stop", () => {
    const stack = createUndoStack()
    const listener = vi.fn()
    const stop = stack.subscribe(listener)
    stack.push(entry("a"))
    stack.pop()
    stack.push(entry("b"))
    stack.remove("b")
    stack.clear()
    expect(listener).toHaveBeenCalledTimes(5)
    stop()
    stack.push(entry("c"))
    expect(listener).toHaveBeenCalledTimes(5)
  })

  it("does not tell its listeners when a pop or a remove finds nothing", () => {
    const stack = createUndoStack()
    const listener = vi.fn()
    stack.subscribe(listener)
    stack.pop()
    stack.remove("nothing")
    expect(listener).not.toHaveBeenCalled()
  })

  it("is one stack for the document", () => {
    expect(undoStack).toBeDefined()
    undoStack.clear()
    undoStack.push(entry("doc"))
    expect(undoStack.peek()?.id).toBe("doc")
    undoStack.clear()
  })
})

describe("Ctrl or Cmd+Z", () => {
  const key = (init: KeyboardEventInit) => new KeyboardEvent("keydown", { key: "z", bubbles: true, cancelable: true, ...init })

  it("is Ctrl+Z or Cmd+Z, never with Shift (that is redo) or Alt", () => {
    expect(isUndoShortcut(key({ ctrlKey: true }))).toBe(true)
    expect(isUndoShortcut(key({ metaKey: true }))).toBe(true)
    expect(isUndoShortcut(key({ key: "Z", ctrlKey: true }))).toBe(true)
    expect(isUndoShortcut(key({ ctrlKey: true, shiftKey: true }))).toBe(false)
    expect(isUndoShortcut(key({ ctrlKey: true, altKey: true }))).toBe(false)
    expect(isUndoShortcut(key({}))).toBe(false)
    expect(isUndoShortcut(key({ key: "y", ctrlKey: true }))).toBe(false)
  })

  it("leaves a text field, a select and an editable region their own undo", () => {
    document.body.innerHTML = `
      <input id="input" />
      <textarea id="textarea"></textarea>
      <select id="select"><option>a</option></select>
      <div contenteditable="true"><span id="editable">text</span></div>
      <div contenteditable="false"><span id="locked">text</span></div>
      <button id="button">b</button>`
    for (const id of ["input", "textarea", "select", "editable"]) expect(isEditableTarget(document.getElementById(id)), id).toBe(true)
    expect(isEditableTarget(document.getElementById("locked"))).toBe(false)
    expect(isEditableTarget(document.getElementById("button"))).toBe(false)
    expect(isEditableTarget(document.body)).toBe(false)
    expect(isEditableTarget(null)).toBe(false)
    expect(isEditableTarget(window)).toBe(false)
  })

  it("is taken only when not prevented, not composing and not in a field", () => {
    document.body.innerHTML = `<input id="input" /><button id="button">b</button>`
    const fire = (target: Element, init: KeyboardEventInit, prevent = false) => {
      let taken: boolean | undefined
      const listener = (event: KeyboardEvent) => {
        taken = shouldHandleUndoKey(event)
      }
      window.addEventListener("keydown", listener)
      const event = key(init)
      if (prevent) target.addEventListener("keydown", (e) => e.preventDefault(), { once: true })
      target.dispatchEvent(event)
      window.removeEventListener("keydown", listener)
      return taken
    }
    const button = document.getElementById("button")!
    const input = document.getElementById("input")!
    expect(fire(button, { ctrlKey: true })).toBe(true)
    expect(fire(button, { ctrlKey: true }, true)).toBe(false)
    expect(fire(button, { ctrlKey: true, isComposing: true })).toBe(false)
    expect(fire(input, { ctrlKey: true })).toBe(false)
    expect(fire(button, { ctrlKey: true, shiftKey: true })).toBe(false)
  })
})

// Wave 5 slice 4 (W5-24, W3-36, Δ-S4d amends D-77 through D-88): redo. An entry may carry redo;
// undo() moves it to the redo stack, redo() applies it again and puts it back, a new change empties
// the redo stack. Ctrl or Cmd+Shift+Z and Ctrl+Y redo, outside a field, through Ctrl+Z's own guard.
describe("redo", () => {
  const redoable = (id: string, log: string[]): UndoEntry => ({
    id,
    title: `Change ${id}`,
    undo: () => void log.push(`undo ${id}`),
    redo: () => void log.push(`redo ${id}`),
  })

  it("redoes what an undo took back, then undoes it again", async () => {
    const log: string[] = []
    const stack = createUndoStack()
    stack.push(redoable("a", log))
    stack.push(redoable("b", log))
    expect(stack.canRedo).toBe(false)
    expect((await stack.undo())?.id).toBe("b")
    expect(stack.size).toBe(1)
    expect(stack.canRedo).toBe(true)
    expect(stack.peekRedo()?.id).toBe("b")
    expect((await stack.redo())?.id).toBe("b")
    expect(stack.canRedo).toBe(false)
    expect(stack.peek()?.id).toBe("b")
    expect((await stack.undo())?.id).toBe("b")
    expect(log).toEqual(["undo b", "redo b", "undo b"])
  })

  it("walks back and forth one change at a time, newest first", async () => {
    const log: string[] = []
    const stack = createUndoStack()
    for (const id of ["a", "b", "c"]) stack.push(redoable(id, log))
    await stack.undo()
    await stack.undo()
    expect(stack.redoSize).toBe(2)
    await stack.redo()
    expect(stack.peek()?.id).toBe("b")
    expect(stack.peekRedo()?.id).toBe("c")
    await stack.redo()
    expect(log).toEqual(["undo c", "undo b", "redo b", "redo c"])
    expect(stack.canRedo).toBe(false)
  })

  it("is emptied by a new change", async () => {
    const log: string[] = []
    const stack = createUndoStack()
    stack.push(redoable("a", log))
    await stack.undo()
    expect(stack.canRedo).toBe(true)
    stack.push(redoable("b", log))
    expect(stack.canRedo).toBe(false)
    expect(await stack.redo()).toBeUndefined()
    expect(log).toEqual(["undo a"])
  })

  it("never takes an entry with no redo", async () => {
    const stack = createUndoStack()
    const undo = vi.fn()
    stack.push(entry("a", undo))
    expect((await stack.undo())?.id).toBe("a")
    expect(undo).toHaveBeenCalledOnce()
    expect(stack.size).toBe(0)
    expect(stack.canRedo).toBe(false)
  })

  it("loses an entry whose undo or redo fails, from both stacks", async () => {
    const stack = createUndoStack()
    stack.push({ id: "a", title: "A", undo: () => Promise.reject(new Error("no")), redo: () => undefined })
    await expect(stack.undo()).rejects.toThrow("no")
    expect(stack.size).toBe(0)
    expect(stack.canRedo).toBe(false)
    stack.push({ id: "b", title: "B", undo: () => undefined, redo: () => Promise.reject(new Error("no")) })
    await stack.undo()
    await expect(stack.redo()).rejects.toThrow("no")
    expect(stack.size).toBe(0)
    expect(stack.canRedo).toBe(false)
  })

  it("clears with the undo stack", async () => {
    const stack = createUndoStack()
    stack.push(redoable("a", []))
    await stack.undo()
    stack.clear()
    expect(stack.canRedo).toBe(false)
  })

  it("is Ctrl or Cmd+Shift+Z, or Ctrl+Y; never Alt, never Cmd+Y", () => {
    const key = (init: KeyboardEventInit) => new KeyboardEvent("keydown", { key: "z", bubbles: true, cancelable: true, ...init })
    expect(isRedoShortcut(key({ ctrlKey: true, shiftKey: true }))).toBe(true)
    expect(isRedoShortcut(key({ key: "Z", metaKey: true, shiftKey: true }))).toBe(true)
    expect(isRedoShortcut(key({ key: "y", ctrlKey: true }))).toBe(true)
    expect(isRedoShortcut(key({ key: "Y", ctrlKey: true }))).toBe(true)
    expect(isRedoShortcut(key({ key: "y", metaKey: true }))).toBe(false)
    expect(isRedoShortcut(key({ ctrlKey: true }))).toBe(false)
    expect(isRedoShortcut(key({ ctrlKey: true, shiftKey: true, altKey: true }))).toBe(false)
    expect(isRedoShortcut(key({ key: "y", ctrlKey: true, shiftKey: true }))).toBe(false)
    expect(isUndoShortcut(key({ key: "y", ctrlKey: true }))).toBe(false)
  })

  it("leaves a field its own redo, and a prevented or composing key alone", () => {
    document.body.innerHTML = `<input id="input" /><button id="button">b</button>`
    const fire = (target: Element, init: KeyboardEventInit, prevent = false) => {
      let taken: boolean | undefined
      const listener = (event: KeyboardEvent) => {
        taken = shouldHandleRedoKey(event)
      }
      window.addEventListener("keydown", listener)
      if (prevent) target.addEventListener("keydown", (e) => e.preventDefault(), { once: true })
      target.dispatchEvent(new KeyboardEvent("keydown", { key: "z", bubbles: true, cancelable: true, ...init }))
      window.removeEventListener("keydown", listener)
      return taken
    }
    const button = document.getElementById("button")!
    const input = document.getElementById("input")!
    expect(fire(button, { ctrlKey: true, shiftKey: true })).toBe(true)
    expect(fire(button, { key: "y", ctrlKey: true })).toBe(true)
    expect(fire(input, { ctrlKey: true, shiftKey: true })).toBe(false)
    expect(fire(input, { key: "y", ctrlKey: true })).toBe(false)
    expect(fire(button, { ctrlKey: true, shiftKey: true }, true)).toBe(false)
    expect(fire(button, { ctrlKey: true, shiftKey: true, isComposing: true })).toBe(false)
    expect(fire(button, { ctrlKey: true })).toBe(false)
  })

  it("says Rétabli in French and Redone in English, before the change's title", () => {
    expect(TOAST_WORDS.fr).toMatchObject({ redone: "Rétabli", redoFailed: "Impossible de rétablir" })
    expect(TOAST_WORDS.en).toMatchObject({ redone: "Redone", redoFailed: "Couldn't redo" })
    expect(redoneTitle(TOAST_WORDS.fr, "fr", "Commande archivée")).toBe("Rétabli\u00a0: Commande archivée")
    expect(redoneTitle(TOAST_WORDS.en, "en", "Order archived")).toBe("Redone: Order archived")
  })
})

describe("the holds, read from the tokens", () => {
  it("reads seconds and milliseconds from an element's computed style", () => {
    const el = document.createElement("div")
    document.body.append(el)
    el.style.setProperty("--undo-window", "8s")
    el.style.setProperty("--toast-duration", "5000ms")
    el.style.setProperty("--zero", "0ms")
    expect(readDurationMs(el, "--undo-window", 1)).toBe(8000)
    expect(readDurationMs(el, "--toast-duration", 1)).toBe(5000)
    expect(readDurationMs(el, "--zero", 1)).toBe(0)
    el.remove()
  })

  it("falls back to today's values when the token is missing or unreadable", () => {
    const el = document.createElement("div")
    document.body.append(el)
    expect(readDurationMs(el, "--undo-window", HOLD_FALLBACK_MS.undo)).toBe(8000)
    el.style.setProperty("--task-undo-window", "soon")
    expect(readDurationMs(el, "--task-undo-window", HOLD_FALLBACK_MS.task)).toBe(3000)
    expect(readDurationMs(null, "--toast-duration", HOLD_FALLBACK_MS.toast)).toBe(5000)
    expect(HOLD_FALLBACK_MS).toEqual({ toast: 5000, undo: 8000, task: 3000 })
    el.remove()
  })
})

describe("the pausable timer", () => {
  function fakeClock() {
    let now = 0
    let next = 1
    const timers = new Map<number, { at: number; run: () => void }>()
    const clock: TimerClock = {
      now: () => now,
      set: (run, ms) => {
        const id = next++
        timers.set(id, { at: now + ms, run })
        return id as unknown as ReturnType<typeof setTimeout>
      },
      clear: (handle) => {
        timers.delete(handle as unknown as number)
      },
    }
    const advance = (ms: number) => {
      now += ms
      for (const [id, timer] of [...timers]) {
        if (timer.at <= now) {
          timers.delete(id)
          timer.run()
        }
      }
    }
    return { clock, advance }
  }

  it("ends after its time", () => {
    const { clock, advance } = fakeClock()
    const onEnd = vi.fn()
    const timer = createPausableTimer(8000, onEnd, clock)
    advance(7999)
    expect(onEnd).not.toHaveBeenCalled()
    expect(timer.remaining).toBe(1)
    advance(1)
    expect(onEnd).toHaveBeenCalledTimes(1)
    expect(timer.remaining).toBe(0)
  })

  it("waits while paused and goes on from what was left", () => {
    const { clock, advance } = fakeClock()
    const onEnd = vi.fn()
    const timer = createPausableTimer(3000, onEnd, clock)
    advance(1000)
    timer.pause()
    expect(timer.remaining).toBe(2000)
    advance(60_000)
    expect(onEnd).not.toHaveBeenCalled()
    timer.resume()
    advance(1999)
    expect(onEnd).not.toHaveBeenCalled()
    advance(1)
    expect(onEnd).toHaveBeenCalledTimes(1)
  })

  it("never ends once cancelled, and pause or resume after the end do nothing", () => {
    const { clock, advance } = fakeClock()
    const onEnd = vi.fn()
    const timer = createPausableTimer(1000, onEnd, clock)
    timer.cancel()
    timer.resume()
    advance(5000)
    expect(onEnd).not.toHaveBeenCalled()
    expect(timer.remaining).toBe(0)

    const ended = vi.fn()
    const done = createPausableTimer(10, ended, clock)
    advance(10)
    done.pause()
    done.resume()
    advance(100)
    expect(ended).toHaveBeenCalledTimes(1)
  })

  it("runs on the browser's own timers by default", async () => {
    vi.useFakeTimers()
    try {
      const onEnd = vi.fn()
      createPausableTimer(50, onEnd)
      await vi.advanceTimersByTimeAsync(49)
      expect(onEnd).not.toHaveBeenCalled()
      await vi.advanceTimersByTimeAsync(1)
      expect(onEnd).toHaveBeenCalledTimes(1)
    } finally {
      vi.useRealTimers()
    }
  })
})

describe("the words", () => {
  it("follow the nearest lang, then <html lang>: English when it starts with en, French otherwise", () => {
    document.documentElement.lang = "fr-CA"
    expect(toastLanguage()).toBe("fr")
    document.documentElement.lang = "en"
    expect(toastLanguage()).toBe("en")
    document.body.innerHTML = `<section lang="fr-CA"><button id="inside">b</button></section>`
    expect(toastLanguage(document.getElementById("inside"))).toBe("fr")
    document.documentElement.lang = ""
    expect(toastLanguage()).toBe("fr")
  })

  it("say Annuler, Annulé and Impossible d'annuler in French, Undo, Undone and Couldn't undo in English", () => {
    expect(TOAST_WORDS.fr).toMatchObject({ undo: "Annuler", undone: "Annulé", undoFailed: "Impossible d'annuler", close: "Fermer" })
    expect(TOAST_WORDS.en).toMatchObject({ undo: "Undo", undone: "Undone", undoFailed: "Couldn't undo", close: "Close" })
  })
})
