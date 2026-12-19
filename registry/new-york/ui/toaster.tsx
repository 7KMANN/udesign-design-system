"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import { Toaster as Sonner, toast as sonner, useSonner } from "sonner"

import { toneClasses, toneIcons, type UDesignTone } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { kbdLabel, kbdPlatform } from "@/components/ui/kbd"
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
} from "@/components/ui/undo-core"
import { readRegionAttributes, useTopOverlayHost, type RegionAttributes } from "@/components/ui/use-overlay"
import { cn } from "@/lib/utils"

// The Toaster and the undo toast (wave 2, W2-19; roadmap spec 6; D-77 proposed: Kaleb, Q3, "Apply
// now, 8s Annuler toast (Recommended)"). sonner draws the stack, the swipe and the region; this file
// draws every toast in the system's look and owns the undo model (undo-core.ts).
//
// - Mounted once in the app root. Bottom end, 16px from the edges plus the safe area, 340 wide (the
//   screen minus 32 below 600px), 3 visible, at --z-toast. A polite region, named "Notifications"
//   while it holds a toast (Δ-250). Behind the front toast, a collapsed stack's toasts hold no
//   control (sonner scales them to 0.95, under 44px); the stack opens on hover and while the focus
//   is in it.
// - A toast: --popover, --shadow-3, --radius-lg; the tone's icon (Badge B's, one per tone) with its
//   word for a screen reader; the title 14/20 at 500, an optional muted line; at most one ghost
//   action and a ghost close. Never the accent. No countdown bar but a tick's hold (the task
//   scenario's, D-65).
// - Time: success and info --toast-duration (5s); an undo --undo-window (8s); an error stays until
//   closed. Every timer waits while the pointer is on the toasts or the focus is in them. sonner
//   waits on hover only, so the Toaster also tells it about focus.
// - toast.undo(title, onUndo, options) applies nothing itself: the change has already applied. It
//   pushes an entry on the document's undo stack and shows the toast with "Annuler". Ctrl or Cmd+Z
//   undoes the newest entry while the toast is open and after it closed, outside a text field.
// - Redo (wave 5 slice 4, W3-36): toast.undo's `redo` makes the entry redoable. Ctrl or Cmd+Shift+Z,
//   or Ctrl+Y, outside a text field, re-applies the newest undone entry and says "Rétabli : <titre>"
//   for --toast-duration (5s); a new change empties the redo stack (undo-core.ts). `group` lets edits
//   share one toast, each its own entry: the edit grid's cells, so Ctrl+Z walks back one at a time.
// - While a Dialog, a Sheet or a Drawer is open, everything outside it is inert, so the Toaster moves
//   into that host's toast slot (use-overlay.tsx) and the toast stays reachable.
// - sonner's own toast() calls keep working: they take this look through the Toaster's classes.

/** The tones a toast shows. "plain" shows no icon. */
export type ToastTone = Extract<UDesignTone, "neutral" | "info" | "success" | "warning" | "danger"> | "plain"

/** The words a screen reader hears for each tone's icon. */
const TONE_WORDS: Record<ToastLanguage, Record<Exclude<ToastTone, "plain">, string>> = {
  fr: { neutral: "Note", info: "Information", success: "Succès", warning: "Attention", danger: "Erreur" },
  en: { neutral: "Note", info: "Information", success: "Success", warning: "Warning", danger: "Error" },
}

// ---------------------------------------------------------------------------------------------
// The look

