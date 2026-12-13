// Copy button for static pages (wave 2, W2-29): the twin of the registry's CopyButton, on the same
// registry/new-york/ui/copy-core.ts. A ud-btn that copies a text: data-ud-copy holds the text, or
// data-ud-copy-from names the element that shows it (its text, or a field's value), which is also
// what gets selected when the clipboard refuses. py/udstatic/copy.py writes the same bytes.
//
//   <button class="ud-btn ud-btn-outline ud-copy" type="button" data-ud-copy="https://udesign.ca/b/ab12"><span class="ud-copy-label">Copier</span></button>
//
// Copied: the label says "Copié" and the icon is a check until the button loses the focus, and one
// polite region in the page says "Copié". Failed: "Copie impossible", and the text is selected.

import { COPY_WORDS, copyLanguage, copyText, selectText, textOf, type CopyLanguage } from "../../registry/new-york/ui/copy-core"
import { attr, claim, esc, within } from "./html"

export interface CopyOptions {
  /** The text to copy. */
  value?: string
  /** The id of the element that shows the text: copied when value is left out, selected when the copy fails. */
  fromId?: string
  /** The label at rest, over the language's ("Copier"). */
  label?: string
  /** outline (default), secondary or ghost: never the accent, a copy is not the screen's one action. */
  variant?: "outline" | "secondary" | "ghost"
  lang?: CopyLanguage
}

/** The button as a string. */
export function markup(options: CopyOptions): string {
  const words = COPY_WORDS[options.lang ?? "fr"]
  const variant = options.variant ?? "outline"
  return `<button class="ud-btn ud-btn-${variant} ud-copy" type="button"${attr("data-ud-copy", options.value ?? (options.fromId ? null : ""))}${attr("data-ud-copy-from", options.fromId)}><span class="ud-copy-label">${esc(options.label ?? words.copy)}</span></button>`
}

/** The one polite region the copy buttons of a page speak through. */
function status(doc: Document): HTMLElement {
  let region = doc.querySelector<HTMLElement>(".ud-copy-status")
  if (!region) {
    region = doc.createElement("div")
    region.className = "ud-copy-status"
    region.setAttribute("role", "status")
    doc.body.appendChild(region)
  }
  return region
}

function say(doc: Document, text: string): void {
  const region = status(doc)
  // Emptied first, so the same words twice are heard twice.
  region.textContent = ""
  window.setTimeout(() => {
    region.textContent = text
  }, 50)
}

async function run(button: HTMLButtonElement): Promise<void> {
  const doc = button.ownerDocument
  const words = COPY_WORDS[copyLanguage(button)]
  const label = button.querySelector<HTMLElement>(".ud-copy-label")
  if (label && !button.hasAttribute("data-ud-copy-label")) button.setAttribute("data-ud-copy-label", label.textContent ?? words.copy)
  const fromId = button.getAttribute("data-ud-copy-from")
  const source = fromId ? doc.getElementById(fromId) : null
  const text = button.hasAttribute("data-ud-copy") ? (button.getAttribute("data-ud-copy") ?? "") : textOf(source)
  const ok = text !== "" && (await copyText(text))
  button.setAttribute("data-state", ok ? "copied" : "failed")
  if (label) label.textContent = ok ? words.copied : words.failed
  say(doc, ok ? words.copied : words.failed)
  if (!ok) selectText(source)
}

function rest(button: HTMLButtonElement): void {
  if (!button.hasAttribute("data-state")) return
  button.removeAttribute("data-state")
  const label = button.querySelector<HTMLElement>(".ud-copy-label")
  const saved = button.getAttribute("data-ud-copy-label")
  if (label && saved !== null) label.textContent = saved
}

/** Mounts every ud-copy button in root, and the page's polite region. */
export function mount(root: ParentNode): void {
  const buttons = within<HTMLButtonElement>(root, "button.ud-copy")
  for (const button of buttons) {
    if (!claim(button, "Copy")) continue
    button.addEventListener("click", () => void run(button))
    // The words go back once the button loses the focus: never behind the person's back. Safari does
    // not focus a button on a click, so there the pointer leaving it stands in for the blur.
    button.addEventListener("blur", () => rest(button))
    button.addEventListener("pointerleave", () => {
      if (button.ownerDocument.activeElement !== button) rest(button)
    })
  }
  const doc = root instanceof Document ? root : (root as Node).ownerDocument
  if (doc && buttons.length > 0) status(doc)
}
