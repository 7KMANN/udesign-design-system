"use client"

import * as React from "react"
import { Autocomplete } from "@base-ui/react/autocomplete"
import { ChevronRight, Loader2, Search as SearchIcon, X } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  buildSections,
  COMMAND_WORDS,
  commandLanguage,
  countRows,
  createLocalRecentStore,
  createSourceRunner,
  pushRecent,
  rankItems,
  type CommandContext,
  type CommandGroup,
  type CommandItem,
  type CommandLanguage,
  type CommandRow,
  type CommandSection,
  type CommandSource,
  type CommandWords,
  type RecentStore,
  type SourceState,
} from "@/components/ui/command-core"
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { KbdGroup } from "@/components/ui/kbd"

// CommandMenu (wave 3, roadmap spec 14, D-94 proposed): Ctrl or Cmd+K from anywhere, a field
// included, opens a list of what the app can do, filtered as one types. Base UI Autocomplete (inline,
// the first row always highlighted, its "Command palette" pattern) inside the registry Dialog.
//
//   <CommandMenuProvider navigate={(href) => router.push(href)}>   // once, at the app root
//     <App />
//   </CommandMenuProvider>
//
//   useCommands([{ id: "goto-queue", label: "Job queue", group: "goto", href: "/jobs" }], [])
//   useCommandContext(job ? { label: job.code, items: [{ id: "open", label: "Open", group: "context", run: open }] } : null)
//
// - Groups, in order: Recent (empty query only), the actions for the context (a chip in the field;
//   Backspace in an empty field drops it), Go to, Create, then a product's groups. At most 50 rows.
// - Up and Down move and wrap; Enter runs the row and closes (an href navigates), or opens its
//   sub-list; Escape leaves a sub-list, then closes; the focus goes back to the opener, or after a
//   navigation to the new page's first heading. Tab stays in the dialog.
// - The field is the combobox (aria-activedescendant), each group a labelled role="group", each row
//   an option; a polite line says the count. The dialog is named "Command menu" ("Menu des
//   commandes").
// - Top third, min(720px, 100vw - 32px) wide, the list at most min(480px, 70svh); field 48 at 16/24;
//   rows 40 (44 on touch and under 768px) with a 16 icon, the label, a muted description and the keys;
//   the highlighted row in the popup hover tone, never the accent. Full screen under 768px.
// - One owner of Ctrl+K per app: the menu reserves it, never an in-page filter.
// No static twin: filtering, the keys and the focus need script (D-83 adds no module for it).

export type CommandMenuItem = CommandItem<React.ReactNode>
export type CommandMenuContext = CommandContext<React.ReactNode>
export type CommandMenuSource = CommandSource<React.ReactNode>

// ---------------------------------------------------------------------------------------------------
// The store: the items the mounted screens register, the context and the open state. Screens talk to
// it through a context that never changes, so registering never renders them again.

interface CommandStore {
  register: (key: string, items: CommandMenuItem[]) => void
  unregister: (key: string) => void
  setContext: (key: string, context: CommandMenuContext | null) => void
  items: () => CommandMenuItem[]
  context: () => CommandMenuContext | null
  isOpen: () => boolean
  /** opener: where the focus goes back; by default what has the focus as it opens. */
  setOpen: (open: boolean, opener?: HTMLElement | null) => void
  /** What had the focus when it opened: the focus goes back there. */
  opener: () => HTMLElement | null
  version: () => number
  subscribe: (listener: () => void) => () => void
}

