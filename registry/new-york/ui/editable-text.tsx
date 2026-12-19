"use client"

import * as React from "react"

import {
  afterRefusal,
  editKey,
  editLanguageOf,
  planCommit,
  refusalReason,
  startsEdit,
  type EditLanguage,
} from "@/components/ui/edit-core"
import { Input } from "@/components/ui/input"
import { usePropertyField } from "@/components/ui/property-list"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toaster"
import { cn } from "@/lib/utils"

// EditableText (wave 4, roadmap spec 13, D-97 proposed): a text a person changes where it shows, such
// as a record's title or its next step. Kaleb, undo: "Apply now, 8s Annuler toast (Recommended)".
// - At rest the value is a button drawn as its text (inside the <h1> for a title), with the ghost
//   hover tone. A click, Enter or F2 edits: an Input (a Textarea when multiline) in the same type
//   size, its text selected.
// - Enter saves (multiline: Ctrl or Cmd+Enter; Enter is a new line) and the focus returns to the
//   value; Tab saves on the blur and moves on; Escape puts the value back and returns the focus. An
//   unchanged value saves nothing. An empty required value stays in edit, aria-invalid, its message
//   under it; a blur keeps the text. The keys and the commit live in edit-core.ts, with no React.
// - validate(next) checks a changed value before it saves (a figure the page cannot read): its message
//   keeps the field open, aria-invalid, the message under it, as an empty required one does, and the
//   typing stays. inputMode passes to the field ("decimal" for a figure). Under 768px the field's text
//   is at least 16px, so iOS does not zoom it (D-43); a title's larger size stays.
// - onCommit(next, previous) may return a promise: the new value shows at once, with a Spinner and
//   aria-busy until it settles (ban 15). A refusal puts the old value back, calls toast.error with
//   the reason and moves the focus to the value. undo={{ label }} fires toast.undo(label(next), () =>
//   onCommit(previous, next)) once a change saved: Annuler for 8s, Ctrl or Cmd+Z after.
// - The page keeps the value (controlled): it changes `value` once the change saved, or at once.
// - editValue is the text the field starts with when it differs from the one shown (Δ-286): a figure
//   shown rounded ("0,04 $") starts as the exact one ("0,035"). An edit left as it started saves
//   nothing, onCommit gets editValue as the previous text, and a refusal puts back the text shown.
// - Names: the value button is named by the property's label and the value (aria-labelledby), with a
//   hidden hint, "Entrée pour modifier" (aria-describedby); the field is labelled by the label. Inside
//   a Property the label is its <dt>; elsewhere pass `label`. Inside a heading pass labelAs="hint":
//   the button is named by the value alone and the label joins the hint, so the heading reads the
//   record's name alone (Kaleb, question 124, option b).
// - Not in core: it fires toasts (sonner).
//
//   <h1 className="ud-h1"><EditableText label="Titre" labelAs="hint" value={job.title} required onCommit={saveTitle} undo={{ label: (next) => `Titre : ${next}` }} /></h1>
//   <Property label="Prochaine étape"><EditableText value={job.next} placeholder="Ajouter une étape" onCommit={saveNext} /></Property>

export interface EditableTextWords {
  /** The hidden hint on the value. */
  hint: string
  /** The hidden hint on the field, one line and several. */
  editHint: string
  editHintMultiline: string
  /** Under an empty required field. */
  required: string
  /** Said while the change saves. */
  saving: string
  /** The error toast's title when the page refuses the change. */
  refused: (label: string) => string
  /** What an empty value says when no placeholder is given. */
  empty: string
}

export const EDITABLE_TEXT_WORDS: Record<EditLanguage, EditableTextWords> = {
  fr: {
    hint: "Entrée pour modifier",
    editHint: "Entrée pour enregistrer, Échap pour annuler",
    editHintMultiline: "Ctrl+Entrée pour enregistrer, Échap pour annuler",
    required: "Ce champ ne peut pas rester vide.",
    saving: "Enregistrement",
    refused: (label) => `${label} : non enregistré`,
    empty: "Ajouter",
  },
  en: {
    hint: "Press Enter to edit",
    editHint: "Enter to save, Escape to cancel",
    editHintMultiline: "Ctrl+Enter to save, Escape to cancel",
    required: "This field cannot be empty.",
    saving: "Saving",
    refused: (label) => `${label}: not saved`,
    empty: "Add",
  },
}

