"use client"

import * as React from "react"
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"
import { RotateCcw } from "lucide-react"

import { cn } from "@/lib/utils"
import { createSuggestRunner, SUGGEST_DELAY, SUGGEST_MIN_LENGTH, type Suggestion, type SuggestRunnerOptions, type SuggestState } from "@/components/ui/autocomplete-core"
import { comboboxItemClasses, comboboxSurfaceClasses, tapSelects } from "@/components/ui/combobox"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { type OverlayContainer, isolateEvent, useEscapeGuard, useHostContainer, usePortalAnchor, useRegionAttributes } from "@/components/ui/use-overlay"

// Autocomplete (v5.1.0, Δ-270 proposed), on Base UI Autocomplete: a free text (an address, a map
// place, an organization) with suggestions fetched as one types, anchored under the field. The text
// is the value: a suggestion only fills it, and onPick says which one was picked. A value picked from
// a known list stays a Combobox (a form) or a Picker (a row, a cell, a peek).
//
//   const [address, setAddress] = React.useState("")
//   <Autocomplete
//     aria-label="Adresse"
//     value={address}
//     onValueChange={setAddress}
//     suggest={(text, signal) => fetch(`/api/places?q=${encodeURIComponent(text)}`, { signal }).then((r) => r.json())}
//     onPick={(place) => setPlaceId(place.value)}
//   />
//
// - It asks 150ms after the last key, from two characters on (autocomplete-core.ts); each new text
//   aborts the request before it, and only the newest text's suggestions ever show.
// - Base UI's own filtering is off: the server found the suggestions, and its order stands.
// - Nothing is highlighted until the arrows move, so Enter keeps the typed text (and submits the form,
//   as in any field); the arrows and Enter, or a press, pick a suggestion.
// - "Recherche…" shows while it waits; "La recherche a échoué." with "Réessayer" when it fails, a row
//   the arrows reach with the focus kept in the field. A failure and an empty answer are said politely.
// - The surfaces, the options and the overlay rule are the Combobox's: non-modal, anchored under the
//   field on a phone too (a bottom sheet would sit under the keyboard), the first Escape closes the
//   list only inside a Dialog or a Sheet.
// - Words follow the lang prop, else <html lang> (French unless it starts with "en"); every word is a prop.
// No static twin: suggestions fetched as one types need script; a static page uses a plain ud-input.

export interface AutocompleteWords {
  /** The row while the server answers. */
  searching: string
  /** The row when the request failed, before its retry. */
  failed: string
  /** The retry at the end of the failed row. */
  retry: string
  /** The answer held no suggestion. */
  empty: string
}

export const AUTOCOMPLETE_WORDS: Record<"fr" | "en", AutocompleteWords> = {
  fr: { searching: "Recherche…", failed: "La recherche a échoué.", retry: "Réessayer", empty: "Aucune suggestion" },
  en: { searching: "Searching…", failed: "Search failed.", retry: "Retry", empty: "No suggestions" },
}

export interface AutocompleteProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "lang"> {
  /** The text in the field: the value, whether a suggestion filled it or not. */
  value: string
  onValueChange: (value: string) => void
  /** Asks the server for the text's suggestions. Abort the request when the signal fires. */
  suggest: SuggestRunnerOptions["suggest"]
  /** A suggestion was picked; the field already shows its label. */
  onPick?: (suggestion: Suggestion) => void
  /** The fewest characters, spaces aside, that ask the server: 2. */
  minLength?: number
  /** The wait after the last key, in ms: 150. */
  delay?: number
  words?: Partial<AutocompleteWords>
  /** The words' language; by default <html lang>. Marks the words with lang when it is given. */
  lang?: "fr" | "en"
  /** Where the list portals, in place of the host it opens in or <body> (use-overlay rule 1). */
  container?: OverlayContainer
  /** Opens at mount with the current text's suggestions, for a workbench page. */
  defaultOpen?: boolean
}

