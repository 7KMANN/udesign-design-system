"use client"

import * as React from "react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

// Search (wave 3, W3-19, D-95 proposed): one field that finds within a list or a catalog, the React
// twin of ud-search (D-74). It renders the static twin's classes, so the two read one stylesheet:
//
//   <form class="ud-search" role="search" aria-label="Jobs">
//     <input class="ud-input" type="search" aria-label="Search jobs" placeholder="Search jobs">
//     <button class="ud-search-clear" type="button" aria-label="Clear search"></button>
//   </form>
//
// - The magnifier leads (the wrapper's ::before); the field keeps Input's height, border and ring.
// - The clear button shows while the field holds text; a press empties the field and keeps the focus
//   in it. Escape empties it too, and only then stops there: with the field empty, Escape goes on to
//   the page (a peek, the ticks).
// - Every change applies as the person types (onValueChange); Enter calls onSubmit, never a reload.
// - A role="search" form is a landmark: give each one on a page its own name (landmark).
// - Words follow <html lang> (French unless it starts with "en"); each is also a prop.
//
//   <Search label="Search jobs" value={q} onValueChange={setQ} />

export interface SearchWords {
  /** The clear button's name: "Effacer la recherche". */
  clear: string
}

export const SEARCH_WORDS: Record<"fr" | "en", SearchWords> = {
  fr: { clear: "Effacer la recherche" },
  en: { clear: "Clear search" },
}

/** The words for the page's language: English when <html lang> starts with "en". */
export function searchWords(words?: Partial<SearchWords>): SearchWords {
  const language = typeof document !== "undefined" && /^en/i.test(document.documentElement.lang) ? "en" : "fr"
  return { ...SEARCH_WORDS[language], ...words }
}

export interface SearchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "onSubmit" | "type" | "size"> {
  /** The field's name, read by a screen reader; also its placeholder unless one is given. */
  label: string
  /** The landmark's name, when the page has more than one search or the field's name says too little. */
  landmark?: string
  value?: string
  defaultValue?: string
  /** Every keystroke, the clear button and Escape. */
  onValueChange?: (value: string) => void
  /** Enter. The form never reloads the page. */
  onSubmit?: (value: string) => void
  words?: Partial<SearchWords>
  /** The form's classes; className goes to the field. */
  formClassName?: string
}

const Search = React.forwardRef<HTMLInputElement, SearchProps>(
  ({ className, defaultValue, disabled, formClassName, label, landmark, onKeyDown, onSubmit, onValueChange, placeholder, value: valueProp, words: wordProps, ...props }, ref) => {
    const words = searchWords(wordProps)
    const [inner, setInner] = React.useState(defaultValue ?? "")
    const value = valueProp ?? inner
    const input = React.useRef<HTMLInputElement | null>(null)
    const setRefs = React.useCallback(
      (node: HTMLInputElement | null) => {
        input.current = node
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      },
      [ref],
    )
    const change = (next: string) => {
      if (valueProp === undefined) setInner(next)
      onValueChange?.(next)
    }
    return (
      <form
        data-slot="search"
        className={cn("ud-search", formClassName)}
        role="search"
        aria-label={landmark ?? label}
        action=""
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit?.(value)
        }}
      >
        <Input
          ref={setRefs}
          data-slot="search-input"
          type="search"
          aria-label={label}
          placeholder={placeholder ?? label}
          value={value}
          disabled={disabled}
          onChange={(event) => change(event.target.value)}
          onKeyDown={(event) => {
            onKeyDown?.(event)
            if (event.defaultPrevented) return
            // Escape empties a field that holds text and stops there; an empty one lets the page have it.
            if (event.key === "Escape" && value !== "") {
              event.preventDefault()
              event.stopPropagation()
              change("")
            }
          }}
          className={cn("ud-input", className)}
          {...props}
        />
        {value !== "" && !disabled ? (
          <button
            type="button"
            data-slot="search-clear"
            className="ud-search-clear"
            aria-label={words.clear}
            // Empty, as the static twin: the stylesheet draws lucide's x as a mask.
            onClick={() => {
              change("")
              input.current?.focus()
            }}
          />
        ) : null}
      </form>
    )
  },
)
Search.displayName = "Search"

export { Search }