export interface EditableTextProps {
  /** The saved value: the page keeps it. */
  value: string
  /**
   * The text the field starts with, when it differs from the one shown (Δ-286): a figure shown
   * rounded, "0,04 $", starts as the exact one, "0,035". Left as it started, nothing saves; a change
   * reaches onCommit with this text as the previous one. `value` by default.
   */
  editValue?: string
  /** Saves a change. Return a promise to show the wait; a rejection is a refusal, its message the reason. */
  onCommit: (next: string, previous: string) => void | Promise<unknown>
  /** The property's name, when it is not inside a Property. */
  label?: string
  /**
   * Where the label goes on the value button: "name" (the default) names it "Titre Staff kit";
   * "hint" names it by the value alone and says the label in its hint, for a value inside a
   * heading, so the heading reads the record's name alone (Kaleb, question 124, option b).
   */
  labelAs?: "name" | "hint"
  /** Several lines: a Textarea; Ctrl or Cmd+Enter saves. */
  multiline?: boolean
  /** An empty value may not save. */
  required?: boolean
  /**
   * The page's own check of a changed value, before it saves: a message keeps the field open and
   * marked, with that message under it; null lets it save.
   */
  validate?: (next: string) => string | null | undefined
  /** The field's inputmode: "decimal" for a figure, so a phone shows its number keys. */
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]
  /** What an empty value says, naming its action ("Ajouter une étape"). Never a dash. */
  placeholder?: string
  /** Offers Annuler for 8s once a change saved; the title names the change. */
  undo?: { label: (next: string, previous: string) => string }
  disabled?: boolean
  /**
   * Starts in edit, such as a new record's title; the field takes the focus only when a person
   * starts an edit, so a page that wants it there focuses it.
   */
  defaultEditing?: boolean
  /** The textarea's rows when multiline. */
  rows?: number
  maxLength?: number
  lang?: EditLanguage
  words?: Partial<EditableTextWords>
  /** The value button's classes. */
  className?: string
  /** The field's classes. */
  inputClassName?: string
  id?: string
  "data-testid"?: string
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

const isThenable = (value: unknown): value is Promise<unknown> =>
  typeof value === "object" && value !== null && typeof (value as Promise<unknown>).then === "function"

// The value and the field share one box, so the text does not move when it turns into a field: the
// same inline padding, pulled back by a negative margin so the text lines up with what is around it.
// The value may be 1rem wider than its container, the two margins: capped at 100%, a title sized by
// its own text wrapped one word early (wave 4 slice 5, Δ-213).
// The 1px border is inside the 8px: 7px of padding, so the words sit on the column's start as a ghost
// Picker's do, not 1px right of them (v5.2.0, the property list's 1px).
const box = "-mx-2 rounded-[var(--radius)] border border-transparent px-[calc(0.5rem-1px)]"

