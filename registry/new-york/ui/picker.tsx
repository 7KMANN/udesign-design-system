"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { Check, ChevronDown, CircleAlert, Minus, Plus, Search } from "lucide-react"

import { cn } from "@/lib/utils"
import { comboboxItemClasses, comboboxSurfaceClasses, tapSelects } from "@/components/ui/combobox"
import { Spinner } from "@/components/ui/spinner"
import { type OverlayContainer, isolateEvent, overlayPhoneSheet, useEscapeGuard, useHostContainer, useMergedRefs, usePortalAnchor, useRegionAttributes } from "@/components/ui/use-overlay"

// Picker (wave 2, roadmap spec 5, D-79 proposed), on Base UI Combobox (D-76 proposed): the value
// picker of a row, a cell, a peek or a toolbar. A trigger shows the value; the popup holds a search
// on top and the options under it. Rules:
// - It applies at once and never confirms (Q3, "Apply now, 8s Annuler toast (Recommended)"). The
//   change shows before the page has saved it; if onValueChange returns a promise that rejects, the
//   value goes back where the person can see it, and the page's error toast says why (slice 3).
// - One choice closes on the pick. Several stay open, each pick applies at once, Esc closes and
//   keeps what was picked.
// - The chosen options come first when it opens, and never move while it is open.
// - A "Créer « … »" row shows when nothing matches, only with onCreate.
// - Modal (D-85): its backdrop takes the closing press, so the press never lands on the row or the
//   cell under it (Q2). Below 768px it opens as a sheet on the bottom edge (D-80).
// - Words follow <html lang> (French unless it starts with "en"), and every word is a prop.
//
//   <Picker label="Statut" items={STATUS_OPTIONS} value={status} onValueChange={save} />
//   <Picker label="Statut" multiple trigger="chip" items={STATUS_OPTIONS} value={filter} onValueChange={setFilter} />
//
// Keys (plan 3.5): the focus starts in the search (with a mouse or the keys; on touch the popup takes
// it, so the keyboard does not cover the list until the person taps the search); Up and Down move
// the active option and wrap; Home and End; Enter picks; Space types a space; Esc closes and returns
// the focus to the trigger.

export interface PickerOption {
  value: string
  label: string
  /** A 16px icon, avatar or dot before the label. */
  icon?: React.ReactNode
  /** Other words that find it: a code, a former name. */
  keywords?: readonly string[]
  disabled?: boolean
  /**
   * A second line under the label, quiet: what tells two options apart (a carrier's service, a
   * client's town). It describes the option (aria-describedby), and the row grows to 48, as a Menu
   * item's does (D-78). A string description also finds it. Δ-271 (proposed).
   */
  description?: React.ReactNode
  /**
   * Quiet text at the row's end in tabular figures: a date, a total, a delay. Read in the option's
   * name, after its label. Δ-271 (proposed).
   */
  detail?: React.ReactNode
}

export interface PickerGroup {
  label: string
  options: readonly PickerOption[]
}

export type PickerItems = readonly PickerOption[] | readonly PickerGroup[]

export interface PickerWords {
  /** The search's placeholder and name: "Rechercher". */
  search: string
  /** What the trigger shows with nothing chosen: "Choisir". */
  placeholder: string
  /** The count of several choices in the trigger: "3 sélectionnées". */
  count: (count: number) => string
  /** The line under a search that finds nothing: "Aucun résultat pour « … »". */
  empty: (query: string) => string
  /** The create row: "Créer « … »". */
  create: (query: string) => string
  /** Said, and shown on the trigger, when a change did not save and went back. */
  reverted: string
  /** Said while the options load. */
  loading: string
  /** Read after a mixed option: some of the ticked rows have it. */
  mixed: string
  /** Between a chip's label and its value: " :" in French (a no-break space first), ":" in English. */
  separator: string
}

export const PICKER_WORDS: Record<"fr" | "en", PickerWords> = {
  fr: {
    search: "Rechercher",
    placeholder: "Choisir",
    count: (count) => `${count} sélectionnées`,
    empty: (query) => `Aucun résultat pour « ${query} »`,
    create: (query) => `Créer « ${query} »`,
    reverted: "Non enregistré : la valeur est revenue.",
    loading: "Chargement",
    mixed: "en partie",
    separator: "\u00a0:",
  },
  en: {
    search: "Search",
    placeholder: "Choose",
    count: (count) => `${count} selected`,
    empty: (query) => `No results for “${query}”`,
    create: (query) => `Create “${query}”`,
    reverted: "Not saved: the value went back.",
    loading: "Loading",
    mixed: "some",
    separator: ":",
  },
}

