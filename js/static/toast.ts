// Toasts and undo for static pages (wave 2, W2-27, D-77): the twin of the registry's Toaster, on the
// same undo model (registry/new-york/ui/undo-core.ts: the stack of 20, the keys, the holds, the words).
// The look is ud-toast in dist/tokens.css. py/udstatic/toast.py writes the region.
//
//   <div class="ud-toast-region" role="status" aria-label="Notifications"></div>
//
// The region is in the page from the start (D-51), so a screen reader hears the first toast; the
// script makes one at mount where the page has none. Each toast is a popover="manual" in the top
// layer, at the bottom end of the screen (Safari 17, iOS 18.3); without popover the region is a fixed
// list. Three show at once.
//
//   udStatic.toast("Lien copié")                       5s (--toast-duration)
//   udStatic.toast.success / info / warning(title, { description })
//   udStatic.toast.error(title, { description })       stays until closed
//   udStatic.toast.undo("Commande archivée", restore)  "Annuler" for 8s (--undo-window); Ctrl or Cmd+Z
//                                                      undoes it after the toast closed, outside a field
//   udStatic.toast.undo("Tâche faite", reopen, { hold: true, onCommit: send })
//                                                      a tick's hold: 3s (--task-undo-window), nothing is
//                                                      sent until it ends, an undo inside it sends nothing
//   udStatic.toast.undo("Prix modifié", restore, { redo: apply })
//                                                      redoable: Ctrl or Cmd+Shift+Z, or Ctrl+Y, outside
//                                                      a field, applies it again and says "Rétabli : …"
//                                                      for 5s (wave 5 slice 4, W3-36); a new change
//                                                      empties the redo stack
//   udStatic.toast.undo("Statut : Prêt", restore, { reason: (error) => "Maya l'a déjà expédiée" })
//                                                      a failed undo or redo says the caller's words
//                                                      under "Impossible d'annuler" in place of the
//                                                      title; undefined keeps it (v5.1.0, Δ-279)
//
// Timers wait while the pointer or the focus is on a toast, or the page is hidden. While a ud-dialog or
// ud-sheet is open, a new toast shows in its slot, since everything outside it is inert; the toasts
// in it come back to the region when it closes. Words follow <html lang> (or the nearest lang above
// options.from); every word is also an option. A toast also copies the region of options.from (the
// nearest data-density, data-density-default and data-scenario, <html>'s left out), so a toast fired
// in a compact region or the task scenario looks as that region does, as the React Toaster does.

import {
  HOLD_FALLBACK_MS,
  TOAST_WORDS,
  createPausableTimer,
  readDurationMs,
  redoneTitle,
  shouldHandleRedoKey,
  shouldHandleUndoKey,
  toastLanguage,
  undoStack,
  type PausableTimer,
  type ToastLanguage,
  type ToastWords,
  type UndoEntry,
} from "../../registry/new-york/ui/undo-core"
import { topDialog } from "./dialog"
import { attr, esc, within } from "./html"
import { kbdLabel, kbdPlatform } from "./kbd"

// The undo's keys as the action's title (v5.2.0, P-18): "Ctrl+Z", or "⌘Z" on a Mac. No keycaps in the
// toast: they cost its text the line. aria-keyshortcuts says them to a screen reader.
function undoKeys(lang: ToastLanguage): string {
  const platform = kbdPlatform()
  const mod = kbdLabel("mod", platform, lang)
  return platform === "mac" ? `${mod}Z` : `${mod}+Z`
}

export type ToastTone = "neutral" | "info" | "success" | "warning" | "danger" | "plain"

/** The words a screen reader hears for each tone's icon: the React Toaster's. */
export const TONE_WORDS: Record<ToastLanguage, Record<Exclude<ToastTone, "plain">, string>> = {
  fr: { neutral: "Note", info: "Information", success: "Succès", warning: "Attention", danger: "Erreur" },
  en: { neutral: "Note", info: "Information", success: "Success", warning: "Warning", danger: "Error" },
}

const VISIBLE = 3

export interface RegionOptions {
  lang?: ToastLanguage
  /** The region's name, over the language's ("Notifications"). */
  label?: string
}

/** The region as a string: put it once in the page, at the end of <body>. */
export function markup(options: RegionOptions = {}): string {
  const words = TOAST_WORDS[options.lang ?? "fr"]
  return `<div class="ud-toast-region" role="status"${attr("aria-label", options.label ?? words.region)}></div>`
}

