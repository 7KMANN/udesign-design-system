// Pagination for static pages (v5.2.0, Q-16): the markup of the registry's Pagination (D-95, Δ-145), as
// Parquet wrote it by hand. Previous, the numbers with their gaps, the phone's page line, Next; the
// stylesheet shows the numbers from 768px and the page line under it. py/udstatic/pagination.py writes
// the same bytes.
//
// - href, a template with {page} ("?page={page}"), makes each control a link to its page, as
//   Pagination's href does. An end with no page to go to is <a aria-disabled="true"> with no href.
// - Without href the controls are <button type="button" data-page="n"> for the page's own script, as
//   Pagination's onPageChange; an end with nowhere to go is aria-disabled="true", with no data-page.
// - The words and the range are the registry's PAGINATION_WORDS and paginationRange, copied here so the
//   script carries no React (tests/components/panels-polish.test.tsx holds them equal).
//
//   markup({ page: 1, pageCount: 2, href: "?page={page}" }) writes
//   <nav class="ud-pagination" aria-label="Pagination"><a class="ud-pagination-prev" aria-disabled="true">Précédent</a><a href="?page=1" aria-current="page">1</a><a href="?page=2">2</a><span class="ud-pagination-page">Page 1 sur 2</span><a class="ud-pagination-next" href="?page=2">Suivant</a></nav>

import { attr, esc, type StaticLanguage } from "./html"

export const PAGINATION_WORDS: Record<StaticLanguage, { previous: string; next: string; page: (page: number, pageCount: number) => string; label: string }> = {
  fr: { previous: "Précédent", next: "Suivant", page: (page, pageCount) => `Page ${page} sur ${pageCount}`, label: "Pagination" },
  en: { previous: "Previous", next: "Next", page: (page, pageCount) => `Page ${page} of ${pageCount}`, label: "Pagination" },
}

/** The numbers to show, with "gap" where two or more pages are skipped: Pagination's own range. */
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

export interface PaginationOptions {
  /** The current page, from 1. */
  page: number
  pageCount: number
  /** Each page's address, {page} its number: links. Left out: buttons with data-page. */
  href?: string
  /** The nav's name, for what it pages: "Pages du catalogue". */
  label?: string
  /** Neighbours shown on each side of the current page from 768px; 1. */
  siblings?: number
  lang?: StaticLanguage
}

/** The pages as a string. */
export function markup({ page, pageCount, href, label, siblings = 1, lang = "fr" }: PaginationOptions): string {
  const words = PAGINATION_WORDS[lang]
  const count = Math.max(1, Math.floor(pageCount))
  const current = Math.min(Math.max(1, Math.floor(page)), count)
  const control = (target: number, content: string, cls: string | null, { here = false, off = false } = {}) => {
    const state = `${attr("aria-current", here ? "page" : null)}${attr("aria-disabled", off ? "true" : null)}`
    if (href !== undefined) return `<a${attr("class", cls)}${attr("href", off ? null : href.split("{page}").join(String(target)))}${state}>${esc(content)}</a>`
    return `<button type="button"${attr("class", cls)}${attr("data-page", off ? null : target)}${state}>${esc(content)}</button>`
  }
  const numbers = paginationRange(current, count, siblings)
    .map((item) => (item === "gap" ? `<span aria-hidden="true">…</span>` : control(item, String(item), null, { here: item === current })))
    .join("")
  return (
    `<nav class="ud-pagination"${attr("aria-label", label ?? words.label)}>` +
    control(current - 1, words.previous, "ud-pagination-prev", { off: current <= 1 }) +
    numbers +
    `<span class="ud-pagination-page">${esc(words.page(current, count))}</span>` +
    control(current + 1, words.next, "ud-pagination-next", { off: current >= count }) +
    `</nav>`
  )
}
