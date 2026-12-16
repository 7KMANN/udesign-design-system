// Dialog, confirm and sheet for static pages (wave 2, W2-26, D-83): a native <dialog> opened with
// showModal(), the twins of the registry's Dialog, ConfirmDialog and Sheet, in the same look
// (ud-dialog, ud-sheet in dist/tokens.css). py/udstatic/dialog.py writes the same bytes.
//
//   <button class="ud-btn ud-btn-secondary" type="button" data-ud-open="adresse">Changer l'adresse</button>
//   <dialog class="ud-dialog" id="adresse" data-size="md" aria-labelledby="adresse-title">
//     <div class="ud-dialog-header"><h2 class="ud-dialog-title" id="adresse-title">Adresse de livraison</h2></div>
//     ... the body ...
//     <div class="ud-dialog-footer"><button class="ud-btn ud-btn-outline" type="button" data-ud-close>Annuler</button> ...</div>
//     <button class="ud-dialog-close" type="button" data-ud-close aria-label="Fermer"></button>
//   </dialog>
//
// - An opener names its dialog with data-ud-open="id" (commandfor needs Safari 26.2). Closing puts the
//   focus back on it.
// - data-ud-close closes, and so do Escape (the native cancel) and a press on the backdrop (closedby
//   is not in Safari), except on a confirm (role="alertdialog"), which is closed by a button or Escape.
// - data-ud-held on the dialog holds every way out while an action runs (D-40).
// - A confirm's form: on submit the dialog sends a "ud-confirm" event whose detail.waitUntil(promise)
//   holds it with the confirm pending; it closes when the promise resolves and shows the error inline
//   when it rejects. A form that posts to a server holds the dialog while the page leaves.
// - Each open dialog holds a toast slot (.ud-toast-slot, made at mount): a toast fired while it is open
//   shows inside it, since everything outside a modal dialog is inert.
// - A sheet (ud-sheet, data-side right, left or bottom) is the same dialog on the screen's edge, with
//   the same parts.

import { attr, claim, esc, pageLanguage, within, type StaticLanguage } from "./html"

export const DIALOG_WORDS: Record<StaticLanguage, { close: string; cancel: string; failed: string; region: string }> = {
  fr: { close: "Fermer", cancel: "Annuler", failed: "L'action a échoué", region: "Notifications" },
  en: { close: "Close", cancel: "Cancel", failed: "The action failed", region: "Notifications" },
}

export interface DialogOptions {
  id: string
  title: string
  /** The muted line under the title, tied to the dialog by aria-describedby. */
  description?: string
  /** The body, as markup (already escaped). */
  body?: string
  /** The footer's buttons, as markup (already escaped). */
  footer?: string
  /** sm 320, md 480 (default), lg 640. */
  size?: "sm" | "md" | "lg"
  closeLabel?: string
  /** No close button: the footer's buttons and Escape close it. */
  hideClose?: boolean
  lang?: StaticLanguage
}

export interface SheetOptions extends Omit<DialogOptions, "size"> {
  /** right (default), left, or bottom, which rounds its top corners. */
  side?: "right" | "left" | "bottom"
}

export interface ConfirmOptions {
  id: string
  /** A statement of what happens: "Supprimer 3 commandes". */
  title: string
  description?: string
  /** The confirm button; the title by default, since the label repeats the statement. */
  confirmLabel?: string
  cancelLabel?: string
  /**
   * destructive (default): a delete that cannot come back. trash: it goes to a trash, so the confirm
   * is secondary. neutral (D-115): a step that cannot be taken back or sends something outside the
   * app and deletes nothing, so the confirm is the accent (ud-btn-primary).
   */
  tone?: "destructive" | "trash" | "neutral"
  /** Where the form posts; left out, the form stays in the page (method="dialog") and sends "ud-confirm". */
  action?: string
  /** A hidden value the form posts with the confirm, such as the record's id. */
  fields?: Record<string, string>
  lang?: StaticLanguage
}

function header(id: string, title: string, description: string | undefined): string {
  return `<div class="ud-dialog-header"><h2 class="ud-dialog-title"${attr("id", `${id}-title`)}>${esc(title)}</h2>${description ? `<p class="ud-dialog-description"${attr("id", `${id}-description`)}>${esc(description)}</p>` : ""}</div>`
}

function frame(cls: "ud-dialog" | "ud-sheet", size: string, options: DialogOptions): string {
  const lang = options.lang ?? "fr"
  const sizeAttr = cls === "ud-dialog" ? attr("data-size", size) : attr("data-side", size)
  return (
    `<dialog class="${cls}"${attr("id", options.id)}${sizeAttr}${attr("aria-labelledby", `${options.id}-title`)}${attr("aria-describedby", options.description ? `${options.id}-description` : null)}>` +
    header(options.id, options.title, options.description) +
    (options.body ?? "") +
    (options.footer ? `<div class="ud-dialog-footer">${options.footer}</div>` : "") +
    (options.hideClose ? "" : `<button class="ud-dialog-close" type="button" data-ud-close${attr("aria-label", options.closeLabel ?? DIALOG_WORDS[lang].close)}></button>`) +
    `</dialog>`
  )
}