export interface ToastOptions {
  /** A toast with the id of an open one replaces it. */
  id?: string
  description?: string
  /** How long it stays, in ms. Defaults: --toast-duration; Infinity for an error. */
  duration?: number
  /** The one ghost action. */
  action?: { label: string; onClick: () => void }
  /** An error that stops the work: announced at once. */
  assertive?: boolean
  /** The element the change came from: its nearest lang picks the words, and the toast copies its region. */
  from?: Element | null
  lang?: ToastLanguage
  words?: Partial<ToastWords>
  onDismiss?: () => void
}

export interface UndoOptions {
  /** A toast.undo with the id of an open one replaces it and starts its window again. */
  id?: string
  /** Changes that share one toast: a new one replaces its group's toast, each stays its own entry. */
  group?: string
  /** Applies the change again after an undo: Ctrl or Cmd+Shift+Z, or Ctrl+Y. Not with hold. */
  redo?: () => void | Promise<void>
  /** The action's label: "Annuler" / "Undo" by default. */
  label?: string
  description?: string
  /** A tick's hold: --task-undo-window (3s) with the countdown bar; onCommit sends the change when it ends. */
  hold?: boolean
  /** Runs when the window ends without an undo, or the toast is closed. */
  onCommit?: () => void
  /** Why an undo or a redo failed, in the caller's words, from what it threw; undefined keeps the title (Δ-279). */
  reason?: (error: unknown) => string | undefined
  from?: Element | null
  lang?: ToastLanguage
  words?: Partial<ToastWords>
}

interface Shown {
  id: string
  element: HTMLElement
  timer: PausableTimer | null
  /** Runs once when the toast closes, whatever closed it. */
  onClose?: () => void
}

const shown = new Map<string, Shown>()
let nextId = 1
const doc = () => document

const supportsPopover = () => typeof HTMLElement !== "undefined" && typeof (HTMLElement.prototype as HTMLElement & { showPopover?: unknown }).showPopover === "function"

/** The page's region, made at the end of <body> when the page has none. */
export function region(): HTMLElement {
  const d = doc()
  let found = d.querySelector<HTMLElement>(".ud-toast-region")
  if (!found) {
    found = d.createElement("div")
    found.className = "ud-toast-region"
    found.setAttribute("role", "status")
    found.setAttribute("aria-label", TOAST_WORDS[toastLanguage()].region)
    d.body.appendChild(found)
  }
  return found
}

/** Where a new toast goes: the slot of the open dialog on top, else the region. */
function container(): HTMLElement {
  const dialog = topDialog()
  const slot = dialog?.querySelector<HTMLElement>(":scope > .ud-toast-slot")
  return slot ?? region()
}

const REGION_ATTRIBUTES = ["data-scenario", "data-density", "data-density-default"] as const

/** The nearest region attributes on an element or above it, <html> left out: use-overlay.tsx's readRegionAttributes. */
function regionOf(element: Element | null | undefined): Array<[string, string]> {
  const root = element?.ownerDocument.documentElement
  const found: Array<[string, string]> = []
  for (const name of REGION_ATTRIBUTES) {
    const region = element?.closest(`[${name}]`)
    const value = region && region !== root ? region.getAttribute(name) : null
    if (value !== null && value !== undefined) found.push([name, value])
  }
  return found
}

function wordsFor(from: Element | null | undefined, lang: ToastLanguage | undefined, overrides: Partial<ToastWords> | undefined): { lang: ToastLanguage; words: ToastWords } {
  const language = lang ?? toastLanguage(from ?? null)
  return { lang: language, words: { ...TOAST_WORDS[language], ...overrides } }
}

// ---------------------------------------------------------------------------------------------
// Waiting: the pointer or the focus on a toast, or a hidden page.

let hovered = 0
let focused = false
let waiting = false

function updateWaiting(): void {
  const next = hovered > 0 || focused || doc().visibilityState === "hidden"
  if (next === waiting) return
  waiting = next
  for (const item of shown.values()) {
    if (waiting) item.timer?.pause()
    else item.timer?.resume()
    item.element.toggleAttribute("data-paused", waiting)
  }
}

// ---------------------------------------------------------------------------------------------
// Placing: each toast is in the top layer on its own, so the script stacks them, the newest lowest.

function layout(): void {
  if (!supportsPopover()) return
  const containers = new Set<HTMLElement>()
  for (const item of shown.values()) if (item.element.parentElement) containers.add(item.element.parentElement)
  for (const box of containers) {
    let offset = 0
    const toasts = Array.from(box.querySelectorAll<HTMLElement>(":scope > .ud-toast:not([data-closing])")).reverse()
    for (const toast of toasts) {
      toast.style.setProperty("--toast-stack-offset", `${offset}px`)
      offset += toast.getBoundingClientRect().height + 8
    }
  }
}