// The toast's own box is sonner's <li>: these classes reach it through toastOptions.className, so a
// toast fired with sonner's toast() looks the same. sonner's stylesheet loads after ours, so the
// motion and the focus shadow it sets are overridden with !. A tick's hold is the task tool's, so
// its box takes the scenario's corner (D-65 departure 1): the <li> sits outside the scenario's
// region, so Toast copies its data-scenario onto the <li>, where --task-radius then reads the token
// wherever the toast is drawn. The 6px fallback is for a page on tokens older than the scenario.
const toastBoxClasses = cn(
  "w-[var(--width)] overflow-hidden rounded-[var(--radius-lg)] has-[[data-scenario=task]]:rounded-[var(--task-radius,6px)] border border-[var(--overlay-border,var(--border))] bg-[var(--popover)] text-[var(--popover-foreground)] [box-shadow:var(--shadow-3)] focus-visible:![box-shadow:var(--shadow-3)]",
  "[--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)]",
  "focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)]",
  // Behind the front toast, while the stack is collapsed, a toast holds no control (Δ-250): sonner
  // scales it to 0.95 and shows only its edge, so its buttons would be tappable under 44px. They
  // come back when the stack opens (hover, or the focus in it).
  "[&[data-front=false][data-expanded=false]_button]:invisible",
  // Enters on standard with the enter easing, leaves on fast (roadmap spec 6). The durations are 0
  // under reduced motion, as sonner's own rule also stops them.
  "![transition-property:transform,opacity,height] ![transition-duration:var(--motion-duration-standard)] ![transition-timing-function:var(--motion-easing-enter)]",
  "data-[removed=true]:![transition-duration:var(--motion-duration-fast)] data-[removed=true]:![transition-timing-function:var(--motion-easing-exit)]",
)

// A toast fired with sonner's own toast() has sonner's parts; these give them the same look. A toast
// drawn by this file (a Toast inside sonner's content) brings its own padding.
const sonnerPartClasses = {
  toast: cn(toastBoxClasses, "flex items-center gap-2 py-2 ps-3 pe-2 has-[[data-slot=toast]]:p-0"),
  content: "flex min-w-0 flex-1 flex-col",
  title: "text-[length:var(--text-body,1rem)] leading-[var(--text-body-leading,1.5rem)] font-medium",
  description: "text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]",
  icon: "flex size-4 shrink-0 items-center justify-center self-start mt-0.5 [&_svg]:size-4",
  actionButton:
    "inline-flex h-[var(--control-height)] min-h-[var(--touch-target-min)] shrink-0 cursor-pointer items-center rounded-[var(--radius)] px-[var(--control-padding-x-compact,0.75rem)] text-[length:var(--text-body,1rem)] font-medium hover:bg-[var(--interactive-hover)] active:bg-[var(--interactive-pressed)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-[color:var(--interactive-focus)]",
  cancelButton:
    "inline-flex h-[var(--control-height)] min-h-[var(--touch-target-min)] shrink-0 cursor-pointer items-center rounded-[var(--radius)] px-[var(--control-padding-x-compact,0.75rem)] text-[length:var(--text-body,1rem)] font-medium hover:bg-[var(--interactive-hover)] active:bg-[var(--interactive-pressed)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-[color:var(--interactive-focus)]",
  // A toast drawn by this file renders inside sonner's content and title parts: they add no box.
  custom: "contents",
} as const

export interface ToastProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">, RegionAttributes {
  /** The tone's icon (Badge B's, one per tone). plain: none. */
  tone?: ToastTone
  /** What happened, as a noun and a past participle: "Commande archivée". */
  title: React.ReactNode
  /** An optional muted line under the title. */
  description?: React.ReactNode
  /** The one action, a ghost button: "Annuler". */
  action?: { label: React.ReactNode; onClick?: () => void; disabled?: boolean }
  /**
   * The action is Ctrl or Cmd+Z: aria-keyshortcuts, and its title in the platform's words ("Ctrl+Z",
   * "⌘Z"). No keycaps in the toast (v5.2.0, P-18): they cost its text the line.
   */
  shortcut?: boolean
  /** Shows the close button, with this name ("Fermer"). */
  closeLabel?: string
  onClose?: () => void
  /** The language of the tone's word and the shortcut's words. Defaults to <html lang>. */
  lang?: ToastLanguage
  /** A tick's hold (D-65): the task scenario's countdown bar over --task-undo-window. */
  hold?: boolean
  /** The hold waits: the bar stops where it is. */
  paused?: boolean
  /** An error that stops the work: announced at once, not after what is being read. */
  assertive?: boolean
}

