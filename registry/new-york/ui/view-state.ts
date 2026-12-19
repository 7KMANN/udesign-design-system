/**
 * View state in the address (wave 3, W3-16, D-90 proposed): the filter model, and reading and
 * writing a list's own params. No React and no other item, so a static page's script, a server and
 * the React parts (FilterBar, saved views, display options) read one model.
 *
 *   const config = { fields: [{ id: "status" }, { id: "method" }], params: { page: "pg" } }
 *   const state = readViewState(new URLSearchParams(location.search), config)
 *   // { filters: [{ field: "status", op: "is", values: ["hold", "production"] }], q: "caps", ... }
 *   const next = writeViewState(new URLSearchParams(location.search), state, config)
 *
 * The params (each name configurable; a field's is its param, else its id):
 *
 *   is, is not    status=hold,production   status=!done
 *   search        q=caps
 *   sort          sort=due   sort=-due (descending)
 *   group         group=status
 *   columns       cols=code,client (only when they differ from the view's)
 *   view          view=mine
 *   page          page=3 (the showcase names it pg: its own page param routes its pages)
 *
 * Only a list's own params are read and written: every other param stays as it was, in its place.
 * A filter, the search, the sort and the display replace the history entry; a view switch pushes one
 * (planner's reading: Back leaves a filter, it does not undo it; a view is a place). Back and Forward
 * read the state again through the adapter's subscribe.
 */

export type FilterOp = "is" | "is-not"

/** One set filter: a field, is or is not, and the values it keeps (or leaves out). */
export interface FilterValue {
  field: string
  op: FilterOp
  values: string[]
}

export interface FilterOption {
  value: string
  label: string
}

/**
 * A field a list can be filtered by. Dates are enum presets ("Overdue", "Due this week"). TOption
 * and TIcon let the React parts carry a Picker option and a node without this file importing React.
 */
export interface FilterField<TOption extends FilterOption = FilterOption, TIcon = unknown> {
  id: string
  label: string
  kind: "enum" | "person"
  options: readonly TOption[]
  /** The address param, when it is not the id. */
  param?: string
  icon?: TIcon
  /**
   * The server reads one value and cannot negate (v5.1.0, Δ-281): the chip says "is" as plain text,
   * its Picker takes one value, and an address's "is not" or extra values are dropped on reading.
   */
  single?: boolean
}

/**
 * The filter bar's words (FilterBar in filter-bar.tsx, and the static filter row of dist/ud-static.js,
 * v5.1.0, Δ-282), here with no React so both twins say the same. filter-bar.tsx re-exports them.
 */
export interface FilterBarWords {
  /** "+ Filter": the toolbar's and the bar's add button. */
  add: string
  /** "+ Add filter", in the drawer. */
  addRow: string
  /** The add menu's name. */
  fields: string
  clear: string
  done: string
  /** The phone button: "Filters (3)", or "Filters" with none set. */
  filters: (count: number) => string
  title: string
  /** The drawer's line under its title. */
  live: string
  is: string
  isNot: string
  /**
   * The language of is and isNot when it is not the page's: "en" on a French page, where the operator
   * words are English (Kaleb, 2026-12-18: "English everywhere: is, is not"). Each element that shows
   * one of them carries it as lang, so a screen reader says it in English. A caller that passes its
   * own operator words in the page's language passes undefined here.
   */
  operatorLang?: string
  /** The operator's name: "Status filter operator". */
  operator: (field: string) => string
  /** The remove's name: "Remove Status filter". */
  remove: (field: string) => string
  /** A chip's group name: "Status filter". */
  chip: (field: string) => string
  /** Several values: "2 statuses", else "2 values". */
  count: (count: number, plural?: string) => string
  /** Said politely after a change: "12 results"; a page passes its own noun ("12 jobs"). */
  result: (count: number) => string
  /** The bar's group name. */
  bar: string
}