function createCommandStore(): CommandStore {
  const registered = new Map<string, CommandMenuItem[]>()
  const contexts: { key: string; context: CommandMenuContext }[] = []
  const listeners = new Set<() => void>()
  let version = 0
  let open = false
  let opener: HTMLElement | null = null
  let cache: CommandMenuItem[] | null = null
  const emit = () => {
    version += 1
    listeners.forEach((listener) => listener())
  }
  return {
    register(key, items) {
      registered.set(key, items)
      cache = null
      emit()
    },
    unregister(key) {
      if (!registered.delete(key)) return
      cache = null
      emit()
    },
    setContext(key, context) {
      const at = contexts.findIndex((entry) => entry.key === key)
      if (at >= 0) contexts.splice(at, 1)
      if (context) contexts.push({ key, context })
      emit()
    },
    items() {
      cache ??= [...registered.values()].flat()
      return cache
    },
    // The newest context wins: a dialog's records over the page's.
    context: () => contexts[contexts.length - 1]?.context ?? null,
    isOpen: () => open,
    opener: () => opener,
    setOpen(next, from) {
      if (open === next) return
      // A button pressed in Safari takes no focus, so a page that opens the menu from one passes it.
      if (next && typeof document !== "undefined")
        opener = from ?? (document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null)
      open = next
      emit()
    },
    version: () => version,
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

const CommandStoreContext = React.createContext<CommandStore | null>(null)

/** Registers items while the calling screen is mounted. Without a provider it does nothing. */
export function useCommands(items: CommandMenuItem[], deps: React.DependencyList = [items]) {
  const store = React.useContext(CommandStoreContext)
  const key = React.useId()
  React.useEffect(() => {
    if (!store) return
    store.register(key, items)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, key, ...deps])
  React.useEffect(() => (store ? () => store.unregister(key) : undefined), [store, key])
}

/** The records the context group acts on, while the calling screen is mounted ("J-2418", "3 jobs"). */
export function useCommandContext(context: CommandMenuContext | null, deps: React.DependencyList = [context]) {
  const store = React.useContext(CommandStoreContext)
  const key = React.useId()
  React.useEffect(() => {
    store?.setContext(key, context)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, key, ...deps])
  React.useEffect(() => (store ? () => store.setContext(key, null) : undefined), [store, key])
}

/** What opens the menu: the button itself, or its click event (`onClick={menu.open}`). */
export type CommandMenuOpener = HTMLElement | { currentTarget: EventTarget | null } | null | undefined

export interface CommandMenuControls {
  isOpen: boolean
  /** Pass the button that opens it, or its click event: the focus goes back to it on close. */
  open: (opener?: CommandMenuOpener) => void
  close: () => void
  toggle: (opener?: CommandMenuOpener) => void
}

/** The element an opener names; an event gives its currentTarget. Safari gives a pressed button no
 *  focus, so the focus at the moment of opening cannot be trusted to be the button. */
function openerElement(opener: CommandMenuOpener): HTMLElement | null {
  if (!opener) return null
  if (opener instanceof HTMLElement) return opener
  const target = "currentTarget" in opener ? opener.currentTarget : null
  return target instanceof HTMLElement ? target : null
}

/** Opens the menu from a button, such as a toolbar's. */
export function useCommandMenu(): CommandMenuControls {
  const store = React.useContext(CommandStoreContext)
  const subscribe = React.useCallback((listener: () => void) => store?.subscribe(listener) ?? (() => undefined), [store])
  const isOpen = React.useSyncExternalStore(subscribe, () => store?.isOpen() ?? false, () => false)
  return React.useMemo(
    () => ({
      isOpen,
      open: (opener) => store?.setOpen(true, openerElement(opener)),
      close: () => store?.setOpen(false),
      toggle: (opener) => store?.setOpen(!store.isOpen(), openerElement(opener)),
    }),
    [store, isOpen],
  )
}

/** Ctrl or Cmd+K, nothing else held. */
export function isCommandShortcut(event: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "shiftKey" | "altKey">): boolean {
  return (event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "k"
}

export interface CommandMenuProviderProps {
  children?: React.ReactNode
  /** Where Recent lives; localStorage["ud-command-recent"] by default. */
  recentStore?: RecentStore
  /** Searches over the product's records, run as the query changes. Pass a stable array. */
  sources?: CommandMenuSource[]
  /** The product's own groups, after Create, by order. */
  groups?: CommandGroup[]
  /** How an href is followed: the router's push. A full page load by default. */
  navigate?: (href: string) => void
  /** Ctrl or Cmd+K opens and closes it (the default). */
  shortcut?: boolean
  /** The words' language; by default <html lang>. */
  lang?: CommandLanguage
  words?: Partial<CommandWords>
  /** Where the dialog renders, in place of <body> (a frame). */
  container?: HTMLElement | null
  /** Opens at mount, for a workbench page. */
  defaultOpen?: boolean
}

const NO_SOURCES: CommandMenuSource[] = []
const NO_GROUPS: CommandGroup[] = []

/** Once at the app root: the open state, Ctrl or Cmd+K, the registered items, the context, Recent. */
function CommandMenuProvider({
  children,
  container,
  defaultOpen = false,
  groups = NO_GROUPS,
  lang,
  navigate,
  recentStore,
  shortcut = true,
  sources = NO_SOURCES,
  words,
}: CommandMenuProviderProps) {
  const [store] = React.useState(createCommandStore)
  const [recent] = React.useState(() => recentStore ?? createLocalRecentStore())
  React.useEffect(() => {
    if (defaultOpen) store.setOpen(true)
  }, [defaultOpen, store])
  React.useEffect(() => {
    if (!shortcut) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.isComposing || !isCommandShortcut(event)) return
      // Before the browser's own Ctrl+K (its search field) and from any field.
      event.preventDefault()
      store.setOpen(!store.isOpen())
    }
    window.addEventListener("keydown", onKeyDown, true)
    return () => window.removeEventListener("keydown", onKeyDown, true)
  }, [shortcut, store])
  return (
    <CommandStoreContext.Provider value={store}>
      {children}
      <CommandMenuDialog store={store} recentStore={recentStore ?? recent} sources={sources} groups={groups} navigate={navigate} lang={lang} words={words} container={container} />
    </CommandStoreContext.Provider>
  )
}

// ---------------------------------------------------------------------------------------------------
// The dialog

interface SubList {
  parent: CommandMenuItem
  items: CommandMenuItem[]
  status: "loading" | "done" | "failed"
}

const RETRY_ID = "__command-retry"

const rowClasses =
  "relative flex min-h-10 w-full cursor-pointer select-none items-center gap-3 rounded-[var(--radius)] px-3 py-1.5 text-left text-[length:var(--text-body,1rem)] leading-[var(--text-body-leading,1.5rem)] text-[var(--popover-foreground)] [outline:2px_solid_transparent] transition-colors duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] scroll-my-1 max-md:min-h-11 [@media(pointer:coarse)]:min-h-11 data-[highlighted]:bg-[var(--interactive-hover)] [&:active:not([data-disabled])]:bg-[var(--interactive-pressed)] data-[disabled]:cursor-not-allowed data-[disabled]:text-[var(--interactive-disabled-foreground)] forced-colors:data-[highlighted]:outline forced-colors:data-[highlighted]:outline-[length:var(--focus-ring-width,2px)] forced-colors:data-[highlighted]:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] forced-colors:data-[highlighted]:outline-[color:Highlight]"

const chipClasses =
  "inline-flex h-7 max-w-[40%] shrink-0 items-center gap-1 rounded-[var(--radius-sm,4px)] bg-[var(--secondary)] pl-2 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] font-medium text-[var(--secondary-foreground)]"

// The chip's remove: 28 in the chip, a 44 hit area on touch and under 768px (ban 20, D-33), where a
// tap is its only use (it is out of the Tab order; Backspace in the empty field removes the chip).
const chipRemoveClasses =
  "relative before:absolute before:-inset-2 before:content-none max-md:before:content-[''] pointer-coarse:before:content-[''] inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm,4px)] text-[var(--muted-foreground)] transition-colors duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:bg-[var(--secondary-hover,var(--interactive-hover))] hover:text-[var(--foreground)] active:bg-[var(--secondary-pressed,var(--interactive-pressed))] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)] [&_svg]:size-3.5 forced-colors:text-[CanvasText]"

interface CommandMenuDialogProps {
  store: CommandStore
  recentStore: RecentStore
  sources: CommandMenuSource[]
  groups: CommandGroup[]
  navigate?: (href: string) => void
  lang?: CommandLanguage
  words?: Partial<CommandWords>
  container?: HTMLElement | null
}

function CommandMenuDialog({ store, recentStore, sources, groups, navigate, lang, words: wordProps, container }: CommandMenuDialogProps) {
  const version = React.useSyncExternalStore(store.subscribe, store.version, store.version)
  const open = store.isOpen()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const items = React.useMemo(() => store.items(), [store, version])
  const context = store.context()
  const [language, setLanguage] = React.useState<CommandLanguage>(lang ?? "fr")
  const words = React.useMemo(() => ({ ...COMMAND_WORDS[lang ?? language], ...wordProps }), [lang, language, wordProps])

  const [query, setQuery] = React.useState("")
  const [dropped, setDropped] = React.useState(false)
  const [sub, setSub] = React.useState<SubList | null>(null)
  const [recent, setRecent] = React.useState<string[]>([])
  const [found, setFound] = React.useState<SourceState<React.ReactNode>>({ status: "idle", query: "", items: [] })
  const [announce, setAnnounce] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)
  const pending = React.useRef<{ run?: () => void; navigated: boolean } | null>(null)
  const helpId = React.useId()

  // Each opening starts clean: an empty field, the context back, Recent read again.
  React.useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- an opening reads Recent from storage and the language from the focus, which are only there once it has opened
    setQuery("")
    setDropped(false)
    setSub(null)
    setAnnounce("")
    setRecent(recentStore.read())
    if (!lang) setLanguage(commandLanguage(document.activeElement))
  }, [open, recentStore, lang])

  const runner = React.useMemo(() => createSourceRunner<React.ReactNode>({ sources, onChange: setFound }), [sources])
  React.useEffect(() => {
    if (open && !sub) runner.run(query)
    else runner.stop()
  }, [open, sub, query, runner])
  React.useEffect(() => () => runner.stop(), [runner])

  const shownContext = dropped ? null : context
  const sections: CommandSection<React.ReactNode>[] = React.useMemo(() => {
    if (sub) {
      const rows = sub.status === "done" ? rankItems(sub.items, query).map((item) => ({ key: `sub:${item.id}`, item })) : []
      return rows.length ? [{ id: "sub", label: sub.parent.label, items: rows }] : []
    }
    const built = buildSections({ items, query, context: shownContext, recent, found: found.status === "done" && found.query === query ? found.items : [], words, groups })
    if (found.status === "failed") {
      const group = sources[0]?.group ?? "search"
      built.push({ id: RETRY_ID, label: groups.find((entry) => entry.id === group)?.label ?? group, items: [{ key: RETRY_ID, item: { id: RETRY_ID, label: words.failed, group } }] })
    }
    return built
  }, [sub, query, items, shownContext, recent, found, words, groups, sources])
  const rows = countRows(sections)
  const searching = !sub && found.status === "searching" && Boolean(query.trim())
  const loadingSub = sub?.status === "loading"

  // The count, said politely after the person types, never on opening.
  const typed = React.useRef(false)
  React.useEffect(() => {
    if (!open) {
      typed.current = false
      return
    }
    if (!typed.current) return
    const timer = window.setTimeout(() => setAnnounce(words.count(rows)), 300)
    return () => window.clearTimeout(timer)
  }, [open, rows, query, words])

  const close = React.useCallback(() => store.setOpen(false), [store])

  const openSub = (item: CommandMenuItem) => {
    const load = item.children
    if (!load) return
    setQuery("")
    setSub({ parent: item, items: [], status: "loading" })
    Promise.resolve()
      .then(load)
      .then(
        (children) => setSub((current) => (current?.parent === item ? { parent: item, items: children, status: "done" } : current)),
        () => setSub((current) => (current?.parent === item ? { parent: item, items: [], status: "failed" } : current)),
      )
  }

  const choose = (item: CommandMenuItem) => {
    if (item.disabled) return
    if (item.id === RETRY_ID) {
      runner.retry()
      return
    }
    if (item.children) {
      openSub(item)
      return
    }
    // Recent keeps what the person reached from the top: the sub-list's parent, not its choice.
    const id = sub ? sub.parent.id : item.id
    const next = pushRecent(recent, id)
    recentStore.write(next)
    setRecent(next)
    const run = item.run
    pending.current = {
      navigated: Boolean(item.href),
      run: run ? () => void Promise.resolve(run({ close })).catch(() => undefined) : undefined,
    }
    close()
    if (item.href) (navigate ?? ((href: string) => window.location.assign(href)))(item.href)
  }

  const leaveSub = () => {
    setSub(null)
    setQuery("")
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Backspace" || query !== "" || event.repeat) return
    if (sub) {
      event.preventDefault()
      leaveSub()
    } else if (shownContext) {
      event.preventDefault()
      setDropped(true)
    }
  }

  const chip = sub ? { label: sub.parent.label, remove: words.back(sub.parent.label), onRemove: leaveSub } : shownContext ? { label: shownContext.label, remove: words.removeContext(shownContext.label), onRemove: () => setDropped(true) } : null

  return (
    <Dialog
      open={open}
      onOpenChange={(next, details) => {
        // Escape steps out of a sub-list first, then closes.
        if (!next && details.reason === "escape-key" && sub) {
          details.cancel()
          leaveSub()
          return
        }
        store.setOpen(next)
      }}
    >
      <DialogContent
        data-command-menu=""
        container={container}
        hideClose
        aria-describedby={undefined}
        initialFocus={inputRef}
        // Called once the menu has left the page (Base UI's finalFocus, v4's onCloseAutoFocus). Base UI
        // also calls it when the popup re-renders while open, which must do nothing.
        finalFocus={() => {
          if (store.isOpen()) return false
          const action = pending.current
          pending.current = null
          // Opened by a key or from code, it has no DialogTrigger to return to: the focus goes back to
          // what held it when it opened.
          if (!action?.navigated) {
            const back = store.opener()
            if (back?.isConnected) back.focus({ preventScroll: true })
          } else {
            // After a navigation the focus goes to the new page's first heading.
            window.requestAnimationFrame(() => {
              const heading = document.querySelector<HTMLElement>("main h1, h1, main h2")
              if (!heading) return
              if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1")
              heading.focus({ preventScroll: false })
            })
          }
          // The action runs once the menu is gone and the focus is back, so its toast lands in the page.
          if (action?.run) window.setTimeout(action.run, 0)
          return false
        }}
        className={cn(
          "mt-[max(1rem,12svh)] mb-auto flex w-[min(720px,calc(100vw-32px))] max-w-none flex-col gap-0 overflow-hidden p-0",
          "max-md:m-0 max-md:h-[100svh] max-md:max-h-none max-md:w-full max-md:rounded-none max-md:border-0",
        )}
      >
        <DialogTitle className="sr-only">{words.title}</DialogTitle>
        <div data-slot="command-menu" className="flex min-h-0 flex-1 flex-col">
        <Autocomplete.Root
          open
          inline
          items={sections}
          filteredItems={sections}
          autoHighlight="always"
          keepHighlight
          loopFocus
          value={query}
          itemToStringValue={(row: CommandRow<React.ReactNode>) => row.item.label}
          onValueChange={(value, details) => {
            if (details.reason !== "input-change" && details.reason !== "input-clear") return
            typed.current = true
            setQuery(value)
          }}
        >
          <Autocomplete.InputGroup data-slot="command-menu-field" className="flex h-12 shrink-0 items-center gap-2 border-b border-[var(--overlay-border,var(--border))] px-3 max-md:h-14">
            <SearchIcon aria-hidden="true" className="size-4 shrink-0 text-[var(--muted-foreground)]" />
            {chip ? (
              <span data-slot="command-menu-chip" className={chipClasses}>
                <span className="min-w-0 truncate">{chip.label}</span>
                <button type="button" tabIndex={-1} aria-label={chip.remove} className={chipRemoveClasses} onClick={() => { chip.onRemove(); inputRef.current?.focus() }}>
                  <X aria-hidden="true" />
                </button>
              </span>
            ) : null}
            <Autocomplete.Input
              ref={inputRef}
              data-slot="command-menu-input"
              aria-label={words.field}
              aria-describedby={helpId}
              placeholder={words.placeholder}
              onKeyDown={onKeyDown}
              className="h-full min-w-0 flex-1 border-0 bg-transparent text-[1rem] leading-[1.5rem] text-[var(--popover-foreground)] [outline:2px_solid_transparent] placeholder:text-[var(--muted-foreground)]"
            />
            {searching || loadingSub ? <Loader2 aria-hidden="true" className="size-4 shrink-0 animate-spin text-[var(--muted-foreground)] motion-reduce:animate-none" /> : null}
            <DialogClose
              tabIndex={-1}
              data-slot="command-menu-close"
              className="inline-flex size-[var(--touch-target-min)] shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius)] text-[var(--muted-foreground)] transition-colors duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:bg-[var(--interactive-hover)] hover:text-[var(--foreground)] active:bg-[var(--interactive-pressed)] md:sr-only"
            >
              <X aria-hidden="true" className="size-4" />
              <span className="sr-only">{words.close}</span>
            </DialogClose>
          </Autocomplete.InputGroup>
          <span id={helpId} className="sr-only">
            {words.help}
          </span>
          {/* The listbox itself scrolls, so the region a keyboard cannot Tab into is the combobox's own popup,
              which its field's arrows move through (aria-activedescendant). */}
          <div data-slot="command-menu-body" className="flex min-h-0 flex-col p-1.5 max-md:flex-1">
            <Autocomplete.Empty className="px-3 py-6 text-center text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)] empty:hidden">
              {searching || loadingSub ? null : sub?.status === "failed" ? words.failed : words.empty}
            </Autocomplete.Empty>
            <Autocomplete.List data-slot="command-menu-list" className="grid max-h-[min(480px,70svh)] min-h-0 content-start gap-1 overflow-y-auto overscroll-contain [outline:2px_solid_transparent] empty:hidden max-md:max-h-none max-md:flex-1">
              {(section: CommandSection<React.ReactNode>) => (
                <Autocomplete.Group key={section.id} items={section.items} data-slot="command-menu-group" data-group={section.id} className="grid">
                  <Autocomplete.GroupLabel data-slot="command-menu-group-label" className="px-3 pb-1 pt-2 text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] font-medium text-[var(--muted-foreground)] select-none">
                    {section.label}
                  </Autocomplete.GroupLabel>
                  <Autocomplete.Collection>
                    {(row: CommandRow<React.ReactNode>) => (
                      <Autocomplete.Item
                        key={row.key}
                        value={row}
                        disabled={Boolean(row.item.disabled)}
                        data-slot="command-menu-item"
                        data-command-id={row.item.id}
                        aria-keyshortcuts={row.item.shortcut ? ariaShortcut(row.item.shortcut) : undefined}
                        onClick={() => choose(row.item)}
                        className={rowClasses}
                      >
                        <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center text-[var(--muted-foreground)] [&_svg]:size-4">
                          {row.item.icon}
                        </span>
                        <span className="flex min-w-0 flex-1 items-baseline gap-2">
                          <span lang={row.item.lang} className="min-w-0 truncate">
                            {row.item.label}
                          </span>
                          {row.item.disabled || row.item.description ? (
                            // The item's own description is in its language (Δ-273); a disabled item's reason is the menu's.
                            <span lang={row.item.disabled ? undefined : row.item.lang} className="min-w-0 shrink truncate text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]">
                              {row.item.disabled || row.item.description}
                            </span>
                          ) : null}
                        </span>
                        {row.item.shortcut ? <KbdGroup keys={row.item.shortcut.join("+")} className="shrink-0" /> : null}
                        {row.item.children ? <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-[var(--muted-foreground)]" /> : null}
                      </Autocomplete.Item>
                    )}
                  </Autocomplete.Collection>
                </Autocomplete.Group>
              )}
            </Autocomplete.List>
            {searching || loadingSub ? (
              <div data-slot="command-menu-searching" className="flex min-h-10 items-center gap-3 px-3 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]">
                {words.searching}
              </div>
            ) : null}
          </div>
          <span role="status" aria-live="polite" className="sr-only">
            {announce}
          </span>
        </Autocomplete.Root>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** aria-keyshortcuts for keys such as ["mod", "z"]: "Control+Z". */
function ariaShortcut(keys: string[]): string {
  const names: Record<string, string> = { mod: "Control", ctrl: "Control", alt: "Alt", shift: "Shift", enter: "Enter", escape: "Escape", space: "Space" }
  return keys.map((key) => names[key.toLowerCase()] ?? (key.length === 1 ? key.toUpperCase() : key)).join("+")
}

export { CommandMenuProvider }