/**
 * One toast as it looks, with no timer and no stack: what the Toaster renders inside sonner's <li>,
 * and what a docs page draws to show the parts. Its box (surface, corners, shadow) is the <li>'s, so
 * a Toast on its own takes the box from className.
 */
const noSubscription = () => () => undefined

const Toast = React.forwardRef<HTMLDivElement, ToastProps>(
  ({ action, assertive, className, closeLabel, description, "data-scenario": scenario, hold, lang, onClose, paused, shortcut, title, tone = "plain", ...props }, ref) => {
    const language = lang ?? toastLanguage()
    // The platform after hydration, as Kbd reads it: the server says Ctrl, a Mac swaps in ⌘ on the client.
    const platform = React.useSyncExternalStore(noSubscription, () => kbdPlatform(), () => "other" as const)
    const undoKeys = platform === "mac" ? `${kbdLabel("mod", platform, language)}Z` : `${kbdLabel("mod", platform, language)}+Z`
    const Icon = tone === "plain" ? null : toneIcons[tone]
    const region = hold ? "task" : scenario
    const own = React.useRef<HTMLDivElement | null>(null)
    const setRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        own.current = node
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      },
      [ref],
    )
    // sonner's <li> draws the box (surface, corner, shadow) and takes no attribute of ours, so the
    // scenario is copied onto it before paint: a scenario's tokens compile only under its attribute,
    // and the box's corner must read them, not a fallback (wave 2 open issue 8).
    React.useLayoutEffect(() => {
      const box = own.current?.closest("[data-sonner-toast]")
      if (!box) return
      if (region) box.setAttribute("data-scenario", region)
      else box.removeAttribute("data-scenario")
    }, [region])
    return (
      <div
        ref={setRef}
        data-slot="toast"
        data-tone={tone}
        // A toast in another language than the page says so, for the screen reader's voice.
        lang={lang}
        // The hold is the task scenario's (D-65): its tokens, its countdown bar. Otherwise the region
        // the toast came from (show's and undo's `from`), as a portalled popup copies it (Δ-109).
        data-scenario={region}
        data-paused={paused || undefined}
        role={assertive ? "alert" : undefined}
        // The text keeps at least 8rem: where the actions leave it less (presentation's larger type),
        // they wrap under it, at the end, so a two-word title is not broken over two lines.
        className={cn("relative flex w-full flex-wrap items-center gap-x-2 gap-y-1 py-2 ps-3 pe-2", className)}
        {...props}
      >
        {Icon && tone !== "plain" ? (
          <span data-slot="toast-icon" className="flex size-4 shrink-0 items-center justify-center self-start mt-0.5">
            <Icon aria-hidden="true" className={cn("size-4", toneClasses[tone].icon)} />
            <span className="sr-only">{`${TONE_WORDS[language][tone]}${language === "fr" ? "\u00a0: " : ": "}`}</span>
          </span>
        ) : null}
        <div className="flex min-w-0 flex-[1_1_8rem] flex-col">
          <p data-slot="toast-title" className="m-0 line-clamp-2 text-[length:var(--text-body,1rem)] leading-[var(--text-body-leading,1.5rem)] font-medium [overflow-wrap:anywhere]">
            {title}
          </p>
          {description ? (
            <p data-slot="toast-description" className="m-0 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)] [overflow-wrap:anywhere]">
              {description}
            </p>
          ) : null}
        </div>
        {action || onClose ? (
          <div data-slot="toast-actions" className="ms-auto flex shrink-0 items-center gap-2">
            {action ? (
              <Button
                type="button"
                variant="ghost"
                size="compact"
                data-slot="toast-action"
                disabled={action.disabled}
                aria-keyshortcuts={shortcut ? "Control+Z Meta+Z" : undefined}
                title={shortcut ? undoKeys : undefined}
                onClick={action.onClick}
                // sonner starts a swipe on a press inside the toast; a press on a button is not one.
                onPointerDown={(event) => event.stopPropagation()}
              >
                {action.label}
              </Button>
            ) : null}
            {onClose ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                data-slot="toast-close"
                aria-label={closeLabel ?? TOAST_WORDS[language].close}
                onClick={onClose}
                onPointerDown={(event) => event.stopPropagation()}
                className="shrink-0 text-[var(--muted-foreground)]"
              >
                <X aria-hidden="true" className="size-4" />
              </Button>
            ) : null}
          </div>
        ) : null}
        {hold ? (
          // A hold drawn as a draining bar, linear over --task-undo-window (D-65 departure 8): a
          // countdown that eases misstates the time left. Hidden under reduced motion.
          <span
            aria-hidden="true"
            data-slot="toast-countdown"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[var(--muted-foreground)] opacity-40 [animation:ud-toast-countdown_var(--task-undo-window)_linear_forwards] [[data-paused]>&]:[animation-play-state:paused] motion-reduce:hidden"
          />
        ) : null}
      </div>
    )
  },
)
Toast.displayName = "Toast"