/** The words for the page's language, as the gallery reads it: English when <html lang> starts with "en". */
export function pickerWords(words?: Partial<PickerWords>): PickerWords {
  const language = typeof document !== "undefined" && /^en/i.test(document.documentElement.lang) ? "en" : "fr"
  return { ...PICKER_WORDS[language], ...words }
}

const CREATE = "\u0000create"

const isGrouped = (items: PickerItems): items is readonly PickerGroup[] => items.length > 0 && "options" in items[0]

/** Lower case with the accents taken off, so "theo" finds "Théo". */
const fold = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

// No second line and no detail: nothing at all, what a condition gives where there is none (false,
// true, null, ""), a blank string and an empty list, as a ChoiceGroup row's detail.
const hasText = (node: React.ReactNode) =>
  node !== undefined && node !== null && typeof node !== "boolean" && !(typeof node === "string" && node.trim() === "") && !(Array.isArray(node) && node.length === 0)

/** Does an option match the search? Its label, one of its keywords or a string description holds the query. */
export function pickerMatches(option: PickerOption, query: string): boolean {
  const q = fold(query.trim())
  if (!q) return true
  return (
    fold(option.label).includes(q) ||
    (option.keywords ?? []).some((word) => fold(word).includes(q)) ||
    (typeof option.description === "string" && fold(option.description).includes(q))
  )
}

/** The options with the chosen ones first, in their own order, then the rest; group by group when grouped. */
export function pickerOrder(items: PickerItems, chosen: readonly string[]): PickerGroup[] {
  const set = new Set(chosen)
  const sort = (options: readonly PickerOption[]) => [...options.filter((o) => set.has(o.value)), ...options.filter((o) => !set.has(o.value))]
  return isGrouped(items) ? items.map((group) => ({ label: group.label, options: sort(group.options) })) : [{ label: "", options: sort(items) }]
}

interface PickerCommon {
  /** All the options, flat or in titled groups. */
  items: PickerItems
  /** The property it sets: "Statut", "Responsable". Names the trigger and the popup; a chip shows it. */
  label: string
  /**
   * chip: in a row, a cell or a toolbar, 32 high on a mouse with a 44 hit area on touch.
   * ghost: a property in a peek, full width, no edge until hover.
   * field: looks like an Input, in a form.
   */
  trigger?: "chip" | "ghost" | "field"
  /** A chip shows its label before the value ("Statut : Prêt"). True for a chip in a toolbar; false in a cell. */
  showLabel?: boolean
  /** What the trigger shows for the chosen options, in place of their label or the count. */
  renderValue?: (chosen: PickerOption[]) => React.ReactNode
  /** Turns on the create row. Called with the search when the person picks it. */
  onCreate?: (query: string) => void | Promise<unknown>
  /** The options are still loading: the current ones stay, a spinner shows after --motion-delay-indicator. */
  loading?: boolean
  /** The search, for a page that fetches its options as the person types; it empties when the popup closes. */
  search?: string
  onSearchChange?: (search: string) => void
  /** Options some, not all, of the ticked rows have: they show the indeterminate mark. */
  mixed?: readonly string[]
  /** Called when onValueChange's promise rejects, after the value went back. */
  onError?: (error: unknown) => void
  disabled?: boolean
  /** Every word, in place of the page language's (PICKER_WORDS). */
  words?: Partial<PickerWords>
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Where the popup portals, in place of the host it opens in or <body> (use-overlay rule 1). */
  container?: OverlayContainer
  align?: "start" | "center" | "end"
  side?: "top" | "bottom"
  /** The trigger's classes. */
  className?: string
  /** The popup's classes. */
  contentClassName?: string
  id?: string
  "aria-describedby"?: string
  "data-testid"?: string
  /** Stops a press on the trigger from reaching the row or the cell around it (Q2). On by default. */
  isolate?: boolean
  /**
   * Where the focus goes when the popup closes; its trigger by default. A part whose trigger takes no
   * Tab stop names its own (Board's owner: the card's title). Returning null falls back to the trigger.
   */
  finalFocus?: () => HTMLElement | null | undefined
}

