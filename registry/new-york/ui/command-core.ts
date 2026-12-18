// The command menu's model (wave 3, roadmap spec 14, D-94 proposed): the items, the groups and their
// order, the filter and its rank, the recent list and the sources, with no React, so the menu and a
// test read one set of rules. command-menu.tsx draws it on Base UI Autocomplete.
//
// - Groups, in order: Recent (only while the query is empty), the actions for the context (the
//   highlighted or ticked records, "Actions for J-2418"), Go to, Create, then a product's own groups
//   by their order. An empty group hides; at most 50 rows show.
// - The filter ignores accents and case (Intl.Collator, sensitivity "base", as Base UI's useFilter):
//   "etiquette" finds "Étiquette". A word that starts a match ranks above a match inside a word, and
//   the label ranks above the keywords. Each word of the query must match somewhere.
// - Recent holds the last 5 ids run, newest first; only ids still registered show.
// - A source searches the product's records (jobs, clients) on each change of the query, 150ms after
//   the last key, and the change before it is aborted. The client never filters a source's results;
//   the server found them. They follow the group's ranked items in the order the source returned them.

/** One row of the menu. Icon is a React node in command-menu.tsx; this file never draws it. */
export interface CommandItem<Icon = unknown> {
  /** Unique among the items registered at once; Recent stores it. */
  id: string
  label: string
  /** "recent", "context", "goto", "create", or a product's group id. */
  group: string
  icon?: Icon
  /** The muted second text: "J-2418", "Ouvre la fiche". */
  description?: string
  /**
   * The language of its label and description when it is not the menu's, as a BCP 47 tag: "en" for
   * "Dashboard" in a French menu. Both carry lang, so a screen reader reads them in it (WCAG 3.1.2).
   * A disabled item's reason is the menu's words and keeps the menu's language. Δ-273 (proposed).
   */
  lang?: string
  /** Words that find it besides its label: codes, the other language's words. */
  keywords?: string[]
  /** Keys drawn at the end with Kbd: ["mod", "z"]. A hint only; the menu binds nothing. */
  shortcut?: string[]
  /** Navigation: Enter goes there. */
  href?: string
  /** What it does. The menu closes first, so the focus is back on the opener when it runs. */
  run?: (context: { close(): void }) => void | Promise<void>
  /** Why it cannot run now; shown as its description, and it does not run. */
  disabled?: string
  /** A sub-list, such as "Change status…": Enter opens it, Escape steps back out. */
  children?: () => CommandItem<Icon>[] | Promise<CommandItem<Icon>[]>
}

export interface CommandGroup {
  id: string
  label: string
  /** Product groups sort by it after Create; the built-in groups take 0 to 3. */
  order: number
}

/** The records an action applies to: "J-2418", "3 jobs". Its items form the context group. */
export interface CommandContext<Icon = unknown> {
  label: string
  items: CommandItem<Icon>[]
}

/** Where the recent ids live: localStorage by default, a product's own store if it syncs them. */
export interface RecentStore {
  read(): string[]
  write(ids: string[]): void
}

/** A search over a product's records, run as the query changes. */
export interface CommandSource<Icon = unknown> {
  /** The group its results show in. */
  group: string
  search(query: string, signal: AbortSignal): Promise<CommandItem<Icon>[]>
}

export const RECENT_KEY = "ud-command-recent"
export const RECENT_LIMIT = 5
export const MAX_ROWS = 50
export const SOURCE_DELAY_MS = 150

export const BUILT_IN_GROUPS = ["recent", "context", "goto", "create"] as const

export type CommandLanguage = "fr" | "en"

export interface CommandWords {
  /** The dialog's name. */
  title: string
  placeholder: string
  /** The field's name, for a screen reader. */
  field: string
  recent: string
  context: (label: string) => string
  goto: string
  create: string
  empty: string
  searching: string
  failed: string
  count: (count: number) => string
  /** The context chip's remove button and the sub-list's back chip. */
  removeContext: (label: string) => string
  back: (label: string) => string
  /** The help line a screen reader hears with the field. */
  help: string
  /** The close button's name (shown under 768px, where the menu fills the screen). */
  close: string
}