// ---------------------------------------------------------------------------------------------
// The Toaster's state, shared by every toast: the words, and whether the timers wait.

let toasterWords: Partial<ToastWords> = {}
let toasterLang: ToastLanguage | undefined

function wordsFor(from?: Element | null, lang?: ToastLanguage, overrides?: Partial<ToastWords>): { lang: ToastLanguage; words: ToastWords } {
  const language = lang ?? (from ? toastLanguage(from) : (toasterLang ?? toastLanguage()))
  return { lang: language, words: { ...TOAST_WORDS[language], ...toasterWords, ...overrides } }
}

// The timers wait while the pointer is on the toasts, the focus is in them, or the page is hidden.
let waiting = false
const waitListeners = new Set<() => void>()
function setWaiting(next: boolean) {
  if (next === waiting) return
  waiting = next
  waitListeners.forEach((listener) => listener())
}
const subscribeWaiting = (listener: () => void) => {
  waitListeners.add(listener)
  return () => {
    waitListeners.delete(listener)
  }
}
const getWaiting = () => waiting
const notWaiting = () => false

function useWaiting(): boolean {
  return React.useSyncExternalStore(subscribeWaiting, getWaiting, notWaiting)
}

const root = () => (typeof document === "undefined" ? null : document.documentElement)

// ---------------------------------------------------------------------------------------------
// The toast calls

type ToastId = string | number

export interface ToastOptions {
  /** A toast with the id of an open one replaces it. */
  id?: ToastId
  /** The muted line under the title. */
  description?: React.ReactNode
  /** How long it stays, in ms. Defaults: --toast-duration; Infinity for an error. */
  duration?: number
  /** The one ghost action. */
  action?: { label: React.ReactNode; onClick: () => void }
  /** An error that stops the work: announced at once. */
  assertive?: boolean
  /**
   * The element the change came from: its nearest lang picks the words, and the toast copies its
   * region (the nearest data-density, data-density-default and data-scenario), so a toast fired in
   * a compact region or the task scenario looks as that region does.
   */
  from?: Element | null
  /** The language of the words, over <html lang>. */
  lang?: ToastLanguage
  /** Any word, over the language's. */
  words?: Partial<ToastWords>
  onDismiss?: () => void
  onAutoClose?: () => void
}

