"use client"

import * as React from "react"
import { SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"
import { type Choice, ChoiceGroup } from "@/components/ui/choice-group"
import { NativeSelect } from "@/components/ui/native-select"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useShortcut } from "@/components/ui/use-shortcut"
import type { ViewStateApi } from "@/components/ui/use-view-state"
import { cn } from "@/lib/utils"

// DisplayOptions (wave 3, W3-28, D-91 proposed): how a list or a table shows the active view, behind
// one ghost "Display" button (a sliders icon, Shift+V) that opens a 320 Popover. Group by and Sort
// by are NativeSelect rows, so no popup opens inside the popup (planner's reading), with a
// "Descending" toggle; then the page's switches ("Show completed jobs"); then the visible properties
// as a ToggleGroup where the page has columns to hide; "Reset" (ghost) goes back to the view's saved
// display and "Set as default" (secondary) saves it into the view. Layout, list or table, is a
// segmented ChoiceGroup only where a page offers both. No density: it is the Appearance setting's
// (Kaleb, Q7). Under 768px the page renders it inline, as a section of its Filters drawer.

export interface DisplayChoice {
  value: string
  label: string
}

export interface DisplayOptionsWords {
  display: string
  groupBy: string
  noGrouping: string
  sortBy: string
  descending: string
  properties: string
  layout: string
  reset: string
  setDefault: string
}

export const DISPLAY_OPTIONS_WORDS: Record<"fr" | "en", DisplayOptionsWords> = {
  fr: {
    display: "Affichage",
    groupBy: "Grouper par",
    noGrouping: "Aucun groupe",
    sortBy: "Trier par",
    descending: "Décroissant",
    properties: "Propriétés affichées",
    layout: "Disposition",
    reset: "Réinitialiser",
    setDefault: "Définir par défaut",
  },
  en: {
    display: "Display",
    groupBy: "Group by",
    noGrouping: "No grouping",
    sortBy: "Sort by",
    descending: "Descending",
    properties: "Visible properties",
    layout: "Layout",
    reset: "Reset",
    setDefault: "Set as default",
  },
}

export interface DisplayOptionsProps {
  /** What useViewState returns: the display is part of the working state. */
  views: ViewStateApi
  /** The fields rows can be grouped by; "No grouping" comes first. */
  groupBy?: DisplayChoice[]
  /** The fields rows can be sorted by. */
  sortBy?: DisplayChoice[]
  /** The page's switches, on or off: [{ value: "completed", label: "Show completed jobs" }]. */
  switches?: DisplayChoice[]
  /** The columns that can be hidden; the visible ones are written to the state's columns. */
  columns?: DisplayChoice[]
  /** List or table, only where the page offers both. */
  layout?: { value: string; choices: Choice[]; onValueChange: (value: string) => void }
  /** Renders the section alone, for the Filters drawer under 768px; no button, no popover, no Shift+V. */
  inline?: boolean
  /** Shift+V opens it. On by default; off when two lists share a page. */
  shortcut?: boolean
  lang?: "fr" | "en"
  words?: Partial<DisplayOptionsWords>
  className?: string
}

const languageOf = (element: Element | null): "fr" | "en" => {
  const lang = element?.closest("[lang]")?.getAttribute("lang") ?? (typeof document === "undefined" ? "" : document.documentElement.lang)
  return /^en/i.test(lang ?? "") ? "en" : "fr"
}

// A label above its control, so the French words and a long field name never squeeze the select.
const rowClasses = "grid gap-1.5"
const labelClasses = "text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]"