/** The words for the lang prop, else the page's language (English when <html lang> starts with "en"). */
export function autocompleteWords(lang?: "fr" | "en", words?: Partial<AutocompleteWords>): AutocompleteWords {
  const language = lang ?? (typeof document !== "undefined" && /^en/i.test(document.documentElement.lang) ? "en" : "fr")
  return { ...AUTOCOMPLETE_WORDS[language], ...words }
}

/** The retry row's value. Base UI walks it as an item, so the arrows and Enter reach it. */
const RETRY: Suggestion = { value: "\u0000retry", label: "" }

const rowTextClasses = "text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)]"
// A row's press is comboboxItemClasses' own, named again (cn keeps one copy) so the checker, which
// reads one file at a time, finds it here (ban 16).
const itemClasses = cn(comboboxItemClasses, "[&:active:not([data-disabled])]:bg-[var(--interactive-pressed)]")

const Autocomplete = React.forwardRef<HTMLInputElement, AutocompleteProps>(
  (
    { className, container, defaultOpen = false, delay = SUGGEST_DELAY, disabled, lang, minLength = SUGGEST_MIN_LENGTH, onPick, onValueChange, suggest, value, words: wordProps, ...props },
    ref,
  ) => {
    const words = autocompleteWords(lang, wordProps)
    const [state, setState] = React.useState<SuggestState>({ status: "idle" })
    const [requested, setRequested] = React.useState(defaultOpen)
    const id = React.useId()

    // The newest suggest, read when the runner asks, so a page may pass an inline function.
    const suggestRef = React.useRef(suggest)
    React.useEffect(() => {
      suggestRef.current = suggest
    }, [suggest])
    const runner = React.useMemo(
      () => createSuggestRunner({ suggest: (text, signal) => suggestRef.current(text, signal), onState: setState, delay, minLength }),
      [delay, minLength],
    )
    // A workbench page opens it at mount on the text it holds, once per mount: StrictMode's remount
    // disposed the first request, so it asks again.
    const opened = React.useRef(false)
    React.useEffect(
      () => () => {
        runner.dispose()
        opened.current = false
      },
      [runner],
    )
    React.useEffect(() => {
      if (!defaultOpen || opened.current) return
      opened.current = true
      runner.input(value)
    }, [defaultOpen, runner, value])

    // What shows: only the state of the text in the field. A text changed from outside, or filled by a
    // pick, has nothing to show until the person types or opens the list again.
    const current = state.status !== "idle" && state.text === value ? state : null
    const open = requested && current !== null && !disabled
    const items = current?.status === "ready" ? current.items : current?.status === "failed" ? [RETRY] : []
    const loading = current?.status === "loading"
    // Said politely: the failure. An empty answer is said by the list's own Empty, a polite status too.
    const announce = current?.status === "failed" ? words.failed : ""

    const [anchor, anchorNode] = usePortalAnchor()
    const host = useHostContainer(anchorNode, container)
    const region = useRegionAttributes(anchorNode)
    const guardRef = useEscapeGuard<HTMLDivElement>()

    const pick = (suggestion: Suggestion) => {
      onValueChange(suggestion.label)
      onPick?.(suggestion)
    }
    return (
      <AutocompletePrimitive.Root
        items={items}
        filteredItems={items}
        value={value}
        disabled={disabled}
        open={open}
        itemToStringValue={(item: Suggestion) => item.label}
        onValueChange={(next, details) => {
          // A press on a row fills nothing here: pick() writes a suggestion's label, and the retry row
          // keeps the text.
          if (details.reason === "item-press") return
          onValueChange(next)
          runner.input(next)
        }}
        onOpenChange={(next, details) => {
          // A press on the retry row asks again and keeps the list open on the wait: when no
          // suggestion shows, the one row there is to press is the retry.
          if (!next && details.reason === "item-press" && state.status !== "ready") return
          setRequested(next)
          // Opened by the keys (Down) on a text that shows nothing yet: ask for it. Typing asked already,
          // in onValueChange, for the new text.
          if (next && details.reason !== "input-change" && (state.status === "idle" || state.text !== value)) runner.input(value)
        }}
      >
        <AutocompletePrimitive.Input
          ref={ref}
          data-slot="autocomplete"
          disabled={disabled}
          render={<Input />}
          className={className}
          {...props}
        />
        {/* Mounted from the start, so the first failure is heard. */}
        <span role="status" aria-live="polite" data-slot="autocomplete-status" className="sr-only" lang={lang}>
          {announce}
        </span>
        {anchor}
        <AutocompletePrimitive.Portal container={host}>
          <AutocompletePrimitive.Positioner
            data-slot="autocomplete-positioner"
            positionMethod="fixed"
            side="bottom"
            align="start"
            sideOffset={4}
            collisionPadding={8}
            className="z-[var(--z-popover,60)]"
            {...region}
          >
            <AutocompletePrimitive.Popup
              ref={guardRef}
              data-slot="autocomplete-content"
              className={cn(comboboxSurfaceClasses, "w-[var(--anchor-width)] min-w-[12rem]")}
              onClick={isolateEvent()}
              onPointerDown={isolateEvent()}
            >
              {loading ? (
                <div data-slot="autocomplete-searching" lang={lang} className={cn("flex min-h-[var(--control-height)] items-center gap-2 px-2", rowTextClasses)}>
                  <Spinner size="sm" />
                  {words.searching}
                </div>
              ) : null}
              <AutocompletePrimitive.Empty data-slot="autocomplete-empty" lang={lang} className={cn("px-2 py-2 empty:hidden", rowTextClasses)}>
                {current?.status === "ready" ? words.empty : null}
              </AutocompletePrimitive.Empty>
              <AutocompletePrimitive.List
                data-slot="autocomplete-list"
                aria-busy={loading || undefined}
                className="max-h-[min(18rem,var(--available-height))] min-h-0 overflow-y-auto overscroll-contain scroll-py-1 empty:hidden"
              >
                {(item: Suggestion, index: number) =>
                  item === RETRY ? (
                    <AutocompletePrimitive.Item
                      key={RETRY.value}
                      value={RETRY}
                      data-slot="autocomplete-retry"
                      lang={lang}
                      className={itemClasses}
                      onPointerDownCapture={tapSelects}
                      onClick={() => runner.retry()}
                    >
                      <span className={cn("min-w-0 flex-1", rowTextClasses)}>{words.failed}</span>{" "}
                      <span className="inline-flex shrink-0 items-center gap-1.5 font-medium">
                        <RotateCcw aria-hidden="true" />
                        {words.retry}
                      </span>
                    </AutocompletePrimitive.Item>
                  ) : (
                    <AutocompletePrimitive.Item
                      key={item.value}
                      value={item}
                      data-slot="autocomplete-item"
                      aria-describedby={item.description ? `${id}-description-${index}` : undefined}
                      className={cn(itemClasses, item.description && "min-h-12")}
                      onPointerDownCapture={tapSelects}
                      onClick={() => pick(item)}
                    >
                      <span className="grid min-w-0 flex-1">
                        <span className="truncate">{item.label}</span>
                        {item.description ? (
                          // Hidden as text and read as the option's description, so its name stays the label.
                          <span id={`${id}-description-${index}`} aria-hidden="true" data-slot="autocomplete-item-description" className={cn("truncate", rowTextClasses)}>
                            {item.description}
                          </span>
                        ) : null}
                      </span>
                    </AutocompletePrimitive.Item>
                  )
                }
              </AutocompletePrimitive.List>
            </AutocompletePrimitive.Popup>
          </AutocompletePrimitive.Positioner>
        </AutocompletePrimitive.Portal>
      </AutocompletePrimitive.Root>
    )
  },
)
Autocomplete.displayName = "Autocomplete"

export { Autocomplete }
export type { Suggestion, SuggestState } from "@/components/ui/autocomplete-core"