function show(tone: ToastTone, title: React.ReactNode, options: ToastOptions = {}): ToastId {
  const { lang, words } = wordsFor(options.from, options.lang, options.words)
  const duration =
    options.duration ?? (tone === "danger" ? Infinity : readDurationMs(root(), "--toast-duration", HOLD_FALLBACK_MS.toast))
  return sonner.custom(
    (id) => (
      <Toast
        {...readRegionAttributes(options.from)}
        tone={tone}
        title={title}
        description={options.description}
        lang={lang}
        assertive={options.assertive}
        closeLabel={words.close}
        onClose={() => sonner.dismiss(id)}
        action={
          options.action
            ? {
                label: options.action.label,
                onClick: () => {
                  options.action?.onClick()
                  sonner.dismiss(id)
                },
              }
            : undefined
        }
      />
    ),
    { id: options.id, duration, onDismiss: options.onDismiss, onAutoClose: options.onAutoClose, classNames: { content: sonnerPartClasses.custom, title: sonnerPartClasses.custom } },
  )
}

export interface UndoOptions {
  /** A toast.undo with the id of an open one replaces it and starts its window again (a batch). */
  id?: string
  /**
   * Changes that share one toast: a new one replaces the open toast of its group, and each stays its
   * own entry on the stack, so Ctrl or Cmd+Z walks them back one at a time (an edit grid's cells).
   */
  group?: string
  /** Applies the change again after an undo: Ctrl or Cmd+Shift+Z, or Ctrl+Y. Not with hold. */
  redo?: () => void | Promise<void>
  /** The action's label. Defaults to "Annuler" / "Undo". */
  label?: React.ReactNode
  /** The muted line under the title. */
  description?: React.ReactNode
  /**
   * A tick's hold (D-65 departure 8): the window is --task-undo-window (3s) with the countdown bar,
   * the change is sent by onCommit when it ends, and an undo inside it sends nothing.
   */
  hold?: boolean
  /** Runs when the window ends without an undo, or the toast is closed: the hold's change is sent. */
  onCommit?: () => void
  /**
   * Why an undo or a redo failed, in the caller's words (v5.1.0, Δ-279 proposed): given what onUndo
   * (or redo) threw, it returns the line under "Impossible d'annuler" ("Maya l'a déjà expédiée") in
   * place of the change's title. undefined keeps the title. A raw error message never shows on its own.
   */
  reason?: (error: unknown) => string | undefined
  /** The element the change came from: its nearest lang picks the words, and the toast copies its region. */
  from?: Element | null
  lang?: ToastLanguage
  words?: Partial<ToastWords>
}

interface UndoRecord {
  toastId: ToastId
  /** Counts the toast.undo calls with this id: each one starts the window again. */
  revision: number
  hold: boolean
  open: boolean
  undone: boolean
  committed: boolean
  timer: PausableTimer | null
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
let nextUndoId = 1
/** The entry each group's toast shows now. */
const groupShown = new Map<string, string>()

function commit(record: UndoRecord) {
  if (record.undone || record.committed) return
  record.committed = true
  record.onCommit?.()
}

/**
 * The line under a failed undo or redo: the caller's reason for what was thrown, else the change's
 * title. A reason that throws, or returns nothing, keeps the title (Δ-279).
 */
function failureLine(record: UndoRecord | undefined, error: unknown, title: string): string {
  if (!record?.reason) return title
  try {
    return record.reason(error) || title
  } catch {
    return title
  }
}

/**
 * Undoes one entry: closes its toast, runs it, then says so; a failure says so, in the caller's
 * words when it gave a reason, and stays. A redoable entry moves to the redo stack (undo-core.ts)
 * and keeps its record, for the words of its redo.
 */
async function runUndo(entry: UndoEntry): Promise<void> {
  const record = records.get(entry.id)
  const words = record?.words ?? wordsFor().words
  // In the undo toast's language, not the page's: "Succès : Annulé", never "Success : Annulé".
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
  const { lang, words } = record ? { lang: record.lang, words: record.words } : wordsFor()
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

/** The undo toast's window: its own timer, so it can wait on focus, start again for a batch, and commit a hold. */
function UndoWindow({ entryId, revision, ...view }: ToastProps & { entryId: string; revision: number }) {
  const waitingNow = useWaiting()
  const node = React.useRef<HTMLDivElement>(null)
  const mounted = React.useRef(false)
  React.useEffect(() => {
    const record = records.get(entryId)
    if (!record) return
    record.open = true
    // The window as the tokens give it, read where the toast is drawn: a hold reads the task
    // scenario's --task-undo-window from the toast itself.
    const ms = record.hold
      ? readDurationMs(node.current, "--task-undo-window", HOLD_FALLBACK_MS.task)
      : readDurationMs(root(), "--undo-window", HOLD_FALLBACK_MS.undo)
    record.timer?.cancel()
    record.timer = createPausableTimer(ms, () => {
      commit(record)
      sonner.dismiss(record.toastId)
    })
    if (getWaiting()) record.timer.pause()
    return () => {
      record.timer?.cancel()
    }
  }, [entryId, revision])
  React.useEffect(() => {
    const record = records.get(entryId)
    if (waitingNow) record?.timer?.pause()
    else record?.timer?.resume()
  }, [entryId, waitingNow])
  // Closed by its button or a swipe: the window ends, so a hold sends its change now. Checked a
  // task later, so React's development remount (StrictMode) does not read as a close.
  React.useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      setTimeout(() => {
        if (mounted.current) return
        const record = records.get(entryId)
        if (!record) return
        record.open = false
        if (record.hold) commit(record)
      }, 0)
    }
  }, [entryId])
  return <Toast ref={node} {...view} paused={waitingNow} key={revision} />
}

