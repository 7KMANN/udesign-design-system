"use client"

import * as React from "react"
import { ListFilter, Plus, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"
import { IconButton } from "@/components/ui/icon-button"
import { Menu, MenuContent, MenuItem, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "@/components/ui/menu"
import { NativeSelect } from "@/components/ui/native-select"
import { PICKER_WORDS, Picker, type PickerOption } from "@/components/ui/picker"
import { useShortcut } from "@/components/ui/use-shortcut"
import type { AddressState, FilterField, FilterOp, FilterValue, ViewState, WriteMode } from "@/components/ui/view-state"

// The filter bar (wave 3, W3-17 and W3-18, D-90 proposed; roadmap spec 12): a list's filters as
// chips that exist only while set, "+ Filter" to add one, and the state in the address
// (view-state.ts, installed beside it). Kaleb said AI-built screens tend to show too much: with no
// filter set there is no bar, only "+ Filter" (ghost, the F key) in the toolbar.
//
//   const store = React.useMemo(() => createAddressState(browserAddress(), { fields }), [])
//   const [view, write] = useViewAddress(store)
//   const bar = useFilterBar({ fields, value: view.filters, onValueChange: (filters) => write({ ...view, filters }) })
//   <AppShellToolbar>… <AddFilter bar={bar} /> <FilterDrawer bar={bar} /></AppShellToolbar>
//   <FilterBar bar={bar} count={rows.length} />
//
// - FilterChip: 32 high (44 on touch), --radius outer corners, four segments a 1px gap apart: the
//   field (text), the operator (a Menu: is, is not), the value (a Picker, chip trigger, several
//   choices: "In production" or "2 statuses") and the remove (an IconButton "Remove Status filter").
//   On --secondary with its hover and pressed steps; never the accent. Its look is ud-filter-chip in
//   dist/tokens.css, the static twin.
// - "+ Filter" opens a Menu of the fields not yet set; choosing one opens its value Picker at once.
//   A chip whose Picker closes with nothing chosen goes away.
// - FilterBar: the 44 view bar with the chips, "+ Filter" and "Clear" (ghost), shown from 768px while
//   a filter is set. Every change applies at once and the result count is said politely ("12 jobs").
// - FilterDrawer: under 768px "Filters (3)" in the toolbar opens a bottom Drawer, one row per filter
//   (its label, the operator, a field Picker, remove), "+ Add filter", a slot for the display options,
//   then Clear and Done. Changes apply live.
// - A single field (v5.1.0, Δ-281), for a server read that takes one value and cannot negate: its
//   chip says "est" as plain text where the operator menu would be, so every chip reads the same, and
//   its Picker takes one value and closes on the choice. "+ Filter" and the drawer do the same.
// - Words follow <html lang> (French unless it starts with "en"); every word is a prop.

export type FilterBarField = FilterField<PickerOption, React.ReactNode> & {
  /** The count word for several values: "statuses" gives "2 statuses". */
  plural?: string
}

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
    is: "est",
    isNot: "n'est pas",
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

const languageOf = (lang?: "fr" | "en"): "fr" | "en" => lang ?? (typeof document !== "undefined" && /^en/i.test(document.documentElement.lang) ? "en" : "fr")

/** The words for a language (the page's by default), with the caller's over them. */
export function filterBarWords(words?: Partial<FilterBarWords>, lang?: "fr" | "en"): FilterBarWords {
  return { ...FILTER_BAR_WORDS[languageOf(lang)], ...words }
}

/** A list's view state from an address store (createAddressState): Back and Forward re-read it. */
export function useViewAddress(store: AddressState): [ViewState, (next: ViewState, mode?: WriteMode) => void] {
  const state = React.useSyncExternalStore(store.subscribe, store.read, store.read)
  return [state, store.write]
}

// ---------------------------------------------------------------------------
// One chip.

export interface FilterChipProps {
  field: FilterBarField
  value: FilterValue
  /** The operator or the values changed. */
  onValueChange?: (next: FilterValue) => void
  onRemove?: () => void
  /** The value Picker's open state. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  words?: Partial<FilterBarWords>
  lang?: "fr" | "en"
  disabled?: boolean
  className?: string
}

function FilterChip({ field, value, onValueChange, onRemove, open, onOpenChange, words: wordProps, lang, disabled, className }: FilterChipProps) {
  const language = languageOf(lang)
  const words = filterBarWords(wordProps, language)
  const opWord = value.op === "is-not" ? words.isNot : words.is
  const picker = {
    trigger: "chip" as const,
    showLabel: false,
    label: field.label,
    items: field.options,
    open,
    onOpenChange,
    disabled,
    isolate: false,
    words: { ...PICKER_WORDS[language], count: (count: number) => words.count(count, field.plural) },
    className: "ud-filter-chip-value [&_[data-slot=picker-chevron]]:hidden",
    "data-testid": `filter-chip-value-${field.id}`,
  }
  return (
    // A held chip says so on its group: its field text takes the disabled colours too, outside any
    // disabled control, and aria-disabled tells a checker and a screen reader why.
    <span role="group" aria-label={words.chip(field.label)} aria-disabled={disabled || undefined} data-slot="filter-chip" data-field={field.id} className={cn("ud-filter-chip", className)}>
      <span data-slot="filter-chip-field" className="ud-filter-chip-field">
        {field.icon ? <span aria-hidden="true" className="contents">{field.icon}</span> : null}
        {field.label}
      </span>
      {field.single ? (
        // One value and no "is not" (Δ-281): the word stays, as text, so the chip reads as the others do.
        <span data-slot="filter-chip-op" data-fixed="" className="ud-filter-chip-op">
          {words.is}
        </span>
      ) : (
        <Menu>
          <MenuTrigger
            disabled={disabled}
            data-slot="filter-chip-op"
            aria-label={`${words.operator(field.label)}: ${opWord}`}
            render={<button type="button" className="ud-filter-chip-op" />}
          >
            {opWord}
          </MenuTrigger>
          <MenuContent aria-label={words.operator(field.label)}>
            <MenuRadioGroup value={value.op} onValueChange={(op: unknown) => onValueChange?.({ ...value, op: op as FilterOp })}>
              {/* Two words: the choice is the whole errand, so the menu closes on it (a radio item stays open by default). */}
              <MenuRadioItem value="is" closeOnClick>
                {words.is}
              </MenuRadioItem>
              <MenuRadioItem value="is-not" closeOnClick>
                {words.isNot}
              </MenuRadioItem>
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
      )}
      {field.single ? (
        <Picker {...picker} value={value.values[0] ?? null} onValueChange={(next) => onValueChange?.({ ...value, op: "is", values: next == null ? [] : [next] })} />
      ) : (
        <Picker {...picker} multiple value={value.values} onValueChange={(values) => onValueChange?.({ ...value, values })} />
      )}
      <IconButton variant="ghost" icon={null} label={words.remove(field.label)} onClick={onRemove} disabled={disabled} data-slot="filter-chip-remove" className="ud-filter-chip-remove" />
    </span>
  )
}

