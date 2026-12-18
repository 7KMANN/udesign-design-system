"use client"

import * as React from "react"

import { toast } from "@/components/ui/toaster"
import {
  type AddressAdapter,
  browserAddress,
  displayOf,
  formatQuery,
  isSameView,
  type NormaliseOptions,
  normaliseView,
  readViewParams,
  type SavedView,
  type ViewParamNames,
  viewIdFor,
  viewParamNames,
  type ViewScope,
  type ViewSort,
  type ViewState,
  type ViewStore,
  withDisplay,
  writeViewParams,
} from "@/components/ui/saved-views-core"

/**
 * The saved views of a list or a table (wave 3, W3-26, D-91 proposed):
 *
 *   const views = useViewState({ store, builtIn, fields, defaults: { sort: { id: "due", desc: false } } })
 *   views.state      // the working state, from the address: filter the rows with it
 *   views.update({ group: "status" })  // a filter, search, sort or display change: replaces the entry
 *   views.select("mine")               // a view switch: pushes one, so Back returns
 *
 * The active view is `view=` in the address, else the person's default (the store's getDefault),
 * else the first built-in one. dirty: the working state differs from the view's saved state once
 * normalised (values sorted, the default sort dropped). Unsaved changes of a view are kept in memory
 * for the page's life, so switching away and back finds them (planner's reading). Built-in views
 * are only saved as new. A save that fails shows an error toast and the view stays dirty. ViewTabs
 * (saved-views.tsx) and DisplayOptions (display-options.tsx) take what this returns.
 */

export interface ViewStateWords {
  saveFailed: (name: string) => string
  loadFailed: string
  copyOf: (name: string) => string
}

export const VIEW_STATE_WORDS: Record<"fr" | "en", ViewStateWords> = {
  fr: {
    saveFailed: (name) => `La vue « ${name} » n’a pas été enregistrée`,
    loadFailed: "Les vues enregistrées n’ont pas pu être chargées",
    copyOf: (name) => `${name} (copie)`,
  },
  en: {
    saveFailed: (name) => `The view “${name}” was not saved`,
    loadFailed: "The saved views could not be loaded",
    copyOf: (name) => `${name} copy`,
  },
}

export interface UseViewStateOptions {
  /** Where the person's and the shared views are kept: the product's, or createLocalViewStore. */
  store: ViewStore
  /** The product's own views, in code, scope "built-in". The first is the default until the person sets one. */
  builtIn: SavedView[]
  /** The filter fields and their params: [{ id: "status" }, { id: "owner", param: "who" }]. */
  fields?: ReadonlyArray<{ id: string; param?: string }>
  /** The address; the browser's by default (browserAddress). */
  address?: AddressAdapter
  /** Other param names than view, q, sort, group, cols and opts. */
  params?: Partial<ViewParamNames>
  /** The page's default sort, which never makes a view dirty. */
  defaults?: NormaliseOptions
  lang?: "fr" | "en"
  words?: Partial<ViewStateWords>
  /** Instead of the error toast when a save, rename or delete fails. */
  onError?: (error: unknown, view: SavedView) => void
}

export interface ViewStateApi {
  /** Built-in views first, then the store's, in its order. */
  views: SavedView[]
  /** The active view, as saved. */
  view: SavedView
  /** The working state: the view's, with any unsaved change. */
  state: ViewState
  dirty: boolean
  /** The display part (sort, group, columns, switches) differs from the view's: DisplayOptions' Reset and Set as default. */
  displayDirty: boolean
  /** The page's default sort, what a state with no sort shows. */
  defaultSort?: ViewSort
  /** Views that hold an unsaved change, the active one included. */
  dirtyIds: ReadonlySet<string>
  /** The store's views have loaded. */
  ready: boolean
  /** A save, a rename or a delete is in flight. */
  pending: boolean
  canSaveShared: boolean
  defaultId: string
  /** The address of a view, for its link: the page's own params kept. */
  href: (id: string) => string
  update: (patch: Partial<ViewState> | ((state: ViewState) => ViewState)) => void
  select: (id: string) => void
  /** Saves the working state into the active view (never a built-in one); "shared" saves it for everyone. */
  save: (scope?: Exclude<ViewScope, "built-in">) => Promise<boolean>
  saveAsNew: (name: string, scope?: Exclude<ViewScope, "built-in">) => Promise<SavedView | null>
  /** DisplayOptions' "Set as default": the display part of the working state into the view. */
  saveDisplay: () => Promise<boolean>
  /** DisplayOptions' "Reset": the display part back to the view's. */
  resetDisplay: () => void
  discard: () => void
  rename: (id: string, name: string) => Promise<boolean>
  duplicate: (id: string) => Promise<SavedView | null>
  remove: (id: string) => Promise<boolean>
  setDefault: (id: string) => Promise<boolean>
}