/**
 * Shows an undo toast for a change that has already applied, and puts the change on the undo stack.
 * Returns the entry's id. The action and Ctrl or Cmd+Z run onUndo; then "Annulé" shows, or
 * "Impossible d'annuler" stays when onUndo throws or rejects, with options.reason's words for it.
 */
function undo(title: string, onUndo: () => void | Promise<void>, options: UndoOptions = {}): string {
  const id = options.id ?? (options.group ? `${options.group}-${nextUndoId++}` : `undo-${nextUndoId++}`)
  const toastId = options.group ? `undo-toast-group-${options.group}` : `undo-toast-${id}`
  const { lang, words } = wordsFor(options.from, options.lang, options.words)
  // A group's earlier change keeps its entry, but its toast is now this one's.
  if (options.group) {
    const shown = records.get(groupShown.get(options.group) ?? "")
    if (shown && groupShown.get(options.group) !== id) {
      shown.open = false
      shown.timer?.cancel()
      shown.timer = null
    }
    groupShown.set(options.group, id)
  }
  const previous = records.get(id)
  const record: UndoRecord = {
    toastId,
    revision: (previous?.revision ?? 0) + 1,
    hold: Boolean(options.hold),
    open: previous?.open ?? false,
    undone: false,
    committed: false,
    timer: previous?.timer ?? null,
    onCommit: options.onCommit,
    words,
    lang,
    from: options.from,
    reason: options.reason,
  }
  records.set(id, record)
  const redo = options.redo && !options.hold ? options.redo : undefined
  const entry: UndoEntry = {
    id,
    title,
    undo: async () => {
      record.undone = true
      record.timer?.cancel()
      if (record.open) sonner.dismiss(toastId)
      record.open = false
      await onUndo()
    },
    redo: redo ? async () => void (await redo()) : undefined,
  }
  undoStack.push(entry)
  sonner.custom(
    () => (
      <UndoWindow
        {...readRegionAttributes(options.from)}
        entryId={id}
        revision={record.revision}
        title={title}
        description={options.description}
        lang={lang}
        hold={record.hold}
        shortcut
        closeLabel={words.close}
        onClose={() => sonner.dismiss(toastId)}
        action={{ label: options.label ?? words.undo, onClick: () => void runUndo(entry) }}
      />
    ),
    { id: toastId, duration: Infinity, classNames: { content: sonnerPartClasses.custom, title: sonnerPartClasses.custom } },
  )
  return id
}

type ToastCall = (title: React.ReactNode, options?: ToastOptions) => ToastId