export interface PickerSingleProps extends PickerCommon {
  multiple?: false
  value?: string | null
  defaultValue?: string | null
  /** The new value. Return a promise to have a refusal revert it. */
  onValueChange?: (value: string | null) => void | Promise<unknown>
}

export interface PickerMultipleProps extends PickerCommon {
  multiple: true
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (value: string[]) => void | Promise<unknown>
}

export type PickerProps = PickerSingleProps | PickerMultipleProps

const toList = (value: string | null | undefined | readonly string[]): string[] => (value == null ? [] : typeof value === "string" ? [value] : [...value])

// The three triggers. Every one keeps --control-height and the touch floor, a visible focus ring,
// the hover and pressed steps, and the pressed step while open.
// Exported for the DatePicker (W4-17), which wears the same three trigger looks.
export const pickerTriggerBase =
  "relative inline-flex min-w-0 cursor-pointer select-none items-center gap-1.5 whitespace-nowrap rounded-[var(--radius)] text-[length:var(--text-body,1rem)] leading-[var(--text-body-leading,1.5rem)] text-[var(--foreground)] transition-[background-color,color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:bg-[var(--interactive-hover)] active:bg-[var(--interactive-pressed)] data-[popup-open]:bg-[var(--interactive-pressed)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:bg-transparent disabled:text-[var(--interactive-disabled-foreground)] [&_svg]:size-4 [&_svg]:shrink-0"

// The ghost look reaches 8px out on both sides (-mx-2 and 1rem wider than its column), so its words
// line up on the column's start and its hover and pressed fill end 8px past both edges, the same on
// the right as on the left (wave 4 open issue 4, W5-28, Δ-245: w-full ended it 8px short on the right).
// A caller in a row of controls sets w-auto mx-0, which tailwind-merge keeps.
export const pickerTriggerLooks = {
  chip: "h-[var(--control-height)] min-h-[var(--touch-target-min)] max-w-full border border-[var(--input)] px-2.5 font-medium",
  ghost: "h-auto min-h-[var(--control-height)] w-[calc(100%+1rem)] max-w-none justify-start px-2 -mx-2 py-1 text-left",
  field:
    "h-[var(--control-height)] min-h-[var(--touch-target-min)] w-full justify-between border border-[var(--input)] bg-[var(--background)] pl-[var(--field-padding-x,0.75rem)] pr-2 text-left [--interactive-hover:var(--canvas-hover)] [--interactive-pressed:var(--canvas-pressed)] md:text-[length:var(--text-sm,0.875rem)] md:leading-[var(--text-sm-leading,1.25rem)]",
} as const

