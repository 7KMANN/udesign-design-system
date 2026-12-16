"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// Breadcrumbs (wave 4, W4-19, roadmap spec 20, D-102 proposed): where a page sits. The ancestors are
// muted links, the page itself is in ink and is not a link (aria-current="page"). It writes the
// static twin's markup, ud-breadcrumbs, so both read one stylesheet (D-83's pattern):
// - <nav aria-label="Fil d'Ariane"><ol>, one <li> a crumb; the separators are drawn by the
//   stylesheet with empty alternative text, so a screen reader hears the links alone.
// - One line: a long label is cut with an ellipsis, each at most 16rem.
// - A crumb with `menu` adds a chevron button after it (aria-haspopup="menu", "Autres vues :
//   Commandes") that opens the product's own Menu of sibling views; core imports no Base UI, so the
//   product wraps the trigger it is given: menu: (trigger) => <Menu><MenuTrigger render={trigger} />
//   <MenuContent>...</MenuContent></Menu>.
// - Under 768px only the parent shows, as "← Commandes", 44 high; the page's title under it names
//   the page. The chevron hides there.
// - Links through renderLink, the product's router link (ban 17); a plain <a> without it.
// - A client component (it reads the page's language), so a server page or layout cannot pass it a
//   function (renderLink, menu): write the trail in a small "use client" component that supplies
//   renderLink, and render that from the server page.
//
//   <Breadcrumbs
//     items={[{ label: "Commandes", href: "/commandes" }, { label: "J-2418" }]}
//     renderLink={({ href, ...link }) => <Link href={href} {...link} />}
//   />

export interface BreadcrumbItem {
  label: React.ReactNode
  /** The ancestor's address. The last item is the page itself and is never a link. */
  href?: string
  /** The product's Menu around the chevron button it is given: sibling views of this crumb. */
  menu?: (trigger: React.ReactElement) => React.ReactNode
  /** The chevron's name; "Autres vues : <label>" by default, when the label is text. */
  menuLabel?: string
}

export interface BreadcrumbsWords {
  /** The nav's name. */
  label: string
  /** The chevron's name, for a crumb's label. */
  menu: (label: string) => string
}

export const BREADCRUMBS_WORDS: Record<"fr" | "en", BreadcrumbsWords> = {
  fr: { label: "Fil d'Ariane", menu: (label) => `Autres vues : ${label}` },
  en: { label: "Breadcrumb", menu: (label) => `Other views: ${label}` },
}

export interface BreadcrumbLinkProps {
  href: string
  className?: string
  children: React.ReactNode
}

export interface BreadcrumbsProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  items: readonly BreadcrumbItem[]
  /** The product's router link (ban 17): ({ href, ...link }) => <Link href={href} {...link} />. */
  renderLink?: (link: BreadcrumbLinkProps) => React.ReactNode
  /** The words' language; by default the nearest lang, else <html lang>. */
  lang?: "fr" | "en"
  words?: Partial<BreadcrumbsWords>
}

/** The words' language: the nav's nearest lang, else <html lang>; English when it starts with "en". */
function languageOf(element: Element | null): "fr" | "en" {
  const lang = element?.closest("[lang]")?.getAttribute("lang") ?? (typeof document === "undefined" ? "" : document.documentElement.lang)
  return /^en/i.test(lang ?? "") ? "en" : "fr"
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

const plainLink = ({ href, className, children }: BreadcrumbLinkProps) => (
  <a href={href} className={className}>
    {children}
  </a>
)

const Breadcrumbs = React.forwardRef<HTMLElement, BreadcrumbsProps>(
  ({ items, renderLink = plainLink, lang, words: wordProps, className, "aria-label": ariaLabel, ...props }, ref) => {
    const own = React.useRef<HTMLElement | null>(null)
    const setRefs = React.useCallback(
      (node: HTMLElement | null) => {
        own.current = node
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      },
      [ref],
    )
    const [language, setLanguage] = React.useState<"fr" | "en">(lang ?? "fr")
    useIsomorphicLayoutEffect(() => setLanguage(lang ?? languageOf(own.current)), [lang])
    const words = { ...BREADCRUMBS_WORDS[language], ...wordProps }

    return (
      <nav ref={setRefs} data-slot="breadcrumbs" aria-label={ariaLabel ?? words.label} className={cn("ud-breadcrumbs", className)} {...props}>
        <ol>
          {items.map((item, index) => {
            const current = index === items.length - 1
            const text = item.menuLabel ?? (typeof item.label === "string" ? words.menu(item.label) : undefined)
            const trigger = item.menu ? (
              <button type="button" data-slot="breadcrumbs-menu" className="ud-breadcrumbs-menu" aria-haspopup="menu" aria-label={text} />
            ) : null
            return (
              <li key={index}>
                {current ? (
                  <span aria-current="page">{item.label}</span>
                ) : item.href ? (
                  renderLink({ href: item.href, children: item.label })
                ) : (
                  <span>{item.label}</span>
                )}
                {trigger && item.menu ? item.menu(trigger) : null}
              </li>
            )
          })}
        </ol>
      </nav>
    )
  },
)
Breadcrumbs.displayName = "Breadcrumbs"

export { Breadcrumbs }
