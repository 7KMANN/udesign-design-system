// Saved views (wave 3, W3-26, D-91 proposed): the model, the address and a localStorage store, shared
// by useViewState (use-view-state.ts), ViewTabs (saved-views.tsx) and DisplayOptions
// (display-options.tsx). No React and no DOM writes but the store's and the address's own. Storage is
// the product's: a ViewStore over its own API, or createLocalViewStore for the showcase and products
// without a server.
//
// The address: the working state lives in the address so a link, a reload and Back reopen it. The
// view is `view=<id>`; while the working state equals the view's saved state (a clean view), nothing
// else is written. Once it differs, the whole working state is written beside it (a snapshot):
// `status=hold,production`, `status=!done`, `q=caps`, `sort=due` or `sort=-due`, `group=status`,
// `cols=code,client`, `opts=completed`. Each name is configurable, and every param the view does not
// own is left alone. A snapshot that writes nothing else (every filter cleared) writes `q=`, so a
// reload does not read it as the clean view.
//
// Wave 3 built this beside slice 3's view-state.ts (the filter model and the address, W3-16) in
// parallel: FilterValue, AddressAdapter and browserAddress below have the plan's shape (section 3.6)
// and take slice 3's in their place once both are in one tree.

export type FilterOp = "is" | "is-not"

/** One filter: a field, is or is not, and its values (plan 3.6). */
export interface FilterValue {
  field: string
  op: FilterOp
  values: string[]
}

export interface ViewSort {
  id: string
  desc: boolean
}

/** What a view holds: its filters, search, sort, group, visible columns and the page's switches. */
export interface ViewState {
  filters: FilterValue[]
  q?: string
  sort?: ViewSort
  group?: string
  /** The visible columns; undefined: the page's default. */
  columns?: string[]
  /** The page's switches, such as "Show completed jobs"; a switch left out is off. */
  options?: Record<string, boolean>
}

/** built-in: the product's own views, in code; only saved as new. personal: one person's. shared: everyone's. */
export type ViewScope = "personal" | "shared" | "built-in"

export interface SavedView {
  id: string
  name: string
  scope: ViewScope
  state: ViewState
}

/**
 * Where views are kept: the product's. save() creates or replaces by id and resolves with what was
 * stored; a rejection keeps the view dirty and shows an error. A built-in view's id may be saved too:
 * it holds the person's display for that view (DisplayOptions' "Set as default"), never its filters.
 */
export interface ViewStore {
  list(): Promise<SavedView[]>
  save(view: SavedView): Promise<SavedView>
  remove(id: string): Promise<void>
  /** Offers "Save for everyone" (scope shared). */
  canSaveShared?: boolean
  /** The person's default view, null for the first built-in one. */
  getDefault?(): Promise<string | null>
  setDefault?(id: string): Promise<void>
}

/** Reads and writes the address (plan 3.6). Filter, search, sort and display changes replace; a view switch pushes. */
export interface AddressAdapter {
  read(): URLSearchParams
  write(params: URLSearchParams, mode: "replace" | "push"): void
  subscribe(onChange: () => void): () => void
}

// ---------------------------------------------------------------------------------------------------
// The model

export interface NormaliseOptions {
  /** The page's default sort: a sort equal to it is dropped, so it never makes a view dirty. */
  sort?: ViewSort
}

const sorted = (values: readonly string[]) => [...new Set(values)].sort()

/**
 * One form for comparing: empty filters dropped, values unique and sorted, filters by field, the
 * search trimmed, the default sort dropped, the columns sorted (they say which show, not their
 * order), switches that are off dropped.
 */
export function normaliseView(state: ViewState, options: NormaliseOptions = {}): ViewState {
  const filters = (state.filters ?? [])
    .filter((filter) => filter.values.length > 0)
    .map((filter) => ({ field: filter.field, op: filter.op, values: sorted(filter.values) }))
    .sort((a, b) => a.field.localeCompare(b.field) || a.op.localeCompare(b.op))
  const out: ViewState = { filters }
  const q = state.q?.trim()
  if (q) out.q = q
  const sort = state.sort
  if (sort && !(options.sort && options.sort.id === sort.id && options.sort.desc === sort.desc)) out.sort = { id: sort.id, desc: sort.desc }
  if (state.group) out.group = state.group
  if (state.columns) out.columns = sorted(state.columns)
  const on = Object.keys(state.options ?? {}).filter((key) => state.options?.[key]).sort()
  if (on.length) out.options = Object.fromEntries(on.map((key) => [key, true]))
  return out
}