/**
 * The toast calls. toast() and toast.message() show a plain toast; success, info and warning their
 * tone's icon; error stays until closed; undo is the undo toast. sonner's own toast() still works.
 */
const toast = Object.assign(((title, options) => show("plain", title, options)) as ToastCall, {
  message: ((title, options) => show("plain", title, options)) as ToastCall,
  success: ((title, options) => show("success", title, options)) as ToastCall,
  info: ((title, options) => show("info", title, options)) as ToastCall,
  warning: ((title, options) => show("warning", title, options)) as ToastCall,
  error: ((title, options) => show("danger", title, options)) as ToastCall,
  undo,
  dismiss: (id?: ToastId) => sonner.dismiss(id),
})

// ---------------------------------------------------------------------------------------------
// The Toaster

// One Ctrl+Z listener for the document, whatever number of Toasters is mounted. It redoes too:
// Ctrl or Cmd+Shift+Z, or Ctrl+Y, through the same guard (W3-36).
let keyListeners = 0
function onUndoKey(event: KeyboardEvent) {
  if (shouldHandleRedoKey(event)) {
    if (!undoStack.canRedo) return
    event.preventDefault()
    void runRedo()
    return
  }
  if (!shouldHandleUndoKey(event)) return
  const entry = undoStack.peek()
  if (!entry) return
  event.preventDefault()
  void runUndo(entry)
}

/** The element sonner draws into: in <body>, or in the toast slot of the topmost open host. */
function useToasterContainer(): HTMLElement | null {
  const [container, setContainer] = React.useState<HTMLElement | null>(null)
  const slot = useTopOverlayHost()?.toastSlot ?? null
  React.useEffect(() => {
    const node = document.createElement("div")
    node.setAttribute("data-slot", "toaster")
    node.style.display = "contents"
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the toasts' element is made in the browser after the first render, so the server's render and the first one in the browser agree
    setContainer(node)
    return () => node.remove()
  }, [])
  React.useLayoutEffect(() => {
    if (!container) return
    const target = slot ?? container.ownerDocument.body
    if (container.parentNode !== target) target.appendChild(container)
  }, [container, slot])
  return container
}

/**
 * sonner waits on hover only. The Toaster tells it about the focus too: a focus in the toasts reads
 * as the pointer arriving, a focus that leaves them as the pointer leaving, unless the pointer is
 * still there. The toasts' own timers (undo) read the same state. Returns whether the focus is in
 * the toasts: the stack stays open while it is (Δ-250), since sonner closes it whenever one toast
 * is left, and a toast that then arrives would put the focused control behind the front one.
 */
function useWaitOnFocus(container: HTMLElement | null): boolean {
  const [focusIn, setFocusIn] = React.useState(false)
  React.useEffect(() => {
    if (!container) return
    const doc = container.ownerDocument
    let hovered = false
    let focused = false
    const list = () => container.querySelector<HTMLElement>("[data-sonner-toaster]")
    const tell = (type: "mouseover" | "mouseout") => list()?.dispatchEvent(new MouseEvent(type, { bubbles: true, relatedTarget: null }))
    const update = () => setWaiting(hovered || focused || doc.visibilityState === "hidden")
    const onOver = (event: MouseEvent) => {
      if (!event.isTrusted) return
      hovered = true
      update()
    }
    const onOut = (event: MouseEvent) => {
      if (!event.isTrusted || container.contains(event.relatedTarget as Node | null)) return
      hovered = false
      update()
      // The pointer left but the focus stayed: sonner keeps waiting.
      if (focused) queueMicrotask(() => tell("mouseover"))
    }
    const onFocusIn = () => {
      if (focused) return
      focused = true
      setFocusIn(true)
      update()
      tell("mouseover")
    }
    const onFocusOut = (event: FocusEvent) => {
      if (container.contains(event.relatedTarget as Node | null)) return
      focused = false
      setFocusIn(false)
      update()
      if (!hovered) tell("mouseout")
    }
    container.addEventListener("mouseover", onOver)
    container.addEventListener("mouseout", onOut)
    container.addEventListener("focusin", onFocusIn)
    container.addEventListener("focusout", onFocusOut)
    doc.addEventListener("visibilitychange", update)
    return () => {
      container.removeEventListener("mouseover", onOver)
      container.removeEventListener("mouseout", onOut)
      container.removeEventListener("focusin", onFocusIn)
      container.removeEventListener("focusout", onFocusOut)
      doc.removeEventListener("visibilitychange", update)
      setWaiting(false)
      setFocusIn(false)
    }
  }, [container])
  return focusIn
}