export const FILTER_BAR_WORDS: Record<"fr" | "en", FilterBarWords> = {
  fr: {
    add: "Filtre",
    addRow: "Ajouter un filtre",
    fields: "Filtrer par",
    clear: "Effacer",
    done: "Terminé",
    filters: (count) => (count ? `Filtres (${count})` : "Filtres"),
    title: "Filtres",
    live: "Les changements s'appliquent tout de suite.",
    // The operator is the same English word in every language (Kaleb, 2026-12-18: "English everywhere:
    // is, is not"); the field, the values and the labels stay in the page's language.
    is: "is",
    isNot: "is not",
    operatorLang: "en",
    operator: (field) => `Opérateur du filtre ${field}`,
    remove: (field) => `Retirer le filtre ${field}`,
    chip: (field) => `Filtre ${field}`,
    count: (count, plural) => `${count} ${plural ?? "valeurs"}`,
    result: (count) => (count === 1 ? "1 résultat" : `${count} résultats`),
    bar: "Filtres",
  },
  en: {
    add: "Filter",
    addRow: "Add filter",
    fields: "Filter by",
    clear: "Clear",
    done: "Done",
    filters: (count) => (count ? `Filters (${count})` : "Filters"),
    title: "Filters",
    live: "Changes apply at once.",
    is: "is",
    isNot: "is not",
    operator: (field) => `${field} filter operator`,
    remove: (field) => `Remove ${field} filter`,
    chip: (field) => `${field} filter`,
    count: (count, plural) => `${count} ${plural ?? "values"}`,
    result: (count) => (count === 1 ? "1 result" : `${count} results`),
    bar: "Filters",
  },
}

export interface ViewSort {
  id: string
  desc: boolean
}

/** What a list shows, as the address holds it. Display options beyond these are the product's. */
export interface ViewState {
  filters: FilterValue[]
  q?: string
  sort?: ViewSort
  group?: string
  columns?: string[]
  view?: string
  page?: number
}

export interface ViewParamNames {
  q: string
  sort: string
  group: string
  cols: string
  view: string
  page: string
}

export const DEFAULT_PARAM_NAMES: ViewParamNames = { q: "q", sort: "sort", group: "group", cols: "cols", view: "view", page: "page" }

export interface ViewStateConfig {
  /** The fields; only id, param and single are read here. */
  fields: readonly Pick<FilterField, "id" | "param" | "single">[]
  /** Other names for the list's own params: { page: "pg" }. */
  params?: Partial<ViewParamNames>
  /** Values that are not written because they are the default: the sort, the group, the columns. */
  defaults?: Pick<ViewState, "sort" | "group" | "columns">
}

export type WriteMode = "replace" | "push"

/** Where the state lives: the browser's address by default, a router's in a framework. */
export interface AddressAdapter {
  read(): URLSearchParams
  write(params: URLSearchParams, mode: WriteMode): void
  subscribe(onChange: () => void): () => void
}

const namesOf = (config: ViewStateConfig): ViewParamNames => ({ ...DEFAULT_PARAM_NAMES, ...config.params })
const paramOf = (field: Pick<FilterField, "id" | "param">) => field.param ?? field.id

/** Every param the list owns: its fields' and the six of its view. */
export function ownParams(config: ViewStateConfig): string[] {
  const names = namesOf(config)
  return [...config.fields.map(paramOf), names.view, names.q, names.sort, names.group, names.cols, names.page]
}

// A list's items are joined by commas, so an item escapes its own commas, its percent signs and a
// leading "!" (which marks "is not" on the whole list). The address keeps the commas readable.
const escapeItem = (item: string) => item.replace(/%/g, "%25").replace(/,/g, "%2C").replace(/^!/, "%21")
const unescapeItem = (item: string) => {
  try {
    return decodeURIComponent(item)
  } catch {
    return item
  }
}
const splitList = (raw: string) => raw.split(",").filter((item) => item !== "").map(unescapeItem)
const joinList = (items: readonly string[]) => items.map(escapeItem).join(",")

/** status=hold,production is one "is" filter; status=!done one "is not" filter; an empty list none. */
export function parseFilterParam(field: string, raw: string | null): FilterValue | null {
  if (raw == null) return null
  const not = raw.startsWith("!")
  const values = splitList(not ? raw.slice(1) : raw)
  return values.length ? { field, op: not ? "is-not" : "is", values } : null
}

export function formatFilterParam(filter: Pick<FilterValue, "op" | "values">): string {
  return `${filter.op === "is-not" ? "!" : ""}${joinList(filter.values)}`
}

export function parseSort(raw: string | null): ViewSort | undefined {
  if (!raw) return undefined
  const desc = raw.startsWith("-")
  const id = desc ? raw.slice(1) : raw
  return id ? { id, desc } : undefined
}

export const formatSort = (sort: ViewSort) => `${sort.desc ? "-" : ""}${sort.id}`

