// The undo model (wave 2, roadmap spec 6, D-77 proposed: Kaleb, Q3, "Apply now, 8s Annuler toast
// (Recommended)"). Shared by the React Toaster (toaster.tsx) and the static script (slice 4,
// dist/ud-static.js), so the two cannot drift: the stack, the keys, the holds, the words. No React
// and no sonner code here.
//
// - A change applies at once and pushes an entry on the stack; its toast offers Annuler for
//   --undo-window (8s). Ctrl or Cmd+Z pops the newest entry whether its toast is open or not.
// - The stack keeps the last 20 entries of the document, until the page unloads or clear().
// - Ctrl or Cmd+Z is left alone when the event is already prevented, while an IME composes, and
//   inside an input, a textarea, a select or a contenteditable: the field's own undo wins.
// - A tick in a task list keeps its hold (--task-undo-window, 3s, D-65): nothing is sent until the
//   hold ends, and an undo inside it sends nothing.
// - Redo (wave 5 slice 4, W3-36, amends D-77 through D-88): an entry may carry redo. undo() moves an
//   entry that has one to the redo stack; redo() re-applies the newest and puts it back on the undo
//   stack; a new push empties the redo stack. Ctrl or Cmd+Shift+Z, and Ctrl+Y, redo, outside a field,
//   through the same guard as Ctrl+Z. An entry without redo is not redoable.
// - Deletes, invoices, money and anything sent outside the app never go on the stack: they confirm
//   first (ConfirmDialog, D-81).

/** One change that can be undone. */
export interface UndoEntry {
  /** Unique while the entry is on the stack. */
  id: string
  /** What changed, in the interface's words: "Commande archivée". */
  title: string
  /** Puts the change back. A promise that rejects shows the failure toast. */
  undo: () => void | Promise<void>
  /** Applies the change again after an undo. Without it the entry is not redoable. */
  redo?: () => void | Promise<void>
}

/** The most entries a stack keeps: the oldest leaves when a 21st arrives. */
export const UNDO_LIMIT = 20

export interface UndoStack {
  /** Adds an entry on top. An entry with the same id leaves first. A new change empties the redo stack. */
  push: (entry: UndoEntry) => void
  /** Takes the newest entry off and returns it. */
  pop: () => UndoEntry | undefined
  /** The newest entry, left in place. */
  peek: () => UndoEntry | undefined
  /** Takes one entry off, wherever it is. True when it was there. */
  remove: (id: string) => boolean
  has: (id: string) => boolean
  /** Empties the stack and the redo stack. */
  clear: () => void
  readonly size: number
  /**
   * Undoes an entry (the newest by default): takes it off, runs its undo, then moves it to the redo
   * stack when it has a redo. A failed undo rejects, and the entry is on neither stack.
   */
  undo: (entry?: UndoEntry) => Promise<UndoEntry | undefined>
  /**
   * Redoes the newest undone entry: takes it off the redo stack, runs its redo, and puts it back on
   * the undo stack, the rest of the redo stack kept. A failed redo rejects, and the entry is on
   * neither stack.
   */
  redo: () => Promise<UndoEntry | undefined>
  /** The newest entry redo() would take, left in place. */
  peekRedo: () => UndoEntry | undefined
  /** There is an undone entry to redo. */
  readonly canRedo: boolean
  readonly redoSize: number
  /** Called after every change to either stack; returns the function that stops it. */
  subscribe: (listener: () => void) => () => void
}