/** A dialog as a string. */
export function markup(options: DialogOptions): string {
  return frame("ud-dialog", options.size ?? "md", options)
}

/** A sheet as a string. */
export function sheetMarkup(options: SheetOptions): string {
  return frame("ud-sheet", options.side ?? "right", options)
}

// The confirm's class for each tone, as ConfirmDialog's Button variant (D-81, D-115).
const CONFIRM_CLASS = { destructive: "ud-btn-destructive", trash: "ud-btn-secondary", neutral: "ud-btn-primary" } as const

/** A confirm as a string: role="alertdialog", Cancel first in the focus order and focused on open. */
export function confirmMarkup(options: ConfirmOptions): string {
  const lang = options.lang ?? "fr"
  const words = DIALOG_WORDS[lang]
  const form = options.action ? `<form method="post"${attr("action", options.action)}>` : `<form method="dialog">`
  const fields = Object.entries(options.fields ?? {})
    .map(([name, value]) => `<input type="hidden"${attr("name", name)}${attr("value", value)}>`)
    .join("")
  // A tone it does not know (a plain script's typo) stays the destructive confirm, as before.
  const confirmClass = `ud-btn ${CONFIRM_CLASS[options.tone ?? "destructive"] ?? CONFIRM_CLASS.destructive}`
  return (
    `<dialog class="ud-dialog"${attr("id", options.id)} role="alertdialog" data-size="sm" data-ud-confirm${attr("aria-labelledby", `${options.id}-title`)}${attr("aria-describedby", options.description ? `${options.id}-description` : null)}>` +
    form +
    header(options.id, options.title, options.description) +
    fields +
    `<div class="ud-dialog-footer"><button class="ud-btn ud-btn-outline" type="button" data-ud-close autofocus>${esc(options.cancelLabel ?? words.cancel)}</button><button class="${confirmClass}" type="submit" value="confirm">${esc(options.confirmLabel ?? options.title)}</button></div>` +
    `</form></dialog>`
  )
}

// ---------------------------------------------------------------------------------------------
// Behaviour

type StaticDialog = HTMLDialogElement & { udOpener?: HTMLElement | null }

const MODALS = ".ud-dialog, .ud-sheet"
/** The open dialogs, the last one on top. */
const openStack: StaticDialog[] = []

/** The topmost open ud-dialog or ud-sheet, or null. */
export function topDialog(): HTMLDialogElement | null {
  for (let i = openStack.length - 1; i >= 0; i -= 1) if (openStack[i].open && openStack[i].isConnected) return openStack[i]
  return null
}

const isHeld = (dialog: HTMLElement) => dialog.hasAttribute("data-ud-held")

function ensureSlot(dialog: HTMLElement): HTMLElement {
  let slot = dialog.querySelector<HTMLElement>(":scope > .ud-toast-slot")
  if (!slot) {
    slot = dialog.ownerDocument.createElement("div")
    slot.className = "ud-toast-slot"
    slot.setAttribute("role", "status")
    slot.setAttribute("aria-label", DIALOG_WORDS[pageLanguage(dialog)].region)
    dialog.appendChild(slot)
  }
  return slot
}

function resolve(target: string | HTMLElement | null | undefined, doc: Document): StaticDialog | null {
  const element = typeof target === "string" ? doc.getElementById(target) : target
  return element instanceof HTMLElement && element.matches(MODALS) && element.tagName === "DIALOG" ? (element as StaticDialog) : null
}

/** Opens a ud-dialog or ud-sheet by its id or element; the opener gets the focus back on close. */
export function open(target: string | HTMLElement, opener?: HTMLElement | null): boolean {
  const doc = typeof target === "string" ? document : target.ownerDocument
  const dialog = resolve(target, doc)
  if (!dialog || dialog.open) return false
  mountDialog(dialog)
  ensureSlot(dialog)
  dialog.udOpener = opener ?? (doc.activeElement instanceof HTMLElement ? doc.activeElement : null)
  dialog.showModal()
  openStack.push(dialog)
  return true
}

/** Closes a ud-dialog or ud-sheet unless it is held (data-ud-held); false when it stays open. */
export function close(target: string | HTMLElement, returnValue?: string): boolean {
  const doc = typeof target === "string" ? document : target.ownerDocument
  const dialog = resolve(target, doc)
  if (!dialog || !dialog.open) return false
  if (isHeld(dialog)) return false
  dialog.close(returnValue)
  return true
}

function onClosed(dialog: StaticDialog): void {
  const at = openStack.indexOf(dialog)
  if (at >= 0) openStack.splice(at, 1)
  dialog.removeAttribute("data-ud-held")
  const confirm = dialog.querySelector<HTMLElement>('[type="submit"][aria-busy="true"]')
  if (confirm) confirm.removeAttribute("aria-busy")
  dialog.querySelector(".ud-dialog-error")?.remove()
  // Put the focus back on the opener, unless the focus has already moved on to something else.
  const doc = dialog.ownerDocument
  const active = doc.activeElement
  const opener = dialog.udOpener
  dialog.udOpener = null
  if (opener && opener.isConnected && (!active || active === doc.body || dialog.contains(active))) opener.focus()
  dialog.dispatchEvent(new CustomEvent("ud-closed", { bubbles: true, detail: { returnValue: dialog.returnValue } }))
}

