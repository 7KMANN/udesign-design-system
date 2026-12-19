"use client"

import * as React from "react"

import { editKey, editLanguageOf, refusalReason, type EditLanguage } from "@/components/ui/edit-core"
import { figureDraft, parseNumber, roundTo } from "@/components/ui/grid-core"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

// CommittedInput (v5.1.0, committed-field, Δ-267 proposed): an always-open field that saves on blur
// or Enter, never while typing, and only when the value changed. GlobalVision wrote it 14 times
// (DS-GAP: committed-input) and the status page once; EditableText (click to edit) and EditGrid (lines)
// commit on blur, but no always-open field did.
// - Keys (edit-core.ts editKey): Enter saves and keeps the focus; Escape puts the value back (and
//   lets the Escape through when there is nothing to put back, so a dialog still closes); Tab saves on
//   the blur it causes and moves on. A key an input method is composing is the method's.
// - Figures (kind "number" or "money"): type="text", inputMode="decimal". The field starts with the
//   exact figure (grid-core.ts figureDraft): money at least at its decimals ("12,50", "0,035"), a
//   number as it is. A typed figure reads in either language once a leading or trailing "$" and the
//   spaces come off ("12.50", "1 234,567", "$12.50"); money rounds to its decimals as a person does
//   (1,005 to 1,01); empty commits null. A figure equal to the value commits nothing ("12,5" against
//   12.5). One it cannot read keeps the text, aria-invalid, and says words.invalid under the field.
// - onCommit may return a promise: aria-busy, the field read only, and a Spinner at its end, in room
//   the field always keeps, so nothing moves. A rejection puts the value back and the line under the
//   field says refusalReason(error) ?? words.refused, as an alert.
// - onCommit may return, or resolve to, the value the page kept (v5.2.0, Q-14, Δ-314 proposed): a figure
//   clamped to a range, rounded or made whole, a text trimmed or set in capitals. The field then shows
//   that value, even when it equals the saved one and the page's value never moves. Only the field's
//   own kind counts: a string for text, a finite number or null for a figure; anything else (undefined,
//   a response object) leaves the committed value showing, as before.
// - The page keeps the value (controlled). The saved value shows until `value` moves; while not
//   focused, the field follows a new `value`; while focused, the person's typing stays, and a field
//   left untouched never saves (not even when the value moved under it).
// - In core: it imports only core parts and grid-core.ts, which has no imports of its own.
//
//   <Field><FieldLabel htmlFor="cost">Coût unitaire</FieldLabel>
//     <CommittedInput id="cost" kind="money" decimals={3} value={cost} onCommit={save} /></Field>

export interface CommittedInputWords {
  /** Under a figure the field cannot read. */
  invalid: string
  /** Under the field when the page refused the change and gave no reason. */
  refused: string
}

export const COMMITTED_INPUT_WORDS: Record<EditLanguage, CommittedInputWords> = {
  fr: { invalid: "Entrez un nombre.", refused: "La modification n'a pas été enregistrée." },
  en: { invalid: "Enter a number.", refused: "The change was not saved." },
}

interface CommittedBase extends Omit<React.ComponentPropsWithoutRef<typeof Input>, "value" | "defaultValue" | "onChange" | "type"> {
  /** The words' and the figures' language; the nearest lang by default, French unless it is English. */
  lang?: EditLanguage
  words?: Partial<CommittedInputWords>
}

export interface CommittedTextProps extends CommittedBase {
  kind?: "text"
  /** The saved value: the page keeps it. */
  value: string
  /**
   * Saves a change (trimmed). Return a promise to show the wait; a rejection is a refusal, its message the
   * reason. Return, or resolve to, the text the page kept and the field shows it (Q-14).
   */
  onCommit: (value: string) => void | string | Promise<unknown>
}

export interface CommittedFigureProps extends CommittedBase {
  kind: "number" | "money"
  /** The saved figure, null when empty: the page keeps it. */
  value: number | null
  /** Money's decimals, 2 by default; 3 for a unit cost (0,035 $). */
  decimals?: 2 | 3
  /**
   * Saves a changed figure (money rounded to its decimals), null when emptied. Return, or resolve to, the
   * figure the page kept (clamped, rounded, made whole; null for empty) and the field shows it (Q-14).
   */
  onCommit: (value: number | null) => void | number | null | Promise<unknown>
}

export type CommittedInputProps = CommittedTextProps | CommittedFigureProps

type Value = string | number | null

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

const isThenable = (value: unknown): value is Promise<unknown> =>
  typeof value === "object" && value !== null && typeof (value as Promise<unknown>).then === "function"

// A dollar sign typed before or after the figure, with the spaces around it.
const DOLLAR_ENDS = /^[\s\u00a0\u202f]*\$|\$[\s\u00a0\u202f]*$/g

