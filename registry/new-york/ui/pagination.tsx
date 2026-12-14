"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// Pagination (wave 3, roadmap spec 22, D-95 proposed): the pages of a long list or table. The React
// twin of ud-pagination, written in the same markup, so both read one stylesheet (D-83's pattern):
// - A <nav> named for what it pages ("Pagination" by default), Previous, the numbers, the page line,
//   Next. The current page is aria-current="page", in ink on the selected role, never the accent.
// - From 768px: Previous, the numbers with gaps (1 … 4 5 6 … 12), Next. Under 768px one line, Kaleb,
//   2026-12-12: "Previous, Page 5 of 12, Next (Recommended)": "Précédent", "Page 5 sur 12",
//   "Suivant". The page line is markup (ud-pagination-page); the stylesheet hides the numbers under
//   768px and the line from 768px, so a screen reader hears one or the other, never both (Δ-145).
// - Links when the page has an address (href(page)), buttons when the page changes in place
//   (onPageChange). An end with no page to go to is aria-disabled: a link loses its href, a button
//   keeps its focus and ignores the press.
// - Each control is --control-height high and at least as wide: 32 on a mouse, 44 on touch and under
//   768px (Kaleb: "32 everywhere on a mouse (Recommended)").
//
//   <Pagination page={5} pageCount={12} onPageChange={setPage} label="Pages des travaux" />
//   <Pagination page={2} pageCount={9} href={(page) => `?page=${page}`} />

export interface PaginationWords {
  previous: string
  next: string
  /** The phone line: "Page 5 sur 12". */
  page: (page: number, pageCount: number) => string
  /** The nav's name when no label is given. */
  label: string
}

export const PAGINATION_WORDS: Record<"fr" | "en", PaginationWords> = {
  fr: { previous: "Précédent", next: "Suivant", page: (page, pageCount) => `Page ${page} sur ${pageCount}`, label: "Pagination" },
  en: { previous: "Previous", next: "Next", page: (page, pageCount) => `Page ${page} of ${pageCount}`, label: "Pagination" },
}

/**
 * The numbers to show: the first, the last, the current one and its neighbours, with "gap" where
 * pages are skipped. A gap of a single page shows that page instead, so a gap always hides two or
 * more. Seven pages or fewer show them all.
 */
export function paginationRange(page: number, pageCount: number, siblings = 1): (number | "gap")[] {
  const count = Math.max(0, Math.floor(pageCount))
  if (count === 0) return []
  const current = Math.min(Math.max(1, Math.floor(page)), count)
  if (count <= 5 + siblings * 2) return Array.from({ length: count }, (_, index) => index + 1)
  const from = Math.max(2, current - siblings)
  const to = Math.min(count - 1, current + siblings)
  const out: (number | "gap")[] = [1]
  if (from === 3) out.push(2)
  else if (from > 3) out.push("gap")
  for (let n = from; n <= to; n += 1) out.push(n)
  if (to === count - 2) out.push(count - 1)
  else if (to < count - 2) out.push("gap")
  out.push(count)
  return out
}

/** The words' language: the nav's nearest lang, else <html lang>; English when it starts with "en". */
function languageOf(element: Element | null): "fr" | "en" {
  const lang = element?.closest("[lang]")?.getAttribute("lang") ?? (typeof document === "undefined" ? "" : document.documentElement.lang)
  return /^en/i.test(lang ?? "") ? "en" : "fr"
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

export interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  /** The current page, from 1. */
  page: number
  pageCount: number
  /** The page changes in place: the controls are buttons. */
  onPageChange?: (page: number) => void
  /** Each page has an address: the controls are links. Wins over onPageChange for the markup. */
  href?: (page: number) => string
  /** The nav's name, for what it pages: "Pages du catalogue". */
  label?: string
  /** Neighbours shown on each side of the current page from 768px. */
  siblings?: number
  words?: Partial<PaginationWords>
  /** The words' language; by default the nearest lang, else <html lang>. */
  lang?: "fr" | "en"
  /** Your router's link, for an address inside the app (ban 17): it receives href, className, children. */
  linkAs?: React.ElementType
}

const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  ({ page, pageCount, onPageChange, href, label, siblings = 1, words: wordProps, lang, linkAs: LinkAs = "a", className, ...props }, ref) => {
    const node = React.useRef<HTMLElement | null>(null)
    const setNode = React.useCallback(
      (element: HTMLElement | null) => {
        node.current = element
        if (typeof ref === "function") ref(element)
        else if (ref) ref.current = element
      },
      [ref],
    )
    const [language, setLanguage] = React.useState<"fr" | "en">(lang ?? "fr")
    useIsomorphicLayoutEffect(() => setLanguage(lang ?? languageOf(node.current)), [lang])
    const words = { ...PAGINATION_WORDS[language], ...wordProps }
    const count = Math.max(1, Math.floor(pageCount))
    const current = Math.min(Math.max(1, Math.floor(page)), count)

    // One control: a link with its address, or a button that changes the page in place. An end with
    // nowhere to go is aria-disabled: a link with no href, a button that keeps its focus.
    const control = (target: number, content: React.ReactNode, extra: { className?: string; current?: boolean; disabled?: boolean; key?: React.Key }) => {
      const disabled = extra.disabled === true
      const common = {
        className: extra.className,
        "aria-current": extra.current ? ("page" as const) : undefined,
        "aria-disabled": disabled ? ("true" as const) : undefined,
      }
      if (href) {
        return disabled ? (
          <a key={extra.key} {...common}>
            {content}
          </a>
        ) : (
          <LinkAs key={extra.key} {...common} href={href(target)} onClick={onPageChange && !extra.current ? () => onPageChange(target) : undefined}>
            {content}
          </LinkAs>
        )
      }
      return (
        <button
          key={extra.key}
          type="button"
          {...common}
          onClick={(event) => {
            if (disabled || extra.current) {
              event.preventDefault()
              return
            }
            onPageChange?.(target)
          }}
        >
          {content}
        </button>
      )
    }

    return (
      <nav ref={setNode} data-slot="pagination" aria-label={label ?? words.label} className={cn("ud-pagination", className)} {...props}>
        {control(current - 1, words.previous, { className: "ud-pagination-prev", disabled: current <= 1 })}
        {paginationRange(current, count, siblings).map((item, index) =>
          item === "gap" ? (
            <span key={`gap-${index}`} aria-hidden="true">
              …
            </span>
          ) : (
            control(item, item, { key: item, current: item === current })
          ),
        )}
        <span className="ud-pagination-page">{words.page(current, count)}</span>
        {control(current + 1, words.next, { className: "ud-pagination-next", disabled: current >= count })}
      </nav>
    )
  },
)
Pagination.displayName = "Pagination"

export { Pagination }
