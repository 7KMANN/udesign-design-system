// The copy action, shared by the React CopyButton (copy-button.tsx) and the static script
// (dist/ud-static.js, js/static/copy.ts), as gallery-core.ts is for the gallery (wave 2, W2-29, D-83
// proposed). No React here: the words, the clipboard write and the fallback that selects the text.
//
// - The clipboard write is navigator.clipboard.writeText. It needs a secure page (https, or
//   localhost) and, in some browsers, a press: call it from the click itself.
// - Copied: the button says "Copié" with a check until it loses the focus, and a polite region says
//   it once. A button that has the focus never changes its words behind the person's back.
// - Failed (no clipboard, or the browser refused): the button says "Copie impossible", and the text
//   to copy is selected where the page shows it, so Ctrl or Cmd+C copies it by hand.

export type CopyLanguage = "fr" | "en"

export interface CopyWords {
  /** The button at rest. */
  copy: string
  /** After a copy, until the button loses the focus. */
  copied: string
  /** When the clipboard refused. */
  failed: string
}

export const COPY_WORDS: Record<CopyLanguage, CopyWords> = {
  fr: { copy: "Copier", copied: "Copié", failed: "Copie impossible" },
  en: { copy: "Copy", copied: "Copied", failed: "Couldn't copy" },
}

/** The state a copy button shows. */
export type CopyState = "idle" | "copied" | "failed"

/**
 * The language of the words: the nearest lang above the element, else <html lang>. English when it
 * starts with "en", French otherwise, as the gallery's words.
 */
export function copyLanguage(from?: Element | null, doc: Document | undefined = typeof document === "undefined" ? undefined : document): CopyLanguage {
  const lang = from?.closest("[lang]")?.getAttribute("lang") ?? doc?.documentElement.lang ?? ""
  return /^en/i.test(lang) ? "en" : "fr"
}

/** Writes the text to the clipboard. Resolves true when it was written, false when it was not. */
export async function copyText(text: string, nav: Pick<Navigator, "clipboard"> | undefined = typeof navigator === "undefined" ? undefined : navigator): Promise<boolean> {
  try {
    if (!nav?.clipboard?.writeText) return false
    await nav.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/** The text an element shows for copying: a field's value, or its text. */
export function textOf(element: Element | null | undefined): string {
  if (!element) return ""
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) return element.value
  return element.textContent?.trim() ?? ""
}

/** Selects the element's text where the page shows it, so the person can copy it by hand. */
export function selectText(element: Element | null | undefined): void {
  if (!element) return
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
    element.focus()
    element.select()
    return
  }
  const doc = element.ownerDocument
  const selection = doc.defaultView?.getSelection()
  if (!selection) return
  const range = doc.createRange()
  range.selectNodeContents(element)
  selection.removeAllRanges()
  selection.addRange(range)
}
