// Alert's dismiss for static pages (wave 2, W2-33, Δ-115): the twin of Alert's onDismiss. The look is
// ud-alert-dismiss in dist/tokens.css; the markup is the page's own, last in the alert:
//
//   <div class="ud-alert ud-alert-info" role="status">
//     <span class="ud-alert-icon" aria-hidden="true"></span>
//     <p class="ud-alert-title">Six tailles à recevoir</p>
//     <button class="ud-alert-dismiss" type="button" aria-label="Fermer"></button>
//   </div>
//
// A press sends a cancelable "ud-dismiss" event on the alert, then hides it (hidden), unless the page
// called preventDefault() to keep it. A dismiss with no name gets "Fermer" ("Close" in English). The
// focus, when it was on the dismiss, moves to the next control after the alert, or the one before it,
// so a keyboard user is not sent back to the top of the page.

import { claim, pageLanguage, within } from "./html"

const WORDS = { fr: "Fermer", en: "Close" } as const

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'

/** The next control after the alert in the page, else the one before it. */
function neighbour(alert: HTMLElement): HTMLElement | null {
  const all = Array.from(alert.ownerDocument.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((node) => !alert.contains(node) && node.getClientRects().length > 0)
  const after = all.find((node) => alert.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING)
  if (after) return after
  const before = all.filter((node) => alert.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING)
  return before[before.length - 1] ?? null
}

/** Names each dismiss and hides its alert when pressed. */
export function mount(root: ParentNode): void {
  for (const button of within<HTMLButtonElement>(root, ".ud-alert > .ud-alert-dismiss")) {
    if (!claim(button, "AlertDismiss")) continue
    if (!button.hasAttribute("aria-label") && !button.textContent?.trim()) button.setAttribute("aria-label", WORDS[pageLanguage(button)])
    button.addEventListener("click", () => {
      const alert = button.closest<HTMLElement>(".ud-alert")
      if (!alert) return
      const keep = !alert.dispatchEvent(new CustomEvent("ud-dismiss", { bubbles: true, cancelable: true }))
      if (keep) return
      const hadFocus = alert.ownerDocument.activeElement === button
      const next = hadFocus ? neighbour(alert) : null
      alert.hidden = true
      next?.focus()
    })
  }
}
