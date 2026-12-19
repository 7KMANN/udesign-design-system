"use client"

import * as React from "react"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { toneIcons, type UDesignTone } from "@/components/ui/badge"

// Alert (roadmap spec 21; W1-25, W2-33). A notice in the page, in one tone family. Wave 2 adds:
// - icon: the tone's fixed icon first, the same one Badge B and a toast show (D-72), so a tone has
//   one icon everywhere and no alert brings its own (Δ-115, amends Δ-82).
// - AlertActions: one or two compact secondary or ghost buttons under the text, never the accent.
// - onDismiss: a ghost close in the top-right corner, named "Fermer" / "Close" after the nearest
//   lang (French first; dismissLabel overrides it). The caller removes the alert.
// - flush: full width and square, for an alert that runs edge to edge across a card or a page's top.
// The tone's surface and border stay in every form: an alert is not a card (D-71).

export type AlertLanguage = "fr" | "en"

export const ALERT_WORDS: Record<AlertLanguage, { dismiss: string }> = {
  fr: { dismiss: "Fermer" },
  en: { dismiss: "Close" },
}

/** The language of the words: the nearest lang above the element, else <html lang>. English when it starts with "en". */
export function alertLanguage(from?: Element | null): AlertLanguage {
  if (typeof document === "undefined") return "fr"
  const lang = from?.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang ?? ""
  return /^en/i.test(lang) ? "en" : "fr"
}

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: UDesignTone
  /**
   * Reads the alert to a screen reader when it appears or changes. true or "polite"
   * (role="status") waits for the reader to finish; "assertive" (role="alert")
   * interrupts, for an error that stops the work. Omit it for a notice shown with the
   * page, which a screen reader meets in reading order. A role passed explicitly wins.
   */
  live?: boolean | "polite" | "assertive"
  /** Draws the tone's fixed icon first (Badge B's, D-72), hidden from assistive technology. */
  icon?: boolean
  /** Shows a ghost close in the corner; the caller removes the alert when it runs. */
  onDismiss?: () => void
  /** The close's name, over the language's ("Fermer" / "Close"). */
  dismissLabel?: string
  /** The language of the words, over the nearest lang. */
  lang?: AlertLanguage
  /** Full width and square, edge to edge across a card or the top of a page. */
  flush?: boolean
}

const liveRoles = { polite: "status", assertive: "alert" } as const

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'

/** The next shown control after the alert, else the one before it: where the focus goes once it is gone. */
function alertNeighbour(alert: HTMLElement): HTMLElement | null {
  const all = Array.from(alert.ownerDocument.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((node) => !alert.contains(node) && node.getClientRects().length > 0)
  const after = all.find((node) => alert.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING)
  if (after) return after
  const before = all.filter((node) => alert.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING)
  return before[before.length - 1] ?? null
}

const alertTones: Record<UDesignTone, string> = {
  neutral: "border-[var(--tone-neutral-border)] bg-[var(--tone-neutral-surface)] text-[var(--tone-neutral-foreground)]",
  info: "border-[var(--tone-info-border)] bg-[var(--tone-info-surface)] text-[var(--tone-info-foreground)]",
  success: "border-[var(--tone-success-border)] bg-[var(--tone-success-surface)] text-[var(--tone-success-foreground)]",
  warning: "border-[var(--tone-warning-border)] bg-[var(--tone-warning-surface)] text-[var(--tone-warning-foreground)]",
  danger: "border-[var(--tone-danger-border)] bg-[var(--tone-danger-surface)] text-[var(--tone-danger-foreground)]",
  progress: "border-[var(--tone-progress-border)] bg-[var(--tone-progress-surface)] text-[var(--tone-progress-foreground)]",
  brand: "border-[var(--tone-brand-border)] bg-[var(--tone-brand-surface)] text-[var(--tone-brand-foreground)]",
}

// Not a live region by default: most alerts are shown with the page, not news.
const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ children, className, dismissLabel, flush = false, icon = false, lang, live = false, onDismiss, role, tone = "neutral", ...props }, ref) => {
    const own = React.useRef<HTMLDivElement | null>(null)
    const [language, setLanguage] = React.useState<AlertLanguage>(lang ?? "fr")
    React.useEffect(() => {
      setLanguage(lang ?? alertLanguage(own.current))
    }, [lang])
    const setRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        own.current = node
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      },
      [ref],
    )
    const ToneIcon = toneIcons[tone] ?? toneIcons.neutral
    // As the static twin does: when the dismiss had the focus and the caller removes or hides the
    // alert, the focus moves to the next control (or the one before), not back to the page's top.
    const dismiss = () => {
      const node = own.current
      const next = node && node.contains(document.activeElement) ? alertNeighbour(node) : null
      onDismiss?.()
      if (!next) return
      requestAnimationFrame(() => {
        const still = own.current
        const lost = !document.activeElement || document.activeElement === document.body || !document.activeElement.isConnected
        if ((!still || !still.isConnected || still.hidden) && lost) next.focus()
      })
    }
    return (
      <div
        ref={setRef}
        data-slot="alert"
        data-tone={tone}
        data-flush={flush || undefined}
        role={role ?? (live ? liveRoles[live === true ? "polite" : live] : undefined)}
        className={cn(
          "relative w-full rounded-[var(--radius-lg)] border-[length:var(--border-width,1px)] p-4 [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:size-4 [&>svg~:not([data-slot=alert-dismiss])]:pl-7",
          // The controls' own ladder on a tone's tint, where the neutral steps can match it (the
          // light danger tint is 1.00:1 against the canvas hover): a secondary action rests on the
          // card colour, a ghost hovers to it, and both press to the secondary pressed step (Δ-115).
          "[--secondary:var(--card)] [--interactive-hover:var(--card)] [--interactive-pressed:var(--secondary-pressed)]",
          // The dismiss sits in the corner: the text keeps clear of it, one control square and 8px.
          onDismiss && "pr-[calc(var(--control-height,2.75rem)_+_var(--space-2,0.5rem))]",
          // Flush: edge to edge, square, the lines above and below only.
          flush && "rounded-none border-x-0",
          alertTones[tone],
          className,
        )}
        {...props}
      >
        {icon ? <ToneIcon aria-hidden="true" data-slot="alert-icon" /> : null}
        {children}
        {onDismiss ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            data-slot="alert-dismiss"
            aria-label={dismissLabel ?? ALERT_WORDS[language].dismiss}
            // The tone's own ink, on the neutral hover and pressed steps, as an action beside it.
            className="absolute right-2 top-2 text-current"
            onClick={dismiss}
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        ) : null}
      </div>
    )
  },
)
Alert.displayName = "Alert"

const AlertTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => <p ref={ref} data-slot="alert-title" className={cn("mb-1 text-[length:var(--text-body)] font-semibold leading-none", className)} {...props} />,
)
AlertTitle.displayName = "AlertTitle"

const AlertDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} data-slot="alert-description" className={cn("text-[length:var(--text-sm,0.875rem)] leading-relaxed", className)} {...props} />,
)
AlertDescription.displayName = "AlertDescription"

/**
 * One or two actions under the text: compact secondary or ghost Buttons, never the accent (rule 5:
 * an alert repeats). They wrap on a narrow screen and line up with the text, after the icon.
 */
const AlertActions = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => <div ref={ref} data-slot="alert-actions" className={cn("mt-3 flex flex-wrap items-center gap-2", className)} {...props} />,
)
AlertActions.displayName = "AlertActions"

export { Alert, AlertActions, AlertDescription, AlertTitle }