export interface ToasterProps {
  /** Any word, over the language's: { undo: "Annuler", undone: "Annulé", ... }. */
  words?: Partial<ToastWords>
  /** The language of the words, over <html lang>. */
  lang?: ToastLanguage
  /** sonner's toaster id, for a second Toaster that shows only its own toasts. */
  id?: string
  className?: string
}

/** Mount once, in the app root. */
function Toaster({ className, id, lang, words }: ToasterProps) {
  const container = useToasterContainer()
  const focusIn = useWaitOnFocus(container)
  // The region is named while it holds a toast (Δ-250): an empty named region is a landmark with
  // nothing in it, read out in every open dialog's toast slot. Its aria-live stays, so the first
  // toast is still announced.
  const holding = useSonner().toasts.some((item) => (id ? item.toasterId === id : !item.toasterId))
  React.useEffect(() => {
    toasterWords = words ?? {}
    toasterLang = lang
  }, [words, lang])
  React.useEffect(() => {
    if (keyListeners++ === 0) window.addEventListener("keydown", onUndoKey)
    return () => {
      if (--keyListeners === 0) window.removeEventListener("keydown", onUndoKey)
    }
  }, [])
  if (!container) return null
  const { words: shown } = wordsFor(undefined, lang, words)
  // --toaster-inset-bottom is the page's: a screen with a standing bottom bar sets its height on
  // <html> and owns it (the task tool's phone bar does); no registry part writes it. The phone
  // BulkBar lifts the toasts by its own --bulk-bar-inset; the stack sits above the higher (Δ-249).
  const offset = {
    bottom: "calc(max(var(--toaster-inset-bottom, 0px), var(--bulk-bar-inset, 0px)) + 1rem + var(--safe-area-bottom, 0px))",
    right: "calc(1rem + env(safe-area-inset-right, 0px))",
    left: "calc(1rem + env(safe-area-inset-left, 0px))",
  }
  return createPortal(
    <Sonner
      id={id}
      position="bottom-right"
      visibleToasts={3}
      duration={readDurationMs(root(), "--toast-duration", HOLD_FALLBACK_MS.toast)}
      offset={offset}
      mobileOffset={offset}
      gap={8}
      customAriaLabel={holding ? shown.region : ""}
      // The stack opens while the focus is in it, as on hover (Δ-250).
      expand={focusIn}
      // The profile's font, not sonner's system stack.
      className={cn("![font-family:var(--font-body,inherit)]", className)}
      // Inline, as sonner writes its own: 340 wide, and under a modal's popups rather than sonner's
      // z-index of 999999999.
      style={{ "--width": "340px", zIndex: "var(--z-toast, 40)" } as React.CSSProperties}
      toastOptions={{ unstyled: true, closeButtonAriaLabel: shown.close, classNames: sonnerPartClasses }}
      icons={{
        success: <ToneIcon tone="success" />,
        info: <ToneIcon tone="info" />,
        warning: <ToneIcon tone="warning" />,
        error: <ToneIcon tone="danger" />,
      }}
    />,
    container,
  )
}

function ToneIcon({ tone }: { tone: Exclude<ToastTone, "plain"> }) {
  const Icon = toneIcons[tone]
  return <Icon aria-hidden="true" className={cn("size-4", toneClasses[tone].icon)} />
}

export { Toaster, Toast, toast, undoStack }
export type { ToastWords, ToastLanguage }
