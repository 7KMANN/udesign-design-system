// The edit model with no React (wave 4, roadmap spec 13, D-97 proposed): what a key does while a
// value is edited in place, whether a commit saves, and what a refusal puts back. EditableText
// (editable-text.tsx) runs it; a product's own in-place field can run it too.
//
// Kaleb, undo: "Apply now, 8s Annuler toast (Recommended)". A change applies at once; the page
// offers Annuler for 8s and Ctrl or Cmd+Z after. Deletes, invoices and money confirm first, so
// they never come through here.
//
// - States: idle (the value shows as text), editing (a field holds the draft), pending (the new
//   value shows at once while the page saves it).
// - Keys (editKey): Enter saves; in a multiline field Enter is a new line and Ctrl or Cmd+Enter
//   saves. Escape puts the value back. Tab saves on the blur it causes and moves on. A key typed
//   while an input method composes (Japanese, an accent dead key) is the method's, never ours.
// - A commit (planCommit): an unchanged value saves nothing; an empty required value stays in edit,
//   invalid; anything else saves, its text normalised (one line trimmed, several lines trimmed at
//   the end only, so an intended indent stays).
// - A refusal (afterRefusal) restores the value the person saw before the edit.

export type EditMode = "idle" | "editing" | "pending"

/** What a key does in the field: save, put the value back, save on the blur Tab causes, or nothing of ours. */
export type EditKeyAction = "save" | "cancel" | "tab" | null

/** The parts of a keyboard event the model reads, so a test or a plain script can pass its own. */
export interface EditKeyEvent {
  key: string
  ctrlKey?: boolean
  metaKey?: boolean
  shiftKey?: boolean
  altKey?: boolean
  isComposing?: boolean
}

/** The key's action in the field. */
export function editKey(event: EditKeyEvent, multiline = false): EditKeyAction {
  if (event.isComposing) return null
  switch (event.key) {
    case "Escape":
      return "cancel"
    case "Tab":
      return "tab"
    case "Enter":
      if (event.altKey) return null
      if (multiline) return event.ctrlKey || event.metaKey ? "save" : null
      return "save"
    default:
      return null
  }
}

/** Does this key, pressed on the value at rest, start editing? Enter (also the button's own click) and F2. */
export function startsEdit(event: EditKeyEvent): boolean {
  if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return false
  return event.key === "F2" || event.key === "Enter"
}

/** The text as it is saved: one line trimmed; several lines trimmed at the end only. */
export function normalizeText(text: string, multiline = false): string {
  return multiline ? text.replace(/\s+$/u, "") : text.trim()
}

/** The same value once normalised: nothing to save. */
export function unchanged(next: string, previous: string, multiline = false): boolean {
  return normalizeText(next, multiline) === normalizeText(previous, multiline)
}

export interface CommitOptions {
  multiline?: boolean
  /** An empty value may not save: it stays in edit, invalid. */
  required?: boolean
}

/** What a commit does: nothing (unchanged), stays in edit (invalid), or saves `next`. */
export type CommitPlan = { kind: "unchanged" } | { kind: "invalid" } | { kind: "save"; next: string }

export function planCommit(draft: string, previous: string, options: CommitOptions = {}): CommitPlan {
  const next = normalizeText(draft, options.multiline)
  if (options.required && next === "") return { kind: "invalid" }
  if (next === normalizeText(previous, options.multiline)) return { kind: "unchanged" }
  return { kind: "save", next }
}

/** What a refused save puts back: the value the person saw before the edit, never the draft. */
export function afterRefusal(previous: string): { mode: EditMode; shown: string } {
  return { mode: "idle", shown: previous }
}

/** The reason a refusal gives, from what the page's promise rejected with. */
export function refusalReason(error: unknown): string | undefined {
  if (typeof error === "string" && error.trim()) return error
  if (error instanceof Error && error.message.trim()) return error.message
  return undefined
}

export type EditLanguage = "fr" | "en"

/** The words' language from the nearest lang, else <html lang>: English only when it starts with "en". */
export function editLanguageOf(from?: Element | null): EditLanguage {
  const lang =
    from?.closest("[lang]")?.getAttribute("lang") ?? (typeof document === "undefined" ? "" : document.documentElement.lang)
  return /^en\b/i.test(lang ?? "") ? "en" : "fr"
}