// ---------------------------------------------------------------------------
// The state the parts share.

export interface UseFilterBarOptions {
  fields: readonly FilterBarField[]
  /** The set filters, as the address holds them (empty ones are never written). */
  value: readonly FilterValue[]
  onValueChange: (next: FilterValue[]) => void
  words?: Partial<FilterBarWords>
  lang?: "fr" | "en"
  /** The key that opens "+ Filter" (the drawer under 768px); false for none. */
  shortcut?: string | false
}

export interface FilterBarState {
  fields: readonly FilterBarField[]
  words: FilterBarWords
  language: "fr" | "en"
  /** The chips in their order: the set filters and the one being added. */
  chips: FilterValue[]
  /** How many filters are set. */
  count: number
  /** Fields with no chip, for the add menu. */
  unset: FilterBarField[]
  fieldOf: (id: string) => FilterBarField | undefined
  change: (next: FilterValue) => void
  remove: (field: string) => void
  clear: () => void
  /** The value Picker that is open, by field. */
  openField: string | null
  setOpen: (field: string, open: boolean) => void
  addOpen: boolean
  setAddOpen: (open: boolean) => void
  /** Adds a chip for the field and opens its value Picker once the add menu has closed. */
  pick: (field: string) => void
  /** The add menu finished closing. */
  afterAddClose: () => void
  picking: () => boolean
  drawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
  /** Where the focus goes when the bar empties: the toolbar's "+ Filter". */
  addRef: React.RefObject<HTMLButtonElement | null>
}