const EditableText = React.forwardRef<HTMLButtonElement, EditableTextProps>(
  (
    {
      className,
      defaultEditing = false,
      disabled = false,
      editValue,
      inputClassName,
      inputMode,
      label: labelProp,
      labelAs = "name",
      lang,
      maxLength,
      multiline = false,
      onCommit,
      placeholder,
      required = false,
      rows,
      undo,
      validate,
      value,
      words: wordProps,
      ...props
    },
    ref,
  ) => {
    const field = usePropertyField()
    const id = React.useId()
    const labelId = field?.labelId ?? `${id}-label`
    const label = field?.label ?? labelProp ?? ""
    const valueId = `${id}-value`
    const hintId = `${id}-hint`
    const errorId = `${id}-error`

    const button = React.useRef<HTMLButtonElement | null>(null)
    const setRefs = React.useCallback(
      (node: HTMLButtonElement | null) => {
        button.current = node
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      },
      [ref],
    )
    const input = React.useRef<HTMLInputElement & HTMLTextAreaElement>(null)
    const [language, setLanguage] = React.useState<EditLanguage>(lang ?? "fr")
    useIsomorphicLayoutEffect(() => setLanguage(lang ?? editLanguageOf(button.current ?? input.current)), [lang])
    const words = { ...EDITABLE_TEXT_WORDS[language], ...wordProps }

    const [editing, setEditing] = React.useState(defaultEditing)
    const editingRef = React.useRef(defaultEditing)
    const [draft, setDraft] = React.useState(defaultEditing ? (editValue ?? value) : "")
    // The text the field started with: an edit left as it is saves nothing (Δ-286).
    const startedFrom = React.useRef(editValue ?? value)
    // True for an empty required value (words.required), or the message validate gave.
    const [invalid, setInvalid] = React.useState<boolean | string>(false)
    // The change not yet saved, shown at once; cleared when the page's value moves or on a refusal.
    const [optimistic, setOptimistic] = React.useState<string | null>(null)
    const [pending, setPending] = React.useState(false)
    const returnFocus = React.useRef(false)
    const takeFocus = React.useRef(false)
    const alive = React.useRef(true)
    React.useEffect(() => {
      alive.current = true
      return () => {
        alive.current = false
      }
    }, [])
    React.useEffect(() => setOptimistic(null), [value, editValue])

    const shown = optimistic ?? value
    const blank = shown.trim() === ""

    const setMode = (next: boolean) => {
      editingRef.current = next
      setEditing(next)
    }

    const start = () => {
      if (disabled || pending || editingRef.current) return
      // A change shown before the page's value moved starts as typed; else the field's own text.
      const from = optimistic ?? editValue ?? value
      startedFrom.current = from
      setDraft(from)
      setInvalid(false)
      takeFocus.current = true
      setMode(true)
    }

    // The field takes the focus with its text selected; at rest the value takes it back when asked.
    useIsomorphicLayoutEffect(() => {
      if (editing) {
        if (!takeFocus.current) return
        takeFocus.current = false
        input.current?.focus()
        input.current?.select()
      } else if (returnFocus.current) {
        returnFocus.current = false
        button.current?.focus()
      }
    }, [editing])

    const refuse = (error: unknown, previous: string) => {
      if (!alive.current) return
      // The value the person saw before the edit, even where the page had moved its own already.
      const back = afterRefusal(previous)
      setOptimistic(back.shown === value ? null : back.shown)
      setPending(false)
      toast.error(words.refused(label), { description: refusalReason(error), from: button.current })
      button.current?.focus()
    }

    const saved = (next: string, previous: string) => {
      if (!alive.current) return
      setPending(false)
      if (undo) {
        toast.undo(
          undo.label(next, previous),
          async () => {
            await onCommit(previous, next)
          },
          { from: button.current },
        )
      }
    }

    const commit = (how: "key" | "blur") => {
      if (!editingRef.current) return
      // What showed comes back on a refusal; what the field started with is the change's previous text.
      const before = shown
      const previous = editValue === undefined ? before : startedFrom.current
      const plan = planCommit(draft, previous, { multiline, required })
      if (plan.kind === "invalid") {
        setInvalid(true)
        return
      }
      const refused = plan.kind === "save" ? validate?.(plan.next) : null
      if (refused) {
        setInvalid(refused)
        return
      }
      setInvalid(false)
      returnFocus.current = how === "key"
      setMode(false)
      if (plan.kind === "unchanged") return
      const { next } = plan
      setOptimistic(next)
      let result: unknown
      try {
        result = onCommit(next, previous)
      } catch (error) {
        refuse(error, before)
        return
      }
      if (isThenable(result)) {
        setPending(true)
        result.then(
          () => saved(next, previous),
          (error: unknown) => refuse(error, before),
        )
      } else saved(next, previous)
    }

    const cancel = () => {
      setInvalid(false)
      returnFocus.current = true
      setMode(false)
    }

    if (editing) {
      const Field = (multiline ? Textarea : Input) as React.ElementType
      return (
        <span data-slot="editable-text-field" className={cn("grid min-w-0 gap-1", field ? "w-full" : "w-auto max-w-full")}>
          <Field
            ref={input}
            id={props.id}
            data-slot="editable-text-control"
            value={draft}
            rows={multiline ? (rows ?? 3) : undefined}
            maxLength={maxLength}
            inputMode={inputMode}
            // Inside a Property its <dt> names the field; alone, the label does.
            aria-labelledby={field ? labelId : undefined}
            aria-label={field ? undefined : label || undefined}
            aria-describedby={invalid ? `${errorId} ${hintId}` : hintId}
            aria-invalid={invalid ? true : undefined}
            aria-required={required || undefined}
            onChange={(event: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => {
              setDraft(event.target.value)
              if (invalid) setInvalid(false)
            }}
            onKeyDown={(event: React.KeyboardEvent<HTMLInputElement & HTMLTextAreaElement>) => {
              const action = editKey(event.nativeEvent, multiline)
              if (action === "save") {
                event.preventDefault()
                event.stopPropagation()
                commit("key")
              } else if (action === "cancel") {
                event.preventDefault()
                event.stopPropagation()
                cancel()
              }
              // Tab: the browser moves the focus, and the blur saves.
            }}
            onBlur={() => commit("blur")}
            className={cn(
              box,
              "h-auto min-h-[var(--control-height)] w-full border-[var(--input)] py-1 text-[length:inherit] leading-[inherit] [font-family:inherit] [font-weight:inherit] max-md:[font-size:max(1rem,1em)] md:text-[length:inherit] md:leading-[inherit]",
              multiline && "[field-sizing:content]",
              inputClassName,
            )}
          />
          {invalid ? (
            <span
              id={errorId}
              data-slot="editable-text-error"
              className="text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] [font-weight:var(--fw-regular,400)] text-[var(--tone-danger-foreground)]"
            >
              {typeof invalid === "string" ? invalid : words.required}
            </span>
          ) : null}
          <span id={hintId} hidden>
            {multiline ? words.editHintMultiline : words.editHint}
          </span>
        </span>
      )
    }

    return (
      <>
        <button
          ref={setRefs}
          type="button"
          data-slot="editable-text"
          data-testid={props["data-testid"]}
          id={props.id}
          data-pending={pending || undefined}
          data-empty={blank || undefined}
          aria-labelledby={labelAs === "hint" ? valueId : `${labelId} ${valueId}`}
          aria-describedby={labelAs === "hint" ? `${labelId} ${hintId}` : hintId}
          aria-busy={pending || undefined}
          disabled={disabled}
          onClick={start}
          onKeyDown={(event) => {
            // Enter clicks the button by itself; F2 is the spreadsheet's key for the same.
            if (event.key === "F2" && startsEdit(event.nativeEvent)) {
              event.preventDefault()
              start()
            }
          }}
          className={cn(
            box,
            "min-h-[var(--control-height)] max-w-[calc(100%+1rem)] cursor-pointer items-center gap-2 text-left [font:inherit] text-[var(--foreground)] transition-[background-color] duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:bg-[var(--interactive-hover)] active:bg-[var(--interactive-pressed)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:bg-transparent disabled:text-[var(--interactive-disabled-foreground)] aria-busy:cursor-progress",
            field ? "flex w-full" : "inline-flex",
            className,
          )}
        >
          <span
            id={valueId}
            className={cn("min-w-0 [overflow-wrap:anywhere]", multiline && "whitespace-pre-wrap", blank && "text-[var(--muted-foreground)]")}
          >
            {blank ? (placeholder ?? words.empty) : shown}
          </span>
          {pending ? <Spinner size="sm" className="shrink-0 text-[var(--muted-foreground)]" /> : null}
        </button>
        <span id={hintId} hidden>
          {words.hint}
        </span>
        {field ? null : (
          <span id={labelId} hidden>
            {label}
          </span>
        )}
        {pending ? (
          <span role="status" className="sr-only">
            {words.saving}
          </span>
        ) : null}
      </>
    )
  },
)
EditableText.displayName = "EditableText"

export { EditableText }