function place(element: HTMLElement, into: HTMLElement): void {
  into.appendChild(element)
  if (supportsPopover()) {
    try {
      element.showPopover()
    } catch {
      // Already shown, or not connected: the list fallback still shows it.
    }
  }
}

function closeToast(id: string): void {
  const item = shown.get(id)
  if (!item) return
  shown.delete(id)
  item.timer?.cancel()
  if (item.element.contains(doc().activeElement)) focused = false
  if (item.element.matches(":hover")) hovered = Math.max(0, hovered - 1)
  item.onClose?.()
  const element = item.element
  element.setAttribute("data-closing", "")
  const leave = readDurationMs(doc().documentElement, "--motion-duration-fast", 0)
  window.setTimeout(() => {
    if (supportsPopover() && element.matches(":popover-open")) {
      try {
        element.hidePopover()
      } catch {
        // Gone already.
      }
    }
    element.remove()
    layout()
  }, leave)
  layout()
  updateWaiting()
}

function toastElement(tone: ToastTone, title: string, options: { description?: string; lang: ToastLanguage; words: ToastWords; action?: { label: string; shortcut: boolean }; hold?: boolean; assertive?: boolean; pageLang: boolean; from?: Element | null }): HTMLElement {
  const element = doc().createElement("div")
  element.className = "ud-toast"
  if (supportsPopover()) element.setAttribute("popover", "manual")
  element.setAttribute("data-tone", tone)
  if (!options.pageLang) element.setAttribute("lang", options.lang)
  for (const [name, value] of regionOf(options.from)) element.setAttribute(name, value)
  // A hold is the task scenario's, whatever region it came from.
  if (options.hold) element.setAttribute("data-scenario", "task")
  if (options.assertive) element.setAttribute("role", "alert")
  const icon =
    tone === "plain"
      ? ""
      : `<span class="ud-badge ud-badge-icon ud-badge-${tone} ud-toast-icon" role="img"${attr("aria-label", TONE_WORDS[options.lang][tone])}></span>`
  const description = options.description ? `<p class="ud-toast-description">${esc(options.description)}</p>` : ""
  const action = options.action
    ? `<button class="ud-btn ud-btn-ghost ud-toast-action" type="button" data-ud-toast-action${attr("aria-keyshortcuts", options.action.shortcut ? "Control+Z Meta+Z" : null)}${attr("title", options.action.shortcut ? undoKeys(options.lang) : null)}>${esc(options.action.label)}</button>`
    : ""
  element.innerHTML =
    `${icon}<div class="ud-toast-text"><p class="ud-toast-title">${esc(title)}</p>${description}</div>` +
    `<div class="ud-toast-actions">${action}<button class="ud-btn ud-btn-ghost ud-btn-icon ud-toast-close" type="button" data-ud-toast-close${attr("aria-label", options.words.close)}></button></div>` +
    (options.hold ? `<span class="ud-toast-countdown" aria-hidden="true"></span>` : "")
  element.addEventListener("pointerenter", () => {
    hovered += 1
    updateWaiting()
  })
  element.addEventListener("pointerleave", () => {
    hovered = Math.max(0, hovered - 1)
    updateWaiting()
  })
  element.addEventListener("focusin", () => {
    focused = true
    updateWaiting()
  })
  element.addEventListener("focusout", (event) => {
    if (element.contains(event.relatedTarget as Node | null)) return
    focused = false
    updateWaiting()
  })
  return element
}

function present(id: string, element: HTMLElement, onClose?: () => void): Shown {
  const previous = shown.get(id)
  if (previous) {
    // Replaced in place: no close, no commit; the new toast takes its spot.
    shown.delete(id)
    previous.timer?.cancel()
    previous.element.remove()
  }
  const item: Shown = { id, element, timer: null, onClose }
  shown.set(id, item)
  place(element, container())
  // Three at once: the oldest leaves. Its undo stays on the stack, so Ctrl+Z still reaches it.
  const open = Array.from(shown.values())
  if (open.length > VISIBLE) for (const old of open.slice(0, open.length - VISIBLE)) closeToast(old.id)
  layout()
  return item
}