const CommittedInput = React.forwardRef<HTMLInputElement, CommittedInputProps>((props, ref) => {
  const {
    kind = "text",
    value,
    onCommit,
    lang,
    words: wordProps,
    className,
    onBlur,
    onFocus,
    onKeyDown,
    readOnly,
    inputMode,
    "aria-describedby": describedBy,
    "aria-invalid": ariaInvalid,
    ...rest
  } = props
  const { decimals: decimalsProp, ...inputProps } = rest as typeof rest & { decimals?: 2 | 3 }
  const figure = kind === "number" || kind === "money"
  const decimals = kind === "money" ? (decimalsProp ?? 2) : 0

  const input = React.useRef<HTMLInputElement | null>(null)
  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      input.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  const [language, setLanguage] = React.useState<EditLanguage>(lang ?? "fr")
  useIsomorphicLayoutEffect(() => setLanguage(lang ?? editLanguageOf(input.current)), [lang])
  const words = { ...COMMITTED_INPUT_WORDS[language], ...wordProps }

  const draftOf = (from: Value | undefined): string => {
    if (from === null || from === undefined) return ""
    return figure && typeof from === "number" ? figureDraft(from, language, decimals) : String(from)
  }

  // The change that saved or is saving, shown until the page's value moves (or a refusal drops it).
  const [held, setHeld] = React.useState<{ value: Value } | null>(null)
  const [seen, setSeen] = React.useState<Value>(value)
  if (!Object.is(seen, value)) {
    setSeen(value)
    setHeld(null)
  }
  const current: Value = held ? held.value : value
  const shown = draftOf(current)

  const [draft, setDraft] = React.useState(shown)
  // The text the field last showed of the value: a draft still equal to it was not typed, so it never
  // saves (not even when the value moved under the focus); it just shows the value again.
  const [synced, setSynced] = React.useState(shown)
  const [focused, setFocused] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  // A figure the field cannot read (its text stays), or why the page refused the change.
  const [error, setError] = React.useState<{ kind: "invalid" } | { kind: "refused"; reason: string } | null>(null)
  // While not focused the field follows the value, unless its text was typed: a figure it could not
  // read keeps its text, and so does a text a page typed into it before it read its language.
  if (shown !== synced && !focused && draft === synced && error?.kind !== "invalid") {
    setSynced(shown)
    setDraft(shown)
  }
  const alive = React.useRef(true)
  React.useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const show = (text: string) => {
    setDraft(text)
    setSynced(text)
  }

  /** The draft as the field's value, or "invalid" when a figure cannot be read. */
  const read = (text: string): Value | "invalid" => {
    if (!figure) return text.trim()
    const bare = text.replace(DOLLAR_ENDS, "").trim()
    if (bare === "") return null
    const parsed = parseNumber(bare, language)
    if (parsed === null) return "invalid"
    return kind === "money" ? roundTo(parsed, decimals) : parsed
  }

  const commit = () => {
    if (pending) return
    if (draft === synced) {
      setError(null)
      show(shown)
      return
    }
    const next = read(draft)
    if (next === "invalid") {
      setError({ kind: "invalid" })
      return
    }
    const previous = current
    setError(null)
    if (figure ? next === (previous ?? null) : next === String(previous ?? "").trim()) {
      // Nothing changed: the field shows the value as it is written ("12.50" back to "12,50").
      show(shown)
      return
    }
    setHeld({ value: next })
    show(draftOf(next))
    const refuse = (reason: unknown) => {
      if (!alive.current) return
      setPending(false)
      setHeld(null)
      show(draftOf(previous))
      setError({ kind: "refused", reason: refusalReason(reason) ?? words.refused })
    }
    // The value the page kept, when it hands one back of the field's own kind (Q-14).
    const keep = (kept: unknown) => {
      const ofKind = figure ? kept === null || (typeof kept === "number" && Number.isFinite(kept)) : typeof kept === "string"
      if (!ofKind) return
      setHeld({ value: kept as Value })
      show(draftOf(kept as Value))
    }
    let result: unknown
    try {
      result = (onCommit as (value: Value) => unknown)(next)
    } catch (reason) {
      refuse(reason)
      return
    }
    if (isThenable(result)) {
      setPending(true)
      result.then((kept) => {
        if (!alive.current) return
        setPending(false)
        keep(kept)
      }, refuse)
    } else {
      keep(result)
    }
  }

  const id = React.useId()
  const errorId = `${id}-error`
  const invalid = error?.kind === "invalid"
  const describe = [describedBy, error ? errorId : null].filter(Boolean).join(" ") || undefined

  return (
    <div data-slot="committed-input" data-pending={pending || undefined} className="grid w-full min-w-0 gap-1">
      <div className="relative flex min-w-0 items-center">
        <Input
          ref={setRefs}
          data-slot="committed-input-control"
          {...inputProps}
          type="text"
          inputMode={figure ? "decimal" : inputMode}
          value={draft}
          readOnly={readOnly || pending}
          aria-busy={pending || undefined}
          aria-invalid={invalid ? true : ariaInvalid}
          aria-describedby={describe}
          onChange={(event) => {
            setDraft(event.target.value)
            if (error) setError(null)
          }}
          onFocus={(event) => {
            setFocused(true)
            onFocus?.(event)
          }}
          onBlur={(event) => {
            setFocused(false)
            commit()
            onBlur?.(event)
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event)
            if (event.defaultPrevented) return
            const action = editKey(event.nativeEvent)
            if (action === "save") {
              // The field saves itself: Enter does not also submit its form.
              event.preventDefault()
              commit()
            } else if (action === "cancel" && !pending && (draft !== shown || error)) {
              // Something to put back: this Escape is the field's. Otherwise it goes on (a dialog closes).
              event.preventDefault()
              event.stopPropagation()
              setError(null)
              show(shown)
            }
          }}
          className={cn(
            // The Spinner's room at the end is always kept, so the text never moves when it shows.
            "pe-[calc(var(--field-padding-x,0.75rem)+1.25rem)] aria-busy:cursor-progress",
            figure && "[font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)]",
            className,
          )}
        />
        {pending ? <Spinner size="sm" className="pointer-events-none absolute end-[var(--field-padding-x,0.75rem)] text-[var(--muted-foreground)]" /> : null}
      </div>
      {error ? (
        <p
          id={errorId}
          data-slot="committed-input-error"
          role="alert"
          className="text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--tone-danger-foreground)]"
        >
          {error.kind === "invalid" ? words.invalid : error.reason}
        </p>
      ) : null}
    </div>
  )
})
CommittedInput.displayName = "CommittedInput"

export { CommittedInput }