function Picker(props: PickerProps) {
  const {
    align = "start",
    className,
    container,
    contentClassName,
    disabled,
    finalFocus,
    isolate = true,
    items,
    label,
    loading = false,
    mixed,
    onCreate,
    onError,
    onOpenChange,
    open: openProp,
    onSearchChange,
    renderValue,
    search,
    side = "bottom",
    trigger = "field",
    words: wordProps,
  } = props
  const multiple = props.multiple === true
  const showLabel = props.showLabel ?? (trigger === "chip" && multiple)
  const words = pickerWords(wordProps)

  // The value: the page's (controlled) or the picker's own, and over it the change not yet saved.
  const [inner, setInner] = React.useState<string[]>(() => toList(props.defaultValue))
  const controlled = props.value !== undefined
  const committed = controlled ? toList(props.value) : inner
  const [pending, setPending] = React.useState<{ value: string[] } | null>(null)
  const shown = pending ? pending.value : committed
  const [reverted, setReverted] = React.useState(false)

  const [openInner, setOpenInner] = React.useState(false)
  const open = openProp ?? openInner
  const [queryInner, setQueryInner] = React.useState("")
  const query = search ?? queryInner
  const setQuery = (next: string) => {
    setQueryInner(next)
    onSearchChange?.(next)
  }
  // The order is taken when it opens: chosen first, then never moved while open.
  const [frozen, setFrozen] = React.useState<string[]>(shown)

  const flat = React.useMemo(() => (isGrouped(items) ? items.flatMap((g) => g.options) : [...items]), [items])
  const byValue = React.useMemo(() => new Map(flat.map((o) => [o.value, o])), [flat])
  const groups = React.useMemo(() => pickerOrder(items, frozen), [items, frozen])
  const visible = React.useMemo(
    () => groups.map((g) => ({ label: g.label, options: g.options.filter((o) => pickerMatches(o, query)) })).filter((g) => g.options.length > 0),
    [groups, query],
  )
  const nothing = visible.length === 0
  const canCreate = !!onCreate && nothing && query.trim().length > 0
  const grouped = isGrouped(items)
  // What Base UI walks: the values, grouped as shown, with the create row when it shows.
  const baseItems = React.useMemo(() => {
    if (canCreate) return [CREATE]
    return grouped ? visible.map((g) => ({ value: g.label, items: g.options.map((o) => o.value) })) : visible.flatMap((g) => g.options.map((o) => o.value))
  }, [canCreate, grouped, visible])

  React.useEffect(() => {
    if (!reverted) return
    const timer = window.setTimeout(() => setReverted(false), 4000)
    return () => window.clearTimeout(timer)
  }, [reverted])

  const apply = (next: string[]) => {
    // Picking what is already chosen changes nothing: no call, no toast. Base UI still closes a
    // one-choice popup on the pick.
    if (next.length === shown.length && next.every((v) => shown.includes(v))) return
    const before = shown
    setReverted(false)
    setPending({ value: next })
    if (!controlled) setInner(next)
    const result = multiple ? (props as PickerMultipleProps).onValueChange?.(next) : (props as PickerSingleProps).onValueChange?.(next[0] ?? null)
    if (result && typeof (result as Promise<unknown>).then === "function") {
      ;(result as Promise<unknown>).then(
        () => setPending((current) => (current?.value === next ? null : current)),
        (error: unknown) => {
          setPending((current) => (current?.value === next ? null : current))
          if (!controlled) setInner(before)
          setReverted(true)
          onError?.(error)
        },
      )
    } else {
      setPending(null)
    }
  }

  const handleValue = (raw: unknown) => {
    const list = toList(raw as string | string[] | null)
    if (list.includes(CREATE)) {
      const typed = query.trim()
      setQuery("")
      void onCreate?.(typed)
      return
    }
    apply(list)
  }

  const handleOpen = (next: boolean) => {
    if (next) {
      setFrozen(shown)
      setReverted(false)
    } else setQuery("")
    setOpenInner(next)
    onOpenChange?.(next)
  }

  const chosen = shown.map((v) => byValue.get(v)).filter((o): o is PickerOption => !!o)
  const summary = renderValue
    ? renderValue(chosen)
    : chosen.length === 0
      ? null
      : chosen.length === 1
        ? chosen[0].label
        : words.count(chosen.length)
  const leading = !renderValue && chosen.length === 1 ? chosen[0].icon : null
  const mixedSet = new Set(mixed ?? [])
  const chosenSet = new Set(shown)

  const [anchor, anchorNode] = usePortalAnchor()
  const host = useHostContainer(anchorNode, container)
  const region = useRegionAttributes(anchorNode)
  const guardRef = useEscapeGuard<HTMLDivElement>()
  const optionId = React.useId()
  const popupNode = React.useRef<HTMLDivElement>(null)
  // The focus goes back to the trigger when it closes (plan 3.5), even where a press on a button does
  // not focus it (WebKit, Safari): Base UI would otherwise return it to what had it before.
  const triggerNode = React.useRef<HTMLButtonElement>(null)
  const popupRef = useMergedRefs(guardRef, popupNode)

  // A press on the trigger, and every event the portal bubbles through React, stays here: the row
  // or the cell around the picker never sees it (Q2, "Title opens, controls work"). On the trigger
  // only the keys that open it stop; Escape and the page's own keys go on.
  const stop = isolate ? isolateEvent() : undefined
  const stopOpenKeys = isolate
    ? (event: React.KeyboardEvent) => {
        if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(event.key)) event.stopPropagation()
      }
    : undefined

  const Root = ComboboxPrimitive.Root as unknown as React.ComponentType<Record<string, unknown>>

  const option = (o: PickerOption) => {
    const isChosen = chosenSet.has(o.value)
    const isMixed = !isChosen && mixedSet.has(o.value)
    const described = hasText(o.description)
    const detailed = hasText(o.detail)
    // A value may hold spaces, which an id cannot.
    const descriptionId = described ? `${optionId}-description-${encodeURIComponent(o.value)}` : undefined
    return (
      <ComboboxPrimitive.Item
        key={o.value}
        value={o.value}
        disabled={o.disabled}
        data-slot="picker-option"
        data-mixed={isMixed || undefined}
        aria-describedby={descriptionId}
        className={cn(comboboxItemClasses, described && "min-h-12")}
        onPointerDownCapture={tapSelects}
      >
        {o.icon ? (
          <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center text-[var(--muted-foreground)]">
            {o.icon}
          </span>
        ) : null}
        <span className="grid min-w-0 flex-1">
          {/* With a detail, its whole name in one box, label and detail: as two boxes, Chromium puts a space before the comma. */}
          <span aria-hidden={detailed || undefined} className="min-w-0 truncate">
            {o.label}
            {isMixed && !detailed ? <span className="sr-only">{`, ${words.mixed}`}</span> : null}
          </span>
          {described ? (
            <span aria-hidden="true" id={descriptionId} data-slot="picker-option-description" className="min-w-0 truncate text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]">
              {o.description}
            </span>
          ) : null}
        </span>
        {detailed ? (
          <>
            <span aria-hidden="true" data-slot="picker-option-detail" className="shrink-0 text-end text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)] [font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)]">
              {o.detail}
            </span>
            <span className="sr-only">
              {o.label}, {o.detail}
              {isMixed ? `, ${words.mixed}` : null}
            </span>
          </>
        ) : null}
        <span aria-hidden="true" data-slot="picker-mark" className="ml-auto flex size-4 shrink-0 items-center justify-center">
          {isChosen ? <Check /> : isMixed ? <Minus className="text-[var(--muted-foreground)]" /> : null}
        </span>
      </ComboboxPrimitive.Item>
    )
  }

  return (
    <Root
      items={baseItems}
      filteredItems={baseItems}
      multiple={multiple}
      modal
      value={multiple ? shown : (shown[0] ?? null)}
      onValueChange={handleValue}
      open={open}
      onOpenChange={handleOpen}
      inputValue={query}
      onInputValueChange={(next: string, details: { reason?: string; cancel?: () => void; isItemPress?: boolean }) => {
        // Several choices keep the search after a pick, so the next one is a key away.
        if (multiple && details.isItemPress) {
          details.cancel?.()
          return
        }
        setQuery(next)
      }}
      itemToStringLabel={(v: string) => (v === CREATE ? words.create(query.trim()) : (byValue.get(v)?.label ?? v))}
      disabled={disabled}
      loopFocus
      autoHighlight
    >
      {anchor}
      <ComboboxPrimitive.Trigger
        ref={triggerNode}
        data-slot="picker"
        data-variant={trigger}
        data-reverted={reverted || undefined}
        aria-label={`${label}${words.separator} ${chosen.length === 0 ? words.placeholder : chosen.length === 1 ? chosen[0].label : words.count(chosen.length)}`}
        aria-describedby={props["aria-describedby"]}
        id={props.id}
        data-testid={props["data-testid"]}
        disabled={disabled}
        onClick={stop}
        onPointerDown={stop}
        onKeyDown={stopOpenKeys}
        className={cn(pickerTriggerBase, pickerTriggerLooks[trigger], className)}
      >
        {leading ? (
          <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center">
            {leading}
          </span>
        ) : null}
        {showLabel ? (
          <span className={cn("shrink-0", summary != null && "text-[var(--muted-foreground)]")}>{summary == null ? label : `${label}${words.separator}`}</span>
        ) : null}
        {summary != null ? <span className="min-w-0 truncate">{summary}</span> : showLabel ? null : <span className="min-w-0 truncate text-[var(--muted-foreground)]">{words.placeholder}</span>}
        {reverted ? (
          <CircleAlert aria-hidden="true" data-slot="picker-reverted" className="ml-auto text-[var(--tone-danger-foreground)]" />
        ) : trigger === "ghost" ? null : (
          <ChevronDown aria-hidden="true" data-slot="picker-chevron" className="ml-auto text-[var(--muted-foreground)]" />
        )}
      </ComboboxPrimitive.Trigger>
      {/* Mounted while a change saves, so the refusal is announced; a table of Pickers carries no
          idle live regions. */}
      {pending || reverted ? (
        <span role="status" aria-live="polite" className="sr-only">
          {reverted ? words.reverted : ""}
        </span>
      ) : null}
      <ComboboxPrimitive.Portal container={host}>
        {/* A press on the backdrop keeps the focus in the popup until it closes, and the focus then
            returns to the trigger (wave 2 open issue 2). Base UI closes a combobox on a touch only
            at the click; the press's mousedown used to move the focus out of the popup first, which
            Base UI reads as a press inside its own tree until a microtask clears it, and where no
            microtask runs between the mousedown and the click (Playwright's Firefox touch) the
            click was ignored and the picker stayed open. The Menu closes on the touch itself. */}
        <ComboboxPrimitive.Backdrop
          data-slot="picker-backdrop"
          className={overlayPhoneSheet.backdrop}
          onClick={isolateEvent()}
          onPointerDown={isolateEvent()}
          onMouseDown={(event) => event.preventDefault()}
        />
        <ComboboxPrimitive.Positioner
          data-slot="picker-positioner"
          positionMethod="fixed"
          side={side}
          align={align}
          sideOffset={4}
          collisionPadding={8}
          className={cn("z-[var(--z-popover,60)]", overlayPhoneSheet.positioner)}
          {...region}
        >
          <ComboboxPrimitive.Popup
            ref={popupRef}
            data-slot="picker-content"
            aria-label={label}
            tabIndex={-1}
            initialFocus={(openType: string) => (openType === "touch" ? popupNode.current : true)}
            finalFocus={finalFocus ? () => finalFocus() ?? triggerNode.current ?? true : triggerNode}
            onClick={isolateEvent()}
            onPointerDown={isolateEvent()}
            onKeyDown={isolateEvent()}
            className={cn(comboboxSurfaceClasses, "w-[min(20rem,var(--available-width))] min-w-[15rem] gap-1", overlayPhoneSheet.popup, contentClassName)}
          >
            <span aria-hidden="true" data-slot="picker-handle" className={overlayPhoneSheet.handle} />
            <div data-slot="picker-search" className="relative flex shrink-0 items-center">
              <Search aria-hidden="true" className="pointer-events-none absolute left-2 size-4 text-[var(--muted-foreground)]" />
              <ComboboxPrimitive.Input
                data-slot="picker-input"
                aria-label={words.search}
                placeholder={words.search}
                className="h-[var(--control-height)] min-h-[var(--touch-target-min)] w-full rounded-[var(--radius)] border border-[var(--input)] bg-[var(--background)] pl-8 pr-8 text-base text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)] md:text-[length:var(--text-sm,0.875rem)] md:leading-[var(--text-sm-leading,1.25rem)]"
              />
              {loading ? (
                <span
                  data-slot="picker-loading"
                  className="pointer-events-none absolute right-2 flex transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)] delay-[var(--motion-delay-indicator)] starting:opacity-0"
                >
                  <Spinner size="sm" label={words.loading} />
                </span>
              ) : null}
            </div>
            <ComboboxPrimitive.Empty data-slot="picker-empty" className="px-2 py-2 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)] empty:p-0">
              {query.trim() ? words.empty(query.trim()) : null}
            </ComboboxPrimitive.Empty>
            <ComboboxPrimitive.List data-slot="picker-list" aria-busy={loading || undefined} className="min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-py-1 empty:hidden">
              {canCreate ? (
                <ComboboxPrimitive.Item value={CREATE} data-slot="picker-create" className={comboboxItemClasses} onPointerDownCapture={tapSelects}>
                  <Plus aria-hidden="true" className="text-[var(--muted-foreground)]" />
                  <span className="min-w-0 flex-1 truncate">{words.create(query.trim())}</span>
                </ComboboxPrimitive.Item>
              ) : grouped ? (
                visible.map((group) => (
                  <ComboboxPrimitive.Group key={group.label} items={group.options.map((o) => o.value)} data-slot="picker-group" className="grid">
                    <ComboboxPrimitive.GroupLabel data-slot="picker-group-label" className="px-2 pb-1 pt-2 text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] text-[var(--muted-foreground)] select-none">
                      {group.label}
                    </ComboboxPrimitive.GroupLabel>
                    {group.options.map(option)}
                  </ComboboxPrimitive.Group>
                ))
              ) : (
                visible.flatMap((group) => group.options.map(option))
              )}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </Root>
  )
}
Picker.displayName = "Picker"

export { Picker }