function show(tone: ToastTone, title: string, options: ToastOptions = {}): string {
  const { lang, words } = wordsFor(options.from, options.lang, options.words)
  const id = options.id ?? `ud-toast-${nextId++}`
  const element = toastElement(tone, title, {
    description: options.description,
    lang,
    words,
    action: options.action ? { label: options.action.label, shortcut: false } : undefined,
    assertive: options.assertive,
    pageLang: !options.lang && !options.from,
    from: options.from,
  })
  const item = present(id, element, options.onDismiss)
  element.querySelector("[data-ud-toast-close]")?.addEventListener("click", () => closeToast(id))
  element.querySelector("[data-ud-toast-action]")?.addEventListener("click", () => {
    options.action?.onClick()
    closeToast(id)
  })
  const duration = options.duration ?? (tone === "danger" ? Infinity : readDurationMs(doc().documentElement, "--toast-duration", HOLD_FALLBACK_MS.toast))
  if (Number.isFinite(duration)) {
    item.timer = createPausableTimer(duration, () => closeToast(id))
    if (waiting) item.timer.pause()
  }
  return id
}

// ---------------------------------------------------------------------------------------------
// Undo

interface UndoRecord {
  toastId: string
  hold: boolean
  undone: boolean
  committed: boolean
  onCommit?: () => void
  words: ToastWords
  /** The words' language, so the toast that says it was undone speaks it too. */
  lang: ToastLanguage
  /** Where the change came from, so that toast keeps its region. */
  from?: Element | null
  /** The caller's words for a failure (Δ-279). */
  reason?: (error: unknown) => string | undefined
}

const records = new Map<string, UndoRecord>()
let nextUndo = 1

function commit(record: UndoRecord): void {
  if (record.undone || record.committed) return
  record.committed = true
  record.onCommit?.()
}

/** The line under a failed undo or redo: the caller's reason, else the title; a reason that throws keeps the title (Δ-279). */
function failureLine(record: UndoRecord | undefined, error: unknown, title: string): string {
  if (!record || !record.reason) return title
  try {
    return record.reason(error) || title
  } catch {
    return title
  }
}

/** Undoes one entry: closes its toast, runs it, then says so; a failure says so, in the caller's words when given, and stays. A redoable entry keeps its record. */
async function runUndo(entry: UndoEntry): Promise<void> {
  const record = records.get(entry.id)
  const words = record?.words ?? wordsFor(null, undefined, undefined).words
  // In the undo toast's language, not the page's: "Succès" and "Annulé" together.
  const said = { description: entry.title, words, lang: record?.lang, from: record?.from }
  try {
    await undoStack.undo(entry)
    show("success", words.undone, said)
  } catch (error) {
    show("danger", words.undoFailed, { ...said, description: failureLine(record, error, entry.title) })
  } finally {
    if (!entry.redo) records.delete(entry.id)
  }
}

/** Redoes the newest undone entry, then says "Rétabli : <titre>" for --toast-duration; a failure stays. */
async function runRedo(): Promise<void> {
  const entry = undoStack.peekRedo()
  if (!entry) return
  const record = records.get(entry.id)
  const { lang, words } = record ? { lang: record.lang, words: record.words } : wordsFor(null, undefined, undefined)
  const said = { words, lang, from: record?.from }
  try {
    await undoStack.redo()
    if (record) record.undone = false
    show("success", redoneTitle(words, lang, entry.title), said)
  } catch (error) {
    records.delete(entry.id)
    show("danger", words.redoFailed, { ...said, description: failureLine(record, error, entry.title) })
  }
}

/** The entry each group's toast shows now. */
const groupShown = new Map<string, string>()