/** Equal once normalised (values sorted, the default sort dropped). */
export function isSameView(a: ViewState, b: ViewState, options: NormaliseOptions = {}): boolean {
  return JSON.stringify(normaliseView(a, options)) === JSON.stringify(normaliseView(b, options))
}

/** The display part of a state: what DisplayOptions sets, never the filters or the search. */
export function displayOf(state: ViewState): Pick<ViewState, "sort" | "group" | "columns" | "options"> {
  return { sort: state.sort, group: state.group, columns: state.columns, options: state.options }
}

/** A state with another's display part. */
export function withDisplay(state: ViewState, display: Pick<ViewState, "sort" | "group" | "columns" | "options">): ViewState {
  return { filters: state.filters, q: state.q, sort: display.sort, group: display.group, columns: display.columns, options: display.options }
}

/** An id from a name, unique among `taken`: "Rush this week" gives "rush-this-week", then "rush-this-week-2". */
export function viewIdFor(name: string, taken: Iterable<string>): string {
  const base =
    name
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "view"
  const used = new Set(taken)
  if (!used.has(base)) return base
  for (let n = 2; ; n += 1) if (!used.has(`${base}-${n}`)) return `${base}-${n}`
}

// ---------------------------------------------------------------------------------------------------
// The address

export interface ViewParamNames {
  view: string
  q: string
  sort: string
  group: string
  columns: string
  options: string
  /** A filter field's id to its param: { status: "status", method: "method" }. */
  filters: Record<string, string>
}

export const DEFAULT_VIEW_PARAMS: Omit<ViewParamNames, "filters"> = { view: "view", q: "q", sort: "sort", group: "group", columns: "cols", options: "opts" }

/** The full names, from the fields' params and any override. */
export function viewParamNames(fields: ReadonlyArray<{ id: string; param?: string }> = [], names: Partial<ViewParamNames> = {}): ViewParamNames {
  return { ...DEFAULT_VIEW_PARAMS, ...names, filters: { ...Object.fromEntries(fields.map((field) => [field.id, field.param ?? field.id])), ...names.filters } }
}

const stateParams = (names: ViewParamNames) => [names.q, names.sort, names.group, names.columns, names.options, ...Object.values(names.filters)]

const list = (raw: string) => raw.split(",").map((value) => value.trim()).filter(Boolean)

/**
 * The view and the working state the address holds. state is null when the address holds no state
 * param: the view's own state (or its unsaved draft) applies.
 */
export function readViewParams(params: URLSearchParams, names: ViewParamNames): { view: string | null; state: ViewState | null } {
  const view = params.get(names.view) || null
  if (!stateParams(names).some((name) => params.has(name))) return { view, state: null }
  const filters: FilterValue[] = []
  for (const [field, param] of Object.entries(names.filters)) {
    const raw = params.get(param)
    if (raw === null) continue
    const not = raw.startsWith("!")
    const values = list(not ? raw.slice(1) : raw)
    if (values.length) filters.push({ field, op: not ? "is-not" : "is", values })
  }
  const state: ViewState = { filters }
  const q = params.get(names.q)
  if (q) state.q = q
  const sort = params.get(names.sort)
  if (sort) state.sort = sort.startsWith("-") ? { id: sort.slice(1), desc: true } : { id: sort, desc: false }
  const group = params.get(names.group)
  if (group) state.group = group
  const columns = params.get(names.columns)
  if (columns !== null) state.columns = list(columns)
  const options = params.get(names.options)
  if (options) state.options = Object.fromEntries(list(options).map((key) => [key, true]))
  return { view, state }
}

/**
 * The address with the view's params written: every param it owns removed, then `view` (when given)
 * and the snapshot (when given). Params it does not own stay, in their order.
 */
