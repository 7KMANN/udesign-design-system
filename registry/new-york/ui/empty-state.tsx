import * as React from "react"
import { CircleAlert, Inbox, SearchX } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

// EmptyState (roadmap spec 22, D-95 proposed): what a list or a search shows when it has nothing, by
// its cause, so the space says why it is empty and offers one way forward.
//
//   <EmptyState cause="no-results" onClear={clear} />           // "Aucun résultat", "Effacer les filtres"
//   <EmptyState cause="nothing-yet" title="Aucune commande" action={<Button>Nouvelle commande</Button>} />
//   <EmptyState cause="error" onRetry={load} />                  // "Chargement impossible", "Réessayer"
//
// - no-results: a filter or a search left nothing; its action clears them (secondary). Its words say
//   what it clears (v5.2.0, P-22): "Effacer les filtres" by default, "Effacer la recherche" with
//   clears="search", for a search that left nothing with no filter set. The page knows which is set.
// - nothing-yet: the list has never held anything; its action creates the first one, and may be the
//   screen's one accent (rule 5) when nothing else on the screen spends it.
// - error: the list could not load; its action tries again (secondary).
// - At most one action: action wins over onClear and onRetry, and only the first of several shows.
// - In operations there is no dashed outline and no sunken fill: the words sit on the surface, the
//   title in the body's strong style, not the display font. In presentation the sunken box stays.
// - It renders the static twin's classes (ud-empty-state and its parts), so the look is one stylesheet
//   in dist/tokens.css for both.
// - Words follow <html lang> (French unless it starts with "en"); each is also a prop.

export type EmptyStateCause = "no-results" | "nothing-yet" | "error"

export interface EmptyStateWords {
  title: Record<EmptyStateCause, string>
  /** no-results, clearing the filters (and any search with them). */
  clear: string
  /** no-results, when only a search is set (clears="search"). */
  clearSearch: string
  retry: string
}

const EMPTY_STATE_WORDS: Record<"fr" | "en", EmptyStateWords> = {
  fr: { title: { "no-results": "Aucun résultat", "nothing-yet": "Rien pour l’instant", error: "Chargement impossible" }, clear: "Effacer les filtres", clearSearch: "Effacer la recherche", retry: "Réessayer" },
  en: { title: { "no-results": "No results", "nothing-yet": "Nothing yet", error: "Could not load" }, clear: "Clear filters", clearSearch: "Clear search", retry: "Retry" },
}

const CAUSE_ICONS: Record<EmptyStateCause, React.ReactNode> = {
  "no-results": <SearchX aria-hidden="true" />,
  "nothing-yet": <Inbox aria-hidden="true" />,
  error: <CircleAlert aria-hidden="true" />,
}

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Why it is empty: its icon, its default title and its action follow. */
  cause?: EmptyStateCause
  /** The one way forward. Wins over onClear and onRetry; only the first of several shows. */
  action?: React.ReactNode
  /** no-results: renders the secondary "Effacer les filtres", or "Effacer la recherche" with clears="search". */
  onClear?: () => void
  /** What onClear clears, for its words: the filters (the default) or, when only a search is set, the search. */
  clears?: "filters" | "search"
  /** error: renders the secondary "Réessayer". */
  onRetry?: () => void
  description?: React.ReactNode
  /** Replaces the cause's icon; null shows none. */
  icon?: React.ReactNode
  /** The cause's words by default. */
  title?: React.ReactNode
  headingLevel?: 2 | 3 | 4
  lang?: "fr" | "en"
  words?: Partial<Omit<EmptyStateWords, "title">> & { title?: Partial<Record<EmptyStateCause, string>> }
}

function emptyStateWords(lang?: "fr" | "en", words?: EmptyStateProps["words"]): EmptyStateWords {
  const language = lang ?? (typeof document !== "undefined" && /^en/i.test(document.documentElement.lang) ? "en" : "fr")
  const base = EMPTY_STATE_WORDS[language]
  return { ...base, ...words, title: { ...base.title, ...words?.title } }
}

/** The first of several actions: the rule is one way forward. */
function oneAction(action: React.ReactNode): React.ReactNode {
  return React.Children.toArray(action)[0] ?? null
}

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ action, cause, className, clears = "filters", description, headingLevel = 3, icon, lang, onClear, onRetry, title, words: wordProps, ...props }, ref) => {
    const words = emptyStateWords(lang, wordProps)
    const shownIcon = icon === undefined ? (cause ? CAUSE_ICONS[cause] : null) : icon
    const shownTitle = title ?? (cause ? words.title[cause] : null)
    const forward =
      action !== undefined && action !== null && action !== false ? (
        oneAction(action)
      ) : cause === "no-results" && onClear ? (
        <Button variant="secondary" onClick={onClear}>
          {clears === "search" ? words.clearSearch : words.clear}
        </Button>
      ) : cause === "error" && onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          {words.retry}
        </Button>
      ) : null
    const Heading = `h${headingLevel}` as "h3"
    return (
      <div ref={ref} data-slot="empty-state" data-cause={cause} className={cn("ud-empty-state", className)} {...props}>
        {shownIcon ? (
          <div data-slot="empty-state-icon" className="ud-empty-state-icon">
            {shownIcon}
          </div>
        ) : null}
        {shownTitle ? (
          <Heading data-slot="empty-state-title" className="ud-empty-state-title">
            {shownTitle}
          </Heading>
        ) : null}
        {description ? (
          <div data-slot="empty-state-description" className="ud-empty-state-description">
            {description}
          </div>
        ) : null}
        {forward ? (
          <div data-slot="empty-state-action" className="ud-empty-state-action">
            {forward}
          </div>
        ) : null}
      </div>
    )
  },
)
EmptyState.displayName = "EmptyState"

export { EmptyState, EMPTY_STATE_WORDS }