function undo(title: string, onUndo: () => void | Promise<void>, options: UndoOptions = {}): string {
  const id = options.id ?? (options.group ? `${options.group}-${nextUndo++}` : `undo-${nextUndo++}`)
  const toastId = options.group ? `undo-toast-group-${options.group}` : `undo-toast-${id}`
  const { lang, words } = wordsFor(options.from, options.lang, options.words)
  if (options.group) groupShown.set(options.group, id)
  const record: UndoRecord = { toastId, hold: Boolean(options.hold), undone: false, committed: false, onCommit: options.onCommit, words, lang, from: options.from, reason: options.reason }
  records.set(id, record)
  const redo = options.redo && !options.hold ? options.redo : undefined
  const entry: UndoEntry = {
    id,
    title,
    undo: async () => {
      record.undone = true
      // A group's toast closes only when it still shows this change.
      if (!options.group || groupShown.get(options.group) === id) closeToast(toastId)
      await onUndo()
    },
    redo: redo
      ? async () => {
          await redo()
        }
      : undefined,
  }
  undoStack.push(entry)
  const element = toastElement("plain", title, {
    description: options.description,
    lang,
    words,
    action: { label: options.label ?? words.undo, shortcut: true },
    hold: record.hold,
    pageLang: !options.lang && !options.from,
    from: options.from,
  })
  // Closed by its button, by a fourth toast or by its window: a hold sends its change then.
  const item = present(toastId, element, () => {
    if (record.hold) commit(record)
  })
  element.querySelector("[data-ud-toast-close]")?.addEventListener("click", () => closeToast(toastId))
  element.querySelector("[data-ud-toast-action]")?.addEventListener("click", () => void runUndo(entry))
  // The window as the tokens give it: a hold reads the task scenario's --task-undo-window from the toast.
  const ms = record.hold ? readDurationMs(element, "--task-undo-window", HOLD_FALLBACK_MS.task) : readDurationMs(doc().documentElement, "--undo-window", HOLD_FALLBACK_MS.undo)
  item.timer = createPausableTimer(ms, () => {
    commit(record)
    closeToast(toastId)
  })
  if (waiting) {
    item.timer.pause()
    element.setAttribute("data-paused", "")
  }
  return id
}

type ToastCall = (title: string, options?: ToastOptions) => string

/** The toast calls: toast() plain, success, info, warning, error (stays), undo, dismiss. */
export const toast = Object.assign(((title, options) => show("plain", title, options)) as ToastCall, {
  message: ((title, options) => show("plain", title, options)) as ToastCall,
  success: ((title, options) => show("success", title, options)) as ToastCall,
  info: ((title, options) => show("info", title, options)) as ToastCall,
  warning: ((title, options) => show("warning", title, options)) as ToastCall,
  error: ((title, options) => show("danger", title, options)) as ToastCall,
  undo,
  /** Closes one toast by its id (an undo toast by the id toast.undo returned), or all of them. */
  dismiss(id?: string) {
    if (id === undefined) {
      for (const key of Array.from(shown.keys())) closeToast(key)
      return
    }
    closeToast(shown.has(id) ? id : `undo-toast-${id}`)
  },
})

/** Undoes the newest change on the stack, as Ctrl+Z does. False when there is none. */
export function undoLast(): boolean {
  const entry = undoStack.peek()
  if (!entry) return false
  void runUndo(entry)
  return true
}

/** Redoes the newest undone change, as Ctrl or Cmd+Shift+Z and Ctrl+Y do. False when there is none. */
export function redoLast(): boolean {
  if (!undoStack.canRedo) return false
  void runRedo()
  return true
}

function onKey(event: KeyboardEvent): void {
  if (shouldHandleRedoKey(event)) {
    if (!undoStack.canRedo) return
    event.preventDefault()
    redoLast()
    return
  }
  if (!shouldHandleUndoKey(event)) return
  if (!undoStack.peek()) return
  event.preventDefault()
  undoLast()
}

/** When a dialog closes, its toasts come back to the region. */
function onDialogClosed(event: Event): void {
  const dialog = event.target as HTMLElement
  const slot = dialog.querySelector<HTMLElement>(":scope > .ud-toast-slot")
  if (!slot) return
  const moving = Array.from(slot.querySelectorAll<HTMLElement>(":scope > .ud-toast:not([data-closing])"))
  if (moving.length === 0) return
  const target = container()
  for (const element of moving) place(element, target)
  layout()
}

let bound: Document | null = null

/** Makes the region where the page has none, and listens for Ctrl+Z once per document. */
export function mount(root: ParentNode): void {
  const d = root instanceof Document ? root : (root as Node).ownerDocument
  if (!d) return
  for (const found of within(root, ".ud-toast-region")) if (!found.hasAttribute("role")) found.setAttribute("role", "status")
  if (bound === d) return
  bound = d
  region()
  d.addEventListener("keydown", onKey)
  d.addEventListener("visibilitychange", updateWaiting)
  d.addEventListener("ud-closed", onDialogClosed)
  window.addEventListener("resize", layout)
}

/** Clears every toast, record and listener: for a test that builds a new document. */
export function reset(): void {
  for (const item of shown.values()) {
    item.timer?.cancel()
    item.element.remove()
  }
  shown.clear()
  records.clear()
  groupShown.clear()
  undoStack.clear()
  hovered = 0
  focused = false
  waiting = false
  if (bound) {
    bound.removeEventListener("keydown", onKey)
    bound.removeEventListener("visibilitychange", updateWaiting)
    bound.removeEventListener("ud-closed", onDialogClosed)
  }
  bound = null
}