export const COMMAND_WORDS: Record<CommandLanguage, CommandWords> = {
  fr: {
    title: "Menu des commandes",
    placeholder: "Tapez une commande ou cherchez…",
    field: "Chercher une commande",
    recent: "Récents",
    context: (label) => `Actions pour ${label}`,
    goto: "Aller à",
    create: "Créer",
    empty: "Aucun résultat",
    searching: "Recherche…",
    failed: "La recherche a échoué. Réessayer",
    count: (count) => (count === 0 ? "Aucun résultat" : count === 1 ? "1 résultat" : `${count} résultats`),
    removeContext: (label) => `Retirer ${label}`,
    back: (label) => `Revenir de ${label}`,
    help: "Flèches pour choisir, Entrée pour lancer, Échap pour fermer.",
    close: "Fermer",
  },
  en: {
    title: "Command menu",
    placeholder: "Type a command or search…",
    field: "Search commands",
    recent: "Recent",
    context: (label) => `Actions for ${label}`,
    goto: "Go to",
    create: "Create",
    empty: "No results",
    searching: "Searching…",
    failed: "Search failed. Retry",
    count: (count) => (count === 0 ? "No results" : count === 1 ? "1 result" : `${count} results`),
    removeContext: (label) => `Remove ${label}`,
    back: (label) => `Back from ${label}`,
    help: "Arrows to choose, Enter to run, Escape to close.",
    close: "Close",
  },
}

/** English when the nearest lang starts with "en", French otherwise (as the toasts' words). */
export function commandLanguage(from?: Element | null, doc: Document | undefined = typeof document === "undefined" ? undefined : document): CommandLanguage {
  const lang = from?.closest("[lang]")?.getAttribute("lang") ?? doc?.documentElement.lang ?? ""
  return /^en/i.test(lang) ? "en" : "fr"
}

/** The built-in groups' labels, in their order, then the product's groups by order. */
export function commandGroups(words: CommandWords, contextLabel: string | null, extra: CommandGroup[] = []): CommandGroup[] {
  const builtIn: CommandGroup[] = [
    { id: "recent", label: words.recent, order: 0 },
    { id: "context", label: contextLabel ? words.context(contextLabel) : "", order: 1 },
    { id: "goto", label: words.goto, order: 2 },
    { id: "create", label: words.create, order: 3 },
  ]
  const own = extra.filter((group) => !(BUILT_IN_GROUPS as readonly string[]).includes(group.id))
  return [...builtIn, ...[...own].sort((a, b) => a.order - b.order)]
}

// ---------------------------------------------------------------------------------------------------
// The filter and its rank

export type MatchKind = "start" | "inside"

const WORD_CHAR = /[\p{L}\p{N}]/u

/** A collator that ignores accents and case, as Base UI's useFilter builds it. */
export function createCollator(locale?: Intl.LocalesArgument): Intl.Collator {
  return new Intl.Collator(locale, { usage: "search", sensitivity: "base", ignorePunctuation: false })
}

/**
 * Where query first matches inside text, ignoring accents and case: "start" when a match begins a
 * word, else "inside", else null. A window the length of the query slides over the text, compared
 * by the collator, as Base UI's contains() does.
 */
export function findMatch(text: string, query: string, collator: Intl.Collator): MatchKind | null {
  const haystack = text.normalize("NFC")
  const needle = query.normalize("NFC")
  if (!needle) return "start"
  let inside = false
  for (let at = 0; at + needle.length <= haystack.length; at += 1) {
    if (collator.compare(needle, haystack.slice(at, at + needle.length)) !== 0) continue
    if (at === 0 || !WORD_CHAR.test(haystack[at - 1])) return "start"
    inside = true
  }
  return inside ? "inside" : null
}