const isNarrow = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 767.98px)").matches

export function useFilterBar({ fields, value, onValueChange, words: wordProps, lang, shortcut = "f" }: UseFilterBarOptions): FilterBarState {
  const language = languageOf(lang)
  const words = filterBarWords(wordProps, language)
  // The chip being added, or one emptied while its Picker is open: shown, never written.
  const [draft, setDraft] = React.useState<FilterValue | null>(null)
  const [openField, setOpenField] = React.useState<string | null>(null)
  const [addOpen, setAddOpen] = React.useState(false)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const pending = React.useRef<string | null>(null)
  const addRef = React.useRef<HTMLButtonElement | null>(null)
  const [focusAdd, setFocusAdd] = React.useState(false)
  // The order chips first showed in, so one emptied while open keeps its place.
  const order = React.useRef<string[]>([])

  const set = value.filter((filter) => filter.values.length > 0)
  const shown = draft && !set.some((filter) => filter.field === draft.field) ? [...set, draft] : set
  for (const filter of shown) if (!order.current.includes(filter.field)) order.current.push(filter.field)
  order.current = order.current.filter((id) => shown.some((filter) => filter.field === id))
  const chips = [...shown].sort((a, b) => order.current.indexOf(a.field) - order.current.indexOf(b.field))

  React.useEffect(() => {
    if (!focusAdd) return
    setFocusAdd(false)
    addRef.current?.focus()
  }, [focusAdd])

  const without = (field: string) => set.filter((filter) => filter.field !== field)
  const change = (next: FilterValue) => {
    if (next.values.length) {
      if (draft?.field === next.field) setDraft(null)
      const exists = set.some((filter) => filter.field === next.field)
      onValueChange(exists ? set.map((filter) => (filter.field === next.field ? next : filter)) : [...set, next])
    } else {
      // Emptied: it leaves the address, and stays as a draft while its Picker is open.
      if (set.some((filter) => filter.field === next.field)) onValueChange(without(next.field))
      setDraft(openField === next.field || draft?.field === next.field ? next : null)
    }
  }
  const remove = (field: string) => {
    if (draft?.field === field) setDraft(null)
    if (set.some((filter) => filter.field === field)) onValueChange(without(field))
    if (chips.length <= 1) setFocusAdd(true)
  }
  const clear = () => {
    setDraft(null)
    setOpenField(null)
    if (set.length) onValueChange([])
  }
  const setOpen = (field: string, open: boolean) => {
    setOpenField(open ? field : null)
    if (!open && draft?.field === field && !draft.values.length) {
      setDraft(null)
      if (!set.length) setFocusAdd(true)
    }
  }
  const pick = (field: string) => {
    pending.current = field
  }
  const afterAddClose = () => {
    const field = pending.current
    pending.current = null
    if (!field) return
    if (!set.some((filter) => filter.field === field)) setDraft({ field, op: "is", values: [] })
    setOpenField(field)
  }
  const openAdd = () => {
    if (isNarrow()) setDrawerOpen(true)
    else if (chips.length < fields.length) setAddOpen(true)
  }
  useShortcut(shortcut || "f", openAdd, { enabled: shortcut !== false })

  return {
    fields,
    words,
    language,
    chips,
    count: set.length,
    unset: fields.filter((field) => !chips.some((filter) => filter.field === field.id)),
    fieldOf: (id) => fields.find((field) => field.id === id),
    change,
    remove,
    clear,
    openField,
    setOpen,
    addOpen,
    setAddOpen,
    pick,
    afterAddClose,
    picking: () => pending.current !== null,
    drawerOpen,
    setDrawerOpen,
    addRef,
  }
}

