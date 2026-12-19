// Breadcrumbs for static pages (v5.2.0, Q-16): the markup of the registry's Breadcrumbs (D-102), as
// UDesign Pages' generator wrote it by hand. The ancestors are links (or text with no address), the
// last item the page itself, aria-current="page". The stylesheet draws the separators and, under 768px,
// the back chevron; a static page has no menu of sibling views. py/udstatic/breadcrumbs.py writes the
// same bytes.
//
//   markup({ items: [{ label: "Catalogue", href: "./" }, { label: "Casquette brodée" }] }) writes
//   <nav class="ud-breadcrumbs" aria-label="Fil d&#x27;Ariane"><ol><li><a href="./">Catalogue</a></li><li><span aria-current="page">Casquette brodée</span></li></ol></nav>

import { attr, esc, type StaticLanguage } from "./html"

/** The registry's BREADCRUMBS_WORDS, the nav's name (tests/components/panels-polish.test.tsx holds them equal). */
export const BREADCRUMBS_WORDS: Record<StaticLanguage, { label: string }> = {
  fr: { label: "Fil d'Ariane" },
  en: { label: "Breadcrumb" },
}

export interface BreadcrumbsOptions {
  /** From the top to the page itself, which is the last and takes no address. */
  items: readonly { label: string; href?: string }[]
  /** The nav's name; "Fil d'Ariane" by default. */
  label?: string
  lang?: StaticLanguage
}

/** The trail as a string. */
export function markup({ items, label, lang = "fr" }: BreadcrumbsOptions): string {
  const crumbs = items
    .map((item, index) => {
      const own = esc(item.label)
      if (index === items.length - 1) return `<li><span aria-current="page">${own}</span></li>`
      return item.href ? `<li><a${attr("href", item.href)}>${own}</a></li>` : `<li><span>${own}</span></li>`
    })
    .join("")
  return `<nav class="ud-breadcrumbs"${attr("aria-label", label ?? BREADCRUMBS_WORDS[lang].label)}><ol>${crumbs}</ol></nav>`
}
