// The string helpers every static module writes its markup with (wave 2, W2-25). The Python helpers
// in py/udstatic/ write the same bytes for the same inputs (tests/static-build.test.mjs), so each rule
// here has its twin in py/udstatic/_html.py: escape as Python's html.escape(value, quote=True), an
// attribute that is null, undefined or false is left out, true is written bare, a number as JavaScript
// writes it (9.25, 4).

export type StaticLanguage = "fr" | "en"

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" }

/** Text or an attribute value, escaped as Python's html.escape(value, quote=True). */
export function esc(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ESCAPES[char])
}

/** One attribute with its leading space, or nothing. */
export function attr(name: string, value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined || value === false) return ""
  if (value === true) return ` ${name}`
  return ` ${name}="${esc(value)}"`
}

/** The language of the words: the nearest lang above the element, else <html lang>; English when it starts with "en", French otherwise. */
export function pageLanguage(from?: Element | null, doc: Document | undefined = typeof document === "undefined" ? undefined : document): StaticLanguage {
  const lang = from?.closest("[lang]")?.getAttribute("lang") ?? doc?.documentElement.lang ?? ""
  return /^en/i.test(lang) ? "en" : "fr"
}

/** Every element in root, root itself included, that matches the selector. */
export function within<T extends Element = HTMLElement>(root: ParentNode, selector: string): T[] {
  const found = Array.from(root.querySelectorAll<T>(selector))
  if (root instanceof Element && root.matches(selector)) found.unshift(root as unknown as T)
  return found
}

/** Marks an element as mounted by one module; false when it already was. */
export function claim(element: Element, module: string): boolean {
  const key = `udStatic${module}`
  const data = (element as HTMLElement).dataset
  if (!data || data[key] === "") return false
  data[key] = ""
  return true
}