// ---------------------------------------------------------------------------
// "+ Filter".

export interface AddFilterProps {
  bar: FilterBarState
  /**
   * toolbar: from 768px, while no filter is set (the bar holds its own after that).
   * bar: inside the view bar. drawer: "+ Add filter" in the phone drawer.
   */
  placement?: "toolbar" | "bar" | "drawer"
  className?: string
}

function AddFilter({ bar, placement = "toolbar", className }: AddFilterProps) {
  if (placement === "toolbar" && bar.chips.length > 0) return null
  // Every field has its chip: nothing is left to add, so the button goes rather than sit disabled.
  if (bar.unset.length === 0) return null
  const label = placement === "drawer" ? bar.words.addRow : bar.words.add
  const ref = placement === "drawer" ? undefined : bar.addRef
  return (
    <Menu
      open={placement === "drawer" ? undefined : bar.addOpen}
      onOpenChange={placement === "drawer" ? undefined : (open: boolean) => bar.setAddOpen(open)}
      onOpenChangeComplete={(open: boolean) => (open ? undefined : bar.afterAddClose())}
    >
      <MenuTrigger
        ref={ref}
        data-slot="add-filter"
        aria-keyshortcuts={placement === "drawer" ? undefined : "F"}
        render={<Button variant="ghost" size="compact" className={cn(placement === "toolbar" && "max-md:hidden", placement === "drawer" && "justify-self-start", className)} />}
      >
        <Plus aria-hidden="true" className="size-4" />
        {label}
      </MenuTrigger>
      <MenuContent aria-label={bar.words.fields} finalFocus={() => !bar.picking()}>
        {bar.unset.map((field) => (
          <MenuItem key={field.id} icon={field.icon} onClick={() => bar.pick(field.id)}>
            {field.label}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  )
}

// ---------------------------------------------------------------------------
// The view bar.

export interface FilterBarProps extends React.HTMLAttributes<HTMLDivElement> {
  bar: FilterBarState
  /** The rows the filters leave, said politely after each change. */
  count?: number
}

function FilterBar({ bar, count, className, children, ...props }: FilterBarProps) {
  const [said, setSaid] = React.useState("")
  const key = bar.chips
    .filter((filter) => filter.values.length)
    .map((filter) => `${filter.field}:${filter.op}:${filter.values.join(",")}`)
    .join("|")
  // Said once per change of the filters, with the count that change left; never on the first render.
  const previous = React.useRef(key)
  React.useEffect(() => {
    if (previous.current === key) return
    previous.current = key
    if (count !== undefined) setSaid(bar.words.result(count))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return (
    <>
      {bar.chips.length ? (
        <div
          role="group"
          aria-label={bar.words.bar}
          data-slot="filter-bar"
          className={cn("flex min-h-[2.75rem] flex-wrap items-center gap-2 px-[var(--cell-padding-x,1rem)] py-1 max-md:hidden", className)}
          {...props}
        >
          {bar.chips.map((filter) => {
            const field = bar.fieldOf(filter.field)
            if (!field) return null
            return (
              <FilterChip
                key={filter.field}
                field={field}
                value={filter}
                lang={bar.language}
                words={bar.words}
                onValueChange={bar.change}
                onRemove={() => bar.remove(filter.field)}
                open={bar.openField === filter.field && !bar.drawerOpen}
                onOpenChange={(open) => bar.setOpen(filter.field, open)}
              />
            )
          })}
          <AddFilter bar={bar} placement="bar" />
          <Button variant="ghost" size="compact" data-slot="filter-clear" onClick={() => {
            bar.clear()
            // The bar goes; the focus goes to the toolbar's "+ Filter" once it is back.
            window.setTimeout(() => bar.addRef.current?.focus(), 0)
          }}>
            {bar.words.clear}
          </Button>
          {children}
        </div>
      ) : null}
      <span role="status" className="sr-only" data-slot="filter-count">
        {said}
      </span>
    </>
  )
}

// ---------------------------------------------------------------------------
// Under 768px: the drawer.

export interface FilterDrawerProps {
  bar: FilterBarState
  /** The display options' section (saved views and display options, D-91), after the filters. */
  children?: React.ReactNode
  className?: string
}

function FilterDrawer({ bar, children, className }: FilterDrawerProps) {
  const idBase = React.useId()
  return (
    <Drawer open={bar.drawerOpen} onOpenChange={(open: boolean) => bar.setDrawerOpen(open)}>
      <DrawerTrigger data-slot="filter-drawer-trigger" render={<Button variant="ghost" size="compact" className={cn("md:hidden", className)} />}>
        <ListFilter aria-hidden="true" className="size-4" />
        {bar.words.filters(bar.count)}
      </DrawerTrigger>
      <DrawerContent data-slot="filter-drawer">
        <DrawerHeader>
          <DrawerTitle>{bar.words.title}</DrawerTitle>
          <DrawerDescription>{bar.words.live}</DrawerDescription>
        </DrawerHeader>
        <div className="grid gap-4">
          {bar.chips.map((filter) => {
            const field = bar.fieldOf(filter.field)
            if (!field) return null
            const labelId = `${idBase}-${field.id}`
            return (
              <div key={filter.field} role="group" aria-labelledby={labelId} data-slot="filter-row" data-field={field.id} className="grid gap-2">
                <span id={labelId} className="text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] font-medium">
                  {field.label}
                </span>
                <div className="flex items-center gap-2">
                  {field.single ? (
                    // A single field (Δ-281): "est" as text, where the other rows have their operator.
                    <span data-fixed="" className="shrink-0 px-2 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]">
                      {bar.words.is}
                    </span>
                  ) : (
                    <NativeSelect
                      aria-label={bar.words.operator(field.label)}
                      value={filter.op}
                      onChange={(event) => bar.change({ ...filter, op: event.target.value as FilterOp })}
                      className="w-auto shrink-0"
                    >
                      <option value="is">{bar.words.is}</option>
                      <option value="is-not">{bar.words.isNot}</option>
                    </NativeSelect>
                  )}
                  {field.single ? (
                    <Picker
                      trigger="field"
                      label={field.label}
                      items={field.options}
                      value={filter.values[0] ?? null}
                      onValueChange={(next) => bar.change({ ...filter, op: "is", values: next == null ? [] : [next] })}
                      open={bar.openField === filter.field && bar.drawerOpen}
                      onOpenChange={(open) => bar.setOpen(filter.field, open)}
                      words={PICKER_WORDS[bar.language]}
                      className="min-w-0 flex-1"
                    />
                  ) : (
                    <Picker
                      multiple
                      trigger="field"
                      label={field.label}
                      items={field.options}
                      value={filter.values}
                      onValueChange={(values) => bar.change({ ...filter, values })}
                      open={bar.openField === filter.field && bar.drawerOpen}
                      onOpenChange={(open) => bar.setOpen(filter.field, open)}
                      words={{ ...PICKER_WORDS[bar.language], count: (count) => bar.words.count(count, field.plural) }}
                      className="min-w-0 flex-1"
                    />
                  )}
                  <IconButton variant="ghost" icon={<X className="size-4" aria-hidden="true" />} label={bar.words.remove(field.label)} onClick={() => bar.remove(filter.field)} />
                </div>
              </div>
            )
          })}
          <AddFilter bar={bar} placement="drawer" />
        </div>
        {children}
        <DrawerFooter>
          <Button variant="ghost" onClick={bar.clear} disabled={bar.chips.length === 0}>
            {bar.words.clear}
          </Button>
          <DrawerClose render={<Button variant="secondary" />}>{bar.words.done}</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

export { AddFilter, FilterBar, FilterChip, FilterDrawer }