export function createUndoStack(limit: number = UNDO_LIMIT): UndoStack {
  let entries: UndoEntry[] = []
  let undone: UndoEntry[] = []
  const listeners = new Set<() => void>()
  const emit = () => listeners.forEach((listener) => listener())
  const putBack = (entry: UndoEntry) => {
    entries = [...entries.filter((item) => item.id !== entry.id), entry].slice(-limit)
  }
  return {
    push(entry) {
      putBack(entry)
      undone = []
      emit()
    },
    pop() {
      const entry = entries[entries.length - 1]
      if (!entry) return undefined
      entries = entries.slice(0, -1)
      emit()
      return entry
    },
    peek: () => entries[entries.length - 1],
    remove(id) {
      const before = entries.length
      entries = entries.filter((item) => item.id !== id)
      if (entries.length === before) return false
      emit()
      return true
    },
    has: (id) => entries.some((item) => item.id === id),
    clear() {
      entries = []
      undone = []
      emit()
    },
    get size() {
      return entries.length
    },
    async undo(entry) {
      const target = entry ?? entries[entries.length - 1]
      if (!target) return undefined
      if (entries.some((item) => item.id === target.id)) {
        entries = entries.filter((item) => item.id !== target.id)
        emit()
      }
      await target.undo()
      if (target.redo) {
        undone = [...undone.filter((item) => item.id !== target.id), target].slice(-limit)
        emit()
      }
      return target
    },
    async redo() {
      const target = undone[undone.length - 1]
      if (!target?.redo) return undefined
      undone = undone.slice(0, -1)
      emit()
      await target.redo()
      putBack(target)
      emit()
      return target
    },
    peekRedo: () => undone[undone.length - 1],
    get canRedo() {
      return undone.length > 0
    },
    get redoSize() {
      return undone.length
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

/** The document's one stack: every toast.undo pushes here, every Ctrl+Z pops from here. */
export const undoStack: UndoStack = createUndoStack()

/** An element whose own undo Ctrl+Z belongs to: a text field, a select, an editable region. */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof (target as Element).closest !== "function") return false
  const element = target as Element
  if (element.closest("input, textarea, select")) return true
  const editable = element.closest("[contenteditable]")
  return Boolean(editable && editable.getAttribute("contenteditable") !== "false")
}

type ShortcutEvent = Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "shiftKey" | "altKey">

/** Ctrl+Z, or Cmd+Z on a Mac: no Shift (that is redo), no Alt. */
export function isUndoShortcut(event: ShortcutEvent): boolean {
  return (event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "z"
}

/** Ctrl or Cmd+Shift+Z, or Ctrl+Y on Windows and Linux (Cmd+Y is a Mac browser's history): no Alt. */
export function isRedoShortcut(event: ShortcutEvent): boolean {
  if (event.altKey) return false
  const key = event.key.toLowerCase()
  if ((event.ctrlKey || event.metaKey) && event.shiftKey && key === "z") return true
  return event.ctrlKey && !event.metaKey && !event.shiftKey && key === "y"
}

/** The guard both keys pass: not prevented, not composing, not in a field (the field's own undo wins). */
function guarded(event: KeyboardEvent): boolean {
  return !event.defaultPrevented && !event.isComposing && !isEditableTarget(event.target)
}

/** Whether the stack should take this keydown: the shortcut, not prevented, not composing, not in a field. */
export function shouldHandleUndoKey(event: KeyboardEvent): boolean {
  return isUndoShortcut(event) && guarded(event)
}

/** The same for redo: Ctrl or Cmd+Shift+Z, or Ctrl+Y, through the same guard. */
export function shouldHandleRedoKey(event: KeyboardEvent): boolean {
  return isRedoShortcut(event) && guarded(event)
}

/**
 * A duration token read from an element's computed style, in milliseconds: "8s", "250ms", "0ms".
 * The fallback when the token is missing or unreadable (a page without dist/tokens.css).
 */
export function readDurationMs(element: Element | null | undefined, name: string, fallback: number): number {
  const view = element?.ownerDocument?.defaultView
  if (!element || !view) return fallback
  const raw = view.getComputedStyle(element).getPropertyValue(name).trim()
  if (!raw) return fallback
  const value = parseFloat(raw)
  if (!Number.isFinite(value)) return fallback
  return raw.endsWith("ms") ? value : raw.endsWith("s") ? value * 1000 : value
}

/** The holds, as their tokens give them, with today's values as the fallbacks. */
export const HOLD_FALLBACK_MS = { toast: 5000, undo: 8000, task: 3000 } as const

/**
 * A timer that can wait: the hold of a tick pauses while the person points at or focuses its toast,
 * and the window restarts from what was left.
 */
export interface PausableTimer {
  pause: () => void
  resume: () => void
  /** Stops it for good; the end never runs. */
  cancel: () => void
  /** Milliseconds left. */
  readonly remaining: number
}

/** What the timer reads the time from; a test passes a fake one. */
export interface TimerClock {
  now: () => number
  set: (callback: () => void, ms: number) => ReturnType<typeof setTimeout>
  clear: (handle: ReturnType<typeof setTimeout>) => void
}

// Called through wrappers: a browser's setTimeout throws "Illegal invocation" when called as a method
// of another object.
const systemClock: TimerClock = {
  now: () => Date.now(),
  set: (callback, ms) => setTimeout(callback, ms),
  clear: (handle) => clearTimeout(handle),
}

export function createPausableTimer(ms: number, onEnd: () => void, clock: TimerClock = systemClock): PausableTimer {
  let remaining = ms
  let startedAt = clock.now()
  let handle: ReturnType<typeof setTimeout> | null = null
  let done = false
  const start = () => {
    startedAt = clock.now()
    handle = clock.set(() => {
      done = true
      handle = null
      onEnd()
    }, remaining)
  }
  start()
  return {
    pause() {
      if (done || handle === null) return
      clock.clear(handle)
      handle = null
      remaining = Math.max(0, remaining - (clock.now() - startedAt))
    },
    resume() {
      if (done || handle !== null) return
      start()
    },
    cancel() {
      done = true
      if (handle !== null) clock.clear(handle)
      handle = null
    },
    get remaining() {
      return done ? 0 : handle === null ? remaining : Math.max(0, remaining - (clock.now() - startedAt))
    },
  }
}

/** The words of a toast and its undo. Each is also a prop or an option. */
export interface ToastWords {
  /** The undo action. */
  undo: string
  /** The toast after an undo. */
  undone: string
  /** The toast when an undo fails; it stays until closed. */
  undoFailed: string
  /** The toast after a redo, before the change's title: "Rétabli : Commande archivée". */
  redone: string
  /** The toast when a redo fails; it stays until closed. */
  redoFailed: string
  /** The close button's name. */
  close: string
  /** The region's name. */
  region: string
}

export type ToastLanguage = "fr" | "en"

export const TOAST_WORDS: Record<ToastLanguage, ToastWords> = {
  fr: { undo: "Annuler", undone: "Annulé", undoFailed: "Impossible d'annuler", redone: "Rétabli", redoFailed: "Impossible de rétablir", close: "Fermer", region: "Notifications" },
  en: { undo: "Undo", undone: "Undone", undoFailed: "Couldn't undo", redone: "Redone", redoFailed: "Couldn't redo", close: "Close", region: "Notifications" },
}

/** The redo toast's title: "Rétabli : Commande archivée", "Redone: Order archived". */
export function redoneTitle(words: Pick<ToastWords, "redone">, lang: ToastLanguage, title: string): string {
  return `${words.redone}${lang === "fr" ? "\u00a0: " : ": "}${title}`
}

/**
 * The language of the words: the nearest lang above the element the change came from, else
 * <html lang>. English when it starts with "en", French otherwise, as the gallery's words.
 */
export function toastLanguage(from?: Element | null, doc: Document | undefined = typeof document === "undefined" ? undefined : document): ToastLanguage {
  const lang = from?.closest("[lang]")?.getAttribute("lang") ?? doc?.documentElement.lang ?? ""
  return /^en/i.test(lang) ? "en" : "fr"
}