/**
 * A single field (Δ-281) keeps its first value and "is": the server it feeds takes nothing else.
 * readViewState fits what the address holds, and useFilterBar what a page hands it.
 */
export function fitField(field: Pick<FilterField, "single">, filter: FilterValue): FilterValue
export function fitField(field: Pick<FilterField, "single">, filter: FilterValue | null): FilterValue | null
export function fitField(field: Pick<FilterField, "single">, filter: FilterValue | null): FilterValue | null {
  return filter && field.single ? { field: filter.field, op: "is", values: filter.values.slice(0, 1) } : filter
}

/** The state the params hold. Params that are not the list's are not read. */
export function readViewState(params: URLSearchParams, config: ViewStateConfig): ViewState {
  const names = namesOf(config)
  const filters = config.fields.map((field) => fitField(field, parseFilterParam(field.id, params.get(paramOf(field))))).filter((f): f is FilterValue => f !== null)
  const state: ViewState = { filters }
  const q = params.get(names.q)
  if (q) state.q = q
  const sort = parseSort(params.get(names.sort))
  if (sort) state.sort = sort
  const group = params.get(names.group)
  if (group) state.group = group
  const cols = params.get(names.cols)
  if (cols != null) state.columns = splitList(cols)
  const view = params.get(names.view)
  if (view) state.view = view
  const page = Number.parseInt(params.get(names.page) ?? "", 10)
  if (Number.isFinite(page) && page > 1) state.page = page
  return state
}

const sameList = (a: readonly string[] | undefined, b: readonly string[] | undefined) => (a ?? []).length === (b ?? []).length && (a ?? []).every((item, i) => item === (b ?? [])[i])
const sameSort = (a: ViewSort | undefined, b: ViewSort | undefined) => (a?.id ?? "") === (b?.id ?? "") && (a?.desc ?? false) === (b?.desc ?? false)

/**
 * The params with the list's own replaced by the state's: every other param keeps its value and its
 * place, and a param the state leaves empty is taken out. A copy; the input is left alone.
 */
export function writeViewState(params: URLSearchParams, state: ViewState, config: ViewStateConfig): URLSearchParams {
  const names = namesOf(config)
  const own = new Set(ownParams(config))
  const next = new URLSearchParams()
  const set = new Map<string, string>()
  if (state.view) set.set(names.view, state.view)
  for (const field of config.fields) {
    const filter = state.filters.find((f) => f.field === field.id && f.values.length > 0)
    if (filter) set.set(paramOf(field), formatFilterParam(filter))
  }
  if (state.q?.trim()) set.set(names.q, state.q)
  if (state.sort && !sameSort(state.sort, config.defaults?.sort)) set.set(names.sort, formatSort(state.sort))
  if (state.group && state.group !== config.defaults?.group) set.set(names.group, state.group)
  if (state.columns && !sameList(state.columns, config.defaults?.columns)) set.set(names.cols, joinList(state.columns))
  if (state.page && state.page > 1) set.set(names.page, String(state.page))
  // Others keep their place; an own param already there is rewritten where it was.
  for (const [key, value] of params) {
    if (!own.has(key)) next.append(key, value)
    else if (set.has(key)) {
      next.append(key, set.get(key) as string)
      set.delete(key)
    }
  }
  for (const [key, value] of set) next.append(key, value)
  return next
}

/** A view switch pushes a history entry; everything else replaces the current one. */
export function writeModeFor(previous: ViewState, next: ViewState): WriteMode {
  return (previous.view ?? "") !== (next.view ?? "") ? "push" : "replace"
}

/** Filters with no values dropped and each list sorted, so two states that show the same compare equal. */
export function normalizeFilters(filters: readonly FilterValue[]): FilterValue[] {
  return filters
    .filter((f) => f.values.length > 0)
    .map((f) => ({ field: f.field, op: f.op, values: [...new Set(f.values)].sort() }))
    .sort((a, b) => a.field.localeCompare(b.field))
}

/** Do two states show the same list? Values sorted, empty filters and the default sort dropped. */
export function sameViewState(a: ViewState, b: ViewState, defaults: ViewStateConfig["defaults"] = {}): boolean {
  const fa = normalizeFilters(a.filters)
  const fb = normalizeFilters(b.filters)
  if (fa.length !== fb.length) return false
  if (!fa.every((f, i) => f.field === fb[i].field && f.op === fb[i].op && sameList(f.values, fb[i].values))) return false
  return (
    (a.q ?? "").trim() === (b.q ?? "").trim() &&
    sameSort(a.sort ?? defaults.sort, b.sort ?? defaults.sort) &&
    (a.group ?? defaults.group ?? "") === (b.group ?? defaults.group ?? "") &&
    sameList(a.columns ?? defaults.columns, b.columns ?? defaults.columns) &&
    (a.view ?? "") === (b.view ?? "") &&
    (a.page ?? 1) === (b.page ?? 1)
  )
}