function DisplaySection({ views, groupBy, sortBy, switches, columns, layout, words, inline }: DisplayOptionsProps & { words: DisplayOptionsWords }) {
  const id = React.useId()
  const { state } = views
  const changed = views.displayDirty
  const sort = state.sort ?? views.defaultSort ?? (sortBy?.length ? { id: sortBy[0].value, desc: false } : undefined)
  const visible = state.columns ?? columns?.map((column) => column.value) ?? []
  const Heading = inline ? "h3" : PopoverTitle
  return (
    <div data-slot="display-options-section" className="grid gap-4">
      <Heading className={cn("m-0 p-0 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] font-semibold")}>{words.display}</Heading>
      {layout ? (
        <div className={rowClasses}>
          <span id={`${id}-layout`} className={labelClasses}>
            {words.layout}
          </span>
          <ChoiceGroup variant="segmented" aria-labelledby={`${id}-layout`} choices={layout.choices} value={layout.value} onValueChange={layout.onValueChange} />
        </div>
      ) : null}
      {groupBy?.length ? (
        <div className={rowClasses}>
          <label htmlFor={`${id}-group`} className={labelClasses}>
            {words.groupBy}
          </label>
          <NativeSelect id={`${id}-group`} data-slot="display-options-group" value={state.group ?? ""} onChange={(event) => views.update({ group: event.target.value || undefined })}>
            <option value="">{words.noGrouping}</option>
            {groupBy.map((choice) => (
              <option key={choice.value} value={choice.value}>
                {choice.label}
              </option>
            ))}
          </NativeSelect>
        </div>
      ) : null}
      {sortBy?.length ? (
        <div className={rowClasses}>
          <label htmlFor={`${id}-sort`} className={labelClasses}>
            {words.sortBy}
          </label>
          <div className="flex min-w-0 items-center gap-2">
            <NativeSelect
              id={`${id}-sort`}
              data-slot="display-options-sort"
              className="min-w-0 flex-1"
              value={sort?.id ?? sortBy[0].value}
              onChange={(event) => views.update({ sort: { id: event.target.value, desc: sort?.desc ?? false } })}
            >
              {sortBy.map((choice) => (
                <option key={choice.value} value={choice.value}>
                  {choice.label}
                </option>
              ))}
            </NativeSelect>
            <ToggleGroupItem
              value="desc"
              data-slot="display-options-desc"
              pressed={Boolean(sort?.desc)}
              onPressedChange={(desc) => views.update({ sort: { id: sort?.id ?? sortBy[0].value, desc } })}
            >
              {words.descending}
            </ToggleGroupItem>
          </div>
        </div>
      ) : null}
      {switches?.length ? (
        <div className="grid gap-2">
          {switches.map((choice) => (
            <label key={choice.value} className="flex min-h-[var(--touch-target-min)] items-center justify-between gap-3 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)]">
              {choice.label}
              <Switch
                data-slot="display-options-switch"
                data-option={choice.value}
                checked={Boolean(state.options?.[choice.value])}
                onCheckedChange={(on) => views.update({ options: { ...state.options, [choice.value]: on } })}
              />
            </label>
          ))}
        </div>
      ) : null}
      {columns?.length ? (
        <div className="grid gap-2">
          <span id={`${id}-columns`} className={labelClasses}>
            {words.properties}
          </span>
          <ToggleGroup
            aria-labelledby={`${id}-columns`}
            data-slot="display-options-columns"
            value={visible}
            // A set: the page shows them in its own order (the address keeps them sorted). Every one on
            // is no list at all, the same as a view that never chose.
            onValueChange={(next) => {
              const shown = columns.map((column) => column.value).filter((value) => next.includes(value))
              views.update({ columns: shown.length === columns.length ? undefined : shown })
            }}
          >
            {columns.map((column) => (
              <ToggleGroupItem key={column.value} value={column.value}>
                {column.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      ) : null}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" data-slot="display-options-reset" disabled={!changed} onClick={() => views.resetDisplay()}>
          {words.reset}
        </Button>
        <Button variant="secondary" data-slot="display-options-default" disabled={!changed} pending={views.pending} onClick={() => void views.saveDisplay()}>
          {words.setDefault}
        </Button>
      </div>
    </div>
  )
}

function DisplayOptions({ className, inline = false, lang, shortcut = true, words: wordProps, ...props }: DisplayOptionsProps) {
  const anchor = React.useRef<HTMLButtonElement | null>(null)
  const [language, setLanguage] = React.useState<"fr" | "en">(lang ?? "fr")
  React.useEffect(() => setLanguage(lang ?? languageOf(anchor.current)), [lang])
  const words = { ...DISPLAY_OPTIONS_WORDS[language], ...wordProps }
  const [open, setOpen] = React.useState(false)
  useShortcut("shift+v", () => setOpen((was) => !was), { enabled: shortcut && !inline })

  if (inline) {
    return (
      <section data-slot="display-options" lang={lang} className={cn("grid gap-4", className)}>
        <DisplaySection {...props} words={words} inline />
      </section>
    )
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button ref={anchor} variant="ghost" data-slot="display-options-trigger" aria-keyshortcuts={shortcut ? "Shift+V" : undefined} className={cn("shrink-0", className)} />
        }
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        {words.display}
      </PopoverTrigger>
      <PopoverContent align="end" data-slot="display-options" className="w-80 p-3">
        <DisplaySection {...props} words={words} />
      </PopoverContent>
    </Popover>
  )
}

export { DisplayOptions }