const languageOf = (): "fr" | "en" => (typeof document !== "undefined" && /^en/i.test(document.documentElement.lang) ? "en" : "fr")

/** Built-in views with the person's display for each (a store entry under a built-in id), then the store's own. */
function mergeViews(builtIn: SavedView[], stored: SavedView[]): SavedView[] {
  const builtInIds = new Set(builtIn.map((view) => view.id))
  return [
    ...builtIn.map((view) => {
      const own = stored.find((item) => item.id === view.id)
      return own ? { ...view, state: withDisplay(view.state, displayOf(own.state)) } : view
    }),
    ...stored.filter((view) => view.scope !== "built-in" && !builtInIds.has(view.id)),
  ]
}

export function useViewState({ store, builtIn, fields, address, params, defaults, lang, words: wordProps, onError }: UseViewStateOptions): ViewStateApi {
  if (!builtIn.length) throw new Error("useViewState needs at least one built-in view")
  const addr = React.useMemo(() => address ?? browserAddress(), [address])
  const names = React.useMemo(() => viewParamNames(fields, params), [fields, params])
  const words = { ...VIEW_STATE_WORDS[lang ?? languageOf()], ...wordProps }

  const [stored, setStored] = React.useState<SavedView[]>([])
  const [ready, setReady] = React.useState(false)
  const [storedDefault, setStoredDefault] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(0)
  // Bumped after each write and on Back or Forward, so the render reads the address again.
  const [, setTick] = React.useState(0)
  const rerender = React.useCallback(() => setTick((n) => n + 1), [])
  const drafts = React.useRef(new Map<string, ViewState>())

  React.useEffect(() => addr.subscribe(rerender), [addr, rerender])

  React.useEffect(() => {
    let live = true
    Promise.all([store.list(), store.getDefault?.() ?? Promise.resolve(null)])
      .then(([views, defaultId]) => {
        if (!live) return
        setStored(views)
        setStoredDefault(defaultId)
      })
      .catch(() => {
        if (live) toast.error(words.loadFailed)
      })
      .finally(() => {
        if (live) setReady(true)
      })
    return () => {
      live = false
    }
    // The store is read once per store; the words are read when it fails.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store])

  const views = React.useMemo(() => mergeViews(builtIn, stored), [builtIn, stored])
  const find = (id: string | null | undefined) => (id ? views.find((view) => view.id === id) : undefined)
  const defaultId = find(storedDefault)?.id ?? builtIn[0].id

  const read = readViewParams(addr.read(), names)
  // A view= the store has not loaded yet is kept until it has; then an unknown one falls back.
  const view = find(read.view) ?? find(defaultId) ?? builtIn[0]
  const saved = view.state
  /* eslint-disable react-hooks/refs -- the drafts are the hook's own store beside the address, read with it here: a render records the address's snapshot (Back and Forward change it with no handler to), and a handler writes a draft and reads it back in one call, which React state would answer with the old value */
  const state = read.state ?? drafts.current.get(view.id) ?? saved
  const dirty = !isSameView(state, saved, defaults)
  const displayDirty = !isSameView(withDisplay({ filters: [] }, displayOf(state)), withDisplay({ filters: [] }, displayOf(saved)), defaults)
  // A snapshot read from the address (a link, a reload, Back) is the view's draft too, once the view
  // it names is known: before the store loads, a saved view's snapshot is not the default view's.
  if (read.state && (!read.view || find(read.view))) {
    if (dirty) drafts.current.set(view.id, read.state)
    else drafts.current.delete(view.id)
  }
  const dirtyIds = new Set([...drafts.current.keys()].filter((id) => find(id) && !isSameView(drafts.current.get(id)!, find(id)!.state, defaults)))
  /* eslint-enable react-hooks/refs */

  const write = (viewId: string | null, snapshot: ViewState | null, mode: "replace" | "push") => {
    addr.write(writeViewParams(addr.read(), names, viewId, snapshot), mode)
    rerender()
  }
  // The view param as the address holds it: a page opened on its default view keeps a bare address.
  const viewParam = read.view && find(read.view) ? read.view : read.view && !ready ? read.view : null

  const fail = (error: unknown, target: SavedView) => {
    if (onError) onError(error, target)
    else toast.error(words.saveFailed(target.name))
  }
  const run = async <T,>(work: () => Promise<T>, target: SavedView): Promise<T | null> => {
    setPending((n) => n + 1)
    try {
      return await work()
    } catch (error) {
      fail(error, target)
      return null
    } finally {
      setPending((n) => n - 1)
    }
  }
  const stash = (item: SavedView) => setStored((list) => (list.some((v) => v.id === item.id) ? list.map((v) => (v.id === item.id ? item : v)) : [...list, item]))

  const settle = (viewId: string | null, target: SavedView, next: ViewState, mode: "replace" | "push") => {
    if (isSameView(next, target.state, defaults)) {
      drafts.current.delete(target.id)
      write(viewId, null, mode)
    } else {
      drafts.current.set(target.id, next)
      write(viewId, next, mode)
    }
  }

  // The working state as the address holds it now, so two updates in one handler build on each other.
  const latest = (): ViewState => readViewParams(addr.read(), names).state ?? drafts.current.get(view.id) ?? saved

  const update: ViewStateApi["update"] = (patch) => {
    const current = latest()
    const next = typeof patch === "function" ? patch(current) : { ...current, ...patch }
    settle(viewParam, view, next, "replace")
  }

  const select: ViewStateApi["select"] = (id) => {
    const target = find(id)
    if (!target) return
    if (dirty) drafts.current.set(view.id, state)
    const draft = drafts.current.get(target.id)
    write(target.id, draft && !isSameView(draft, target.state, defaults) ? draft : null, "push")
  }

  const save: ViewStateApi["save"] = async (scope) => {
    if (view.scope === "built-in") return false
    const result = await run(() => store.save({ ...view, scope: scope ?? view.scope, state: normaliseView(state) }), view)
    if (!result) return false
    stash(result)
    drafts.current.delete(view.id)
    write(viewParam, null, "replace")
    return true
  }

  const saveAsNew: ViewStateApi["saveAsNew"] = async (name, scope = "personal") => {
    const trimmed = name.trim()
    if (!trimmed) return null
    const created: SavedView = { id: viewIdFor(trimmed, views.map((v) => v.id)), name: trimmed, scope, state: normaliseView(state) }
    const result = await run(() => store.save(created), created)
    if (!result) return null
    stash(result)
    // The change went to the new view: the one it came from is left as it was saved.
    drafts.current.delete(view.id)
    write(result.id, null, "push")
    return result
  }

  const saveDisplay: ViewStateApi["saveDisplay"] = async () => {
    const original = builtIn.find((item) => item.id === view.id)
    const next: SavedView = { ...view, state: withDisplay(original ? original.state : view.state, displayOf(state)) }
    const result = await run(() => store.save(next), view)
    if (!result) return false
    stash(original ? { ...result, scope: "built-in" } : result)
    const target = { ...view, state: withDisplay(view.state, displayOf(state)) }
    settle(viewParam, target, state, "replace")
    return true
  }

  const resetDisplay: ViewStateApi["resetDisplay"] = () => update((current) => withDisplay(current, displayOf(saved)))

  const discard: ViewStateApi["discard"] = () => {
    drafts.current.delete(view.id)
    write(viewParam, null, "replace")
  }

  const rename: ViewStateApi["rename"] = async (id, name) => {
    const target = find(id)
    const trimmed = name.trim()
    if (!target || target.scope === "built-in" || !trimmed) return false
    const result = await run(() => store.save({ ...target, name: trimmed }), target)
    if (!result) return false
    stash(result)
    return true
  }

  const duplicate: ViewStateApi["duplicate"] = async (id) => {
    const source = find(id)
    if (!source) return null
    const name = words.copyOf(source.name)
    const copy: SavedView = { id: viewIdFor(name, views.map((v) => v.id)), name, scope: "personal", state: normaliseView(source.state) }
    const result = await run(() => store.save(copy), copy)
    if (!result) return null
    stash(result)
    if (dirty) drafts.current.set(view.id, state)
    write(result.id, null, "push")
    return result
  }

  const setDefault: ViewStateApi["setDefault"] = async (id) => {
    const target = find(id)
    if (!target) return false
    const done = await run(async () => {
      await store.setDefault?.(id)
      return true
    }, target)
    if (!done) return false
    setStoredDefault(id)
    return true
  }

  const remove: ViewStateApi["remove"] = async (id) => {
    const target = find(id)
    if (!target || target.scope === "built-in") return false
    const done = await run(async () => {
      await store.remove(id)
      return true
    }, target)
    if (!done) return false
    setStored((list) => list.filter((item) => item.id !== id))
    drafts.current.delete(id)
    if (id === defaultId) {
      setStoredDefault(null)
      await store.setDefault?.(builtIn[0].id)
    }
    // The deleted view's address means nothing now: replace it with the default view's.
    if (id === view.id) write(null, null, "replace")
    return true
  }

  const href = (id: string) => formatQuery(writeViewParams(addr.read(), names, id, null)) || "?"

  return {
    views,
    view,
    state,
    dirty,
    displayDirty,
    defaultSort: defaults?.sort,
    dirtyIds,
    ready,
    pending: pending > 0,
    canSaveShared: Boolean(store.canSaveShared),
    defaultId,
    href,
    update,
    select,
    save,
    saveAsNew,
    saveDisplay,
    resetDisplay,
    discard,
    rename,
    duplicate,
    remove,
    setDefault,
  }
}