/** The rank of one item for a query: 0 hides it. Higher is better. */
export function scoreItem(item: Pick<CommandItem, "label" | "keywords">, query: string, collator: Intl.Collator): number {
  const terms = query.trim().split(/\s+/).filter(Boolean)
  if (!terms.length) return 1
  let total = 0
  for (const term of terms) {
    const inLabel = findMatch(item.label, term, collator)
    let best = inLabel === "start" ? 4 : inLabel === "inside" ? 3 : 0
    if (best < 2) {
      for (const keyword of item.keywords ?? []) {
        const inKeyword = findMatch(keyword, term, collator)
        const score = inKeyword === "start" ? 2 : inKeyword === "inside" ? 1 : 0
        if (score > best) best = score
        if (best === 2) break
      }
    }
    if (best === 0) return 0
    total += best
  }
  // The whole query starting the label beats the same words found apart.
  if (terms.length > 1 && findMatch(item.label, query.trim(), collator) === "start") total += 1
  return total
}

/** The items that match, best first; equal ranks keep their given order. */
export function rankItems<T extends Pick<CommandItem, "label" | "keywords">>(items: readonly T[], query: string, collator: Intl.Collator = createCollator()): T[] {
  if (!query.trim()) return [...items]
  return items
    .map((item, index) => ({ item, index, score: scoreItem(item, query, collator) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.item)
}

// ---------------------------------------------------------------------------------------------------
// The groups shown

/** One row as the list draws it: the same item may show in Recent and in its own group. */
export type CommandRow<Icon = unknown> = {
  key: string
  item: CommandItem<Icon>
}

// A type, not an interface, so it fits Base UI's Group shape.
export type CommandSection<Icon = unknown> = {
  id: string
  label: string
  items: CommandRow<Icon>[]
}

export interface BuildSectionsOptions<Icon = unknown> {
  /** Every item the mounted screens registered. */
  items: readonly CommandItem<Icon>[]
  query: string
  /** The context, unless the person dropped it. */
  context?: CommandContext<Icon> | null
  /** Recent ids, newest first. */
  recent?: readonly string[]
  /** The sources' results, each in its group. */
  found?: readonly CommandItem<Icon>[]
  words: CommandWords
  groups?: CommandGroup[]
  collator?: Intl.Collator
  limit?: number
}

/** The sections the menu shows, in order, empty ones left out, at most `limit` rows in all. */
export function buildSections<Icon = unknown>({ items, query, context, recent = [], found = [], words, groups = [], collator = createCollator(), limit = MAX_ROWS }: BuildSectionsOptions<Icon>): CommandSection<Icon>[] {
  const order = commandGroups(words, context?.label ?? null, groups)
  const empty = !query.trim()
  const byGroup = new Map<string, CommandItem<Icon>[]>()
  const add = (group: string, item: CommandItem<Icon>) => {
    const list = byGroup.get(group) ?? []
    list.push(item)
    byGroup.set(group, list)
  }
  if (empty) {
    const known = new Map(items.map((item) => [item.id, item]))
    recent.forEach((id) => {
      const item = known.get(id)
      if (item) add("recent", item)
    })
  }
  context?.items.forEach((item) => add("context", item))
  items.forEach((item) => add(item.group === "recent" || item.group === "context" ? "goto" : item.group, item))
  // The sources' results, apart: the server found them, so the client never filters or re-ranks them.
  const foundByGroup = new Map<string, CommandItem<Icon>[]>()
  found.forEach((item) => {
    const list = foundByGroup.get(item.group) ?? []
    list.push(item)
    foundByGroup.set(item.group, list)
  })
  // A group nobody declared still shows, after the declared ones, labelled by its id.
  const declared = new Set(order.map((group) => group.id))
  const extra = [...new Set([...byGroup.keys(), ...foundByGroup.keys()])].filter((id) => !declared.has(id)).map((id, index) => ({ id, label: id, order: 1000 + index }))
  const sections: CommandSection<Icon>[] = []
  let left = limit
  for (const group of [...order, ...extra]) {
    if (left <= 0) break
    const list = byGroup.get(group.id) ?? []
    const shown = [...(group.id === "recent" ? list : rankItems(list, query, collator)), ...(foundByGroup.get(group.id) ?? [])]
    const rows = shown.slice(0, left).map((item) => ({ key: `${group.id}:${item.id}`, item }))
    if (!rows.length) continue
    left -= rows.length
    sections.push({ id: group.id, label: group.label, items: rows })
  }
  return sections
}

/** How many rows the sections hold. */
export function countRows(sections: readonly CommandSection<unknown>[]): number {
  return sections.reduce((sum, section) => sum + section.items.length, 0)
}

// ---------------------------------------------------------------------------------------------------
// Recent

/** The recent list after id ran: it moves to the front, the oldest leaves past the limit. */
export function pushRecent(ids: readonly string[], id: string, limit: number = RECENT_LIMIT): string[] {
  return [id, ...ids.filter((value) => value !== id)].slice(0, limit)
}

/** Recent ids in localStorage, under "ud-command-recent". A store that throws (private mode) keeps nothing. */
export function createLocalRecentStore(key: string = RECENT_KEY, storage: Pick<Storage, "getItem" | "setItem"> | undefined = typeof localStorage === "undefined" ? undefined : localStorage): RecentStore {
  return {
    read() {
      try {
        const raw = storage?.getItem(key)
        const value: unknown = raw ? JSON.parse(raw) : []
        return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string").slice(0, RECENT_LIMIT) : []
      } catch {
        return []
      }
    },
    write(ids) {
      try {
        storage?.setItem(key, JSON.stringify(ids.slice(0, RECENT_LIMIT)))
      } catch {
        // Storage full or refused: Recent lasts for the page only.
      }
    },
  }
}

/** Recent ids in memory, for a test or a workbench page. */
export function memoryRecentStore(initial: string[] = []): RecentStore {
  let ids = [...initial]
  return {
    read: () => [...ids],
    write(next) {
      ids = [...next]
    },
  }
}

// ---------------------------------------------------------------------------------------------------
// Sources

export type SourceStatus = "idle" | "searching" | "done" | "failed"

export interface SourceState<Icon = unknown> {
  status: SourceStatus
  query: string
  items: CommandItem<Icon>[]
}

export interface SourceRunner {
  /** Searches for the query after the delay; an empty query clears the results at once. */
  run(query: string): void
  /** Runs the last query again at once (the "Retry" row). */
  retry(): void
  /** Aborts what is waiting or running. */
  stop(): void
}

export interface SourceRunnerOptions<Icon = unknown> {
  sources: readonly CommandSource<Icon>[]
  onChange: (state: SourceState<Icon>) => void
  delay?: number
  /** A test passes fake timers through these. */
  setTimer?: (callback: () => void, ms: number) => unknown
  clearTimer?: (handle: unknown) => void
}

/**
 * Runs the sources as the query changes: 150ms after the last change, the previous search aborted
 * through its AbortController, so an old answer never replaces a newer one. A source that rejects
 * (not by the abort) turns the state to "failed".
 */
export function createSourceRunner<Icon = unknown>({
  sources,
  onChange,
  delay = SOURCE_DELAY_MS,
  setTimer = (callback, ms) => setTimeout(callback, ms),
  clearTimer = (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
}: SourceRunnerOptions<Icon>): SourceRunner {
  let timer: unknown = null
  let controller: AbortController | null = null
  let last = ""
  const cancel = () => {
    if (timer !== null) clearTimer(timer)
    timer = null
    controller?.abort()
    controller = null
  }
  const search = (query: string) => {
    timer = null
    const current = new AbortController()
    controller = current
    onChange({ status: "searching", query, items: [] })
    Promise.all(sources.map((source) => source.search(query, current.signal).then((items) => items.map((item) => ({ ...item, group: item.group || source.group })))))
      .then((lists) => {
        if (current.signal.aborted) return
        controller = null
        onChange({ status: "done", query, items: lists.flat() })
      })
      .catch(() => {
        if (current.signal.aborted) return
        controller = null
        onChange({ status: "failed", query, items: [] })
      })
  }
  return {
    run(query) {
      last = query
      cancel()
      if (!sources.length) return
      if (!query.trim()) {
        onChange({ status: "idle", query, items: [] })
        return
      }
      onChange({ status: "searching", query, items: [] })
      timer = setTimer(() => search(query), delay)
    },
    retry() {
      cancel()
      if (sources.length && last.trim()) search(last)
    },
    stop: cancel,
  }
}