/** Does a row pass the filters? valuesOf gives the row's values for a field (several for a person or a method). */
export function matchesFilters<Row>(row: Row, filters: readonly FilterValue[], valuesOf: (row: Row, field: string) => readonly string[]): boolean {
  return filters.every((filter) => {
    if (!filter.values.length) return true
    const has = valuesOf(row, filter.field).some((value) => filter.values.includes(value))
    return filter.op === "is" ? has : !has
  })
}

/**
 * The query string, with commas, colons and the "!" left readable (status=hold,production rather
 * than status=hold%2Cproduction). URLSearchParams reads it back the same.
 */
export function toQueryString(params: URLSearchParams): string {
  const pairs: string[] = []
  for (const [key, value] of params) {
    const encode = (text: string) => encodeURIComponent(text).replace(/%2C/gi, ",").replace(/%3A/gi, ":")
    pairs.push(`${encode(key)}=${encode(value)}`)
  }
  return pairs.length ? `?${pairs.join("&")}` : ""
}

/** The browser's address: location, history.replaceState or pushState, and popstate for Back and Forward. */
export function browserAddress(win: Window = window): AddressAdapter {
  return {
    read: () => new URLSearchParams(win.location.search),
    write: (params, mode) => {
      const url = `${win.location.pathname}${toQueryString(params)}${win.location.hash}`
      if (`${win.location.pathname}${win.location.search}${win.location.hash}` === url) return
      if (mode === "push") win.history.pushState(win.history.state, "", url)
      else win.history.replaceState(win.history.state, "", url)
    },
    subscribe: (onChange) => {
      win.addEventListener("popstate", onChange)
      return () => win.removeEventListener("popstate", onChange)
    },
  }
}

/**
 * An address in memory, for a workbench, a test, or a list that keeps no address. entries is the
 * history; a push drops the entries after the current one, as the browser's does, and back() steps
 * back and tells the subscribers, as popstate does (saved views, W3-26).
 */
export function memoryAddress(initial = ""): AddressAdapter & { entries: string[]; back(): void } {
  const entries = [initial.replace(/^\?/, "")]
  let at = 0
  const listeners = new Set<() => void>()
  return {
    entries,
    read: () => new URLSearchParams(entries[at]),
    write: (params, mode) => {
      const query = toQueryString(params).replace(/^\?/, "")
      if (mode === "push") {
        entries.splice(at + 1, entries.length, query)
        at += 1
      } else entries[at] = query
    },
    subscribe: (onChange) => {
      listeners.add(onChange)
      return () => listeners.delete(onChange)
    },
    back: () => {
      if (at === 0) return
      at -= 1
      listeners.forEach((listener) => listener())
    },
  }
}

/**
 * The state of one list over an address: read() gives the same object until the address changes,
 * so a React store can hold it; write() keeps every other param and picks replace or push.
 */
export interface AddressState {
  read(): ViewState
  write(next: ViewState, mode?: WriteMode): void
  subscribe(onChange: () => void): () => void
}

export function createAddressState(address: AddressAdapter, config: ViewStateConfig): AddressState {
  let cachedKey: string | null = null
  let cached: ViewState = { filters: [] }
  const listeners = new Set<() => void>()
  const read = () => {
    const params = address.read()
    const own = new Set(ownParams(config))
    const key = [...params].filter(([k]) => own.has(k)).map(([k, v]) => `${k}=${v}`).join("&")
    if (key !== cachedKey) {
      cachedKey = key
      cached = readViewState(params, config)
    }
    return cached
  }
  return {
    read,
    write: (next, mode) => {
      const previous = read()
      address.write(writeViewState(address.read(), next, config), mode ?? writeModeFor(previous, next))
      listeners.forEach((listener) => listener())
    },
    subscribe: (onChange) => {
      listeners.add(onChange)
      const off = address.subscribe(onChange)
      return () => {
        listeners.delete(onChange)
        off()
      }
    },
  }
}