export function writeViewParams(params: URLSearchParams, names: ViewParamNames, view: string | null, state: ViewState | null): URLSearchParams {
  const next = new URLSearchParams(params)
  for (const name of [names.view, ...stateParams(names)]) next.delete(name)
  if (view) next.set(names.view, view)
  if (!state) return next
  const own = normaliseView(state)
  let wrote = false
  const set = (name: string, value: string) => {
    next.set(name, value)
    wrote = true
  }
  for (const filter of own.filters) {
    const param = names.filters[filter.field]
    if (param) set(param, `${filter.op === "is-not" ? "!" : ""}${filter.values.join(",")}`)
  }
  if (own.q) set(names.q, own.q)
  if (own.sort) set(names.sort, `${own.sort.desc ? "-" : ""}${own.sort.id}`)
  if (own.group) set(names.group, own.group)
  if (own.columns) set(names.columns, own.columns.join(","))
  if (own.options) set(names.options, Object.keys(own.options).join(","))
  // Nothing else to write: an empty search marks the snapshot, so a reload does not read the clean view.
  if (!wrote) next.set(names.q, "")
  return next
}

/** A query string that keeps the separators readable: `?status=hold,production&sort=-due`. */
export function formatQuery(params: URLSearchParams): string {
  const parts = [...params].map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value).replace(/%2C/gi, ",")}`)
  return parts.length ? `?${parts.join("&")}` : ""
}

/** The browser's address: location, history and popstate. */
export function browserAddress(win: Window = window): AddressAdapter {
  return {
    read: () => new URLSearchParams(win.location.search),
    write: (params, mode) => {
      const url = `${win.location.pathname}${formatQuery(params)}${win.location.hash}`
      if (url === `${win.location.pathname}${win.location.search}${win.location.hash}`) return
      if (mode === "push") win.history.pushState(win.history.state, "", url)
      else win.history.replaceState(win.history.state, "", url)
    },
    subscribe: (onChange) => {
      win.addEventListener("popstate", onChange)
      return () => win.removeEventListener("popstate", onChange)
    },
  }
}

/** An address in memory, for a workbench example or a test: push and Back work as the browser's. */
export function memoryAddress(initial = ""): AddressAdapter & { back(): void; entries(): string[] } {
  const stack = [initial.replace(/^\?/, "")]
  let at = 0
  const listeners = new Set<() => void>()
  return {
    read: () => new URLSearchParams(stack[at]),
    write: (params, mode) => {
      const next = formatQuery(params).replace(/^\?/, "")
      if (mode === "push") {
        stack.splice(at + 1, stack.length, next)
        at += 1
      } else stack[at] = next
    },
    subscribe: (onChange) => {
      listeners.add(onChange)
      return () => listeners.delete(onChange)
    },
    back: () => {
      if (at === 0) return
      at -= 1
      for (const listener of listeners) listener()
    },
    entries: () => [...stack],
  }
}

// ---------------------------------------------------------------------------------------------------
// A store in localStorage

export interface LocalViewStoreOptions {
  /** localStorage by default; any Storage, such as sessionStorage or a test double. */
  storage?: Storage
  /** Offers "Save for everyone": in one browser, shared views are only kept apart by their scope. */
  canSaveShared?: boolean
  /** Views the store starts with when it holds none yet, such as a seeded personal view. */
  seed?: SavedView[]
}

/**
 * Views kept in localStorage under `key`, the default view under `key:default`: for the showcase and
 * products without a server. A storage that throws (private mode, quota) rejects, and the view stays
 * dirty.
 */
export function createLocalViewStore(key: string, options: LocalViewStoreOptions = {}): ViewStore {
  const storage = () => options.storage ?? globalThis.localStorage
  const read = (): SavedView[] => {
    const raw = storage().getItem(key)
    if (raw === null) return options.seed ? options.seed.map((view) => ({ ...view })) : []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as SavedView[]) : []
  }
  const write = (views: SavedView[]) => storage().setItem(key, JSON.stringify(views))
  return {
    canSaveShared: options.canSaveShared,
    list: async () => read(),
    save: async (view) => {
      const views = read()
      const at = views.findIndex((item) => item.id === view.id)
      const stored: SavedView = { id: view.id, name: view.name, scope: view.scope, state: normaliseView(view.state) }
      if (at < 0) views.push(stored)
      else views[at] = stored
      write(views)
      return stored
    },
    remove: async (id) => {
      write(read().filter((view) => view.id !== id))
    },
    getDefault: async () => storage().getItem(`${key}:default`),
    setDefault: async (id) => storage().setItem(`${key}:default`, id),
  }
}