function showError(dialog: HTMLElement, message: string): void {
  const words = DIALOG_WORDS[pageLanguage(dialog)]
  dialog.querySelector(".ud-dialog-error")?.remove()
  const alert = dialog.ownerDocument.createElement("div")
  alert.className = "ud-alert ud-alert-danger ud-dialog-error"
  alert.setAttribute("role", "alert")
  const title = dialog.ownerDocument.createElement("p")
  title.className = "ud-alert-title"
  title.textContent = words.failed
  alert.appendChild(title)
  if (message) {
    const description = dialog.ownerDocument.createElement("p")
    description.className = "ud-alert-description"
    description.textContent = message
    alert.appendChild(description)
  }
  const footer = dialog.querySelector(".ud-dialog-footer")
  footer?.parentNode?.insertBefore(alert, footer)
}

function onConfirmSubmit(dialog: StaticDialog, form: HTMLFormElement, event: SubmitEvent): void {
  const submitter = (event.submitter as HTMLButtonElement | null) ?? form.querySelector<HTMLButtonElement>('[type="submit"]')
  if (isHeld(dialog)) {
    event.preventDefault()
    return
  }
  if (form.method !== "dialog") {
    // A form that posts: the page leaves; the dialog holds with the confirm pending meanwhile.
    dialog.setAttribute("data-ud-held", "")
    submitter?.setAttribute("aria-busy", "true")
    return
  }
  event.preventDefault()
  dialog.querySelector(".ud-dialog-error")?.remove()
  let pending: Promise<unknown> | null = null
  const detail = {
    waitUntil(promise: Promise<unknown>) {
      pending = Promise.resolve(promise)
    },
  }
  const sent = new CustomEvent("ud-confirm", { bubbles: true, cancelable: true, detail })
  if (!dialog.dispatchEvent(sent)) return
  const running = pending as Promise<unknown> | null
  if (!running) {
    dialog.close("confirm")
    return
  }
  dialog.setAttribute("data-ud-held", "")
  submitter?.setAttribute("aria-busy", "true")
  running.then(
    () => {
      dialog.removeAttribute("data-ud-held")
      submitter?.removeAttribute("aria-busy")
      dialog.close("confirm")
    },
    (thrown: unknown) => {
      dialog.removeAttribute("data-ud-held")
      submitter?.removeAttribute("aria-busy")
      // An Error from any realm (an iframe's, a test's) gives its message; anything else its text.
      const message = thrown && typeof thrown === "object" && "message" in thrown ? String((thrown as { message: unknown }).message) : thrown ? String(thrown) : ""
      showError(dialog, message)
      submitter?.focus()
    },
  )
}

function mountDialog(dialog: StaticDialog): void {
  if (!claim(dialog, "Dialog")) return
  ensureSlot(dialog)
  dialog.addEventListener("cancel", (event) => {
    if (isHeld(dialog)) event.preventDefault()
  })
  dialog.addEventListener("close", () => onClosed(dialog))
  dialog.addEventListener("click", (event) => {
    const target = event.target as Element
    const closer = target.closest("[data-ud-close]")
    if (closer && dialog.contains(closer)) {
      event.preventDefault()
      close(dialog)
      return
    }
    // A press on the backdrop lands on the dialog itself, outside its box. A confirm ignores it.
    if (target !== dialog || dialog.getAttribute("role") === "alertdialog") return
    const box = dialog.getBoundingClientRect()
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom
    // A keyboard click (Enter on the dialog) reports 0, 0: not a press on the backdrop.
    if (!inside && (event.clientX !== 0 || event.clientY !== 0)) close(dialog)
  })
  const form = dialog.hasAttribute("data-ud-confirm") ? dialog.querySelector("form") : null
  if (form) form.addEventListener("submit", (event) => onConfirmSubmit(dialog, form, event as SubmitEvent))
}

let openersBound = new WeakSet<Document>()

/** Mounts every ud-dialog and ud-sheet in root, and the openers of the document. */
export function mount(root: ParentNode): void {
  for (const dialog of within<StaticDialog>(root, "dialog.ud-dialog, dialog.ud-sheet")) mountDialog(dialog)
  const doc = root instanceof Document ? root : (root as Node).ownerDocument
  if (!doc || openersBound.has(doc)) return
  openersBound.add(doc)
  doc.addEventListener("click", (event) => {
    const opener = (event.target as Element | null)?.closest?.<HTMLElement>("[data-ud-open]")
    if (!opener || (opener as HTMLButtonElement).disabled) return
    const id = opener.getAttribute("data-ud-open")
    if (id && open(id, opener)) event.preventDefault()
  })
}

/** Forgets the documents whose openers are bound: for a test that builds a new document. */
export function reset(): void {
  openersBound = new WeakSet<Document>()
  openStack.length = 0
}
