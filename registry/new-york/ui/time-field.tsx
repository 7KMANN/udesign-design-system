"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { Check, Clock } from "lucide-react"

import { cn } from "@/lib/utils"
import { comboboxItemClasses, comboboxSurfaceClasses, tapSelects } from "@/components/ui/combobox"
import { dateLanguageOf, formatTime, parseTime, timeSteps, type DateLanguage, type PlainTime } from "@/components/ui/date-core"
import { type OverlayContainer, isolateEvent, useEscapeGuard, useHostContainer, useMergedRefs, usePortalAnchor, useRegionAttributes } from "@/components/ui/use-overlay"

// TimeField (wave 4, W4-18, D-100 proposed): a time typed as people write it, with a list of steps
// to pick from. Not in core: it adds Base UI. It replaces GlobalVision's time-picker.tsx (two scroll
// columns); it does not copy it.
//
//   <TimeField aria-label="Heure de début" value={start} onValueChange={setStart} />
//   <TimeField aria-label="Rappel" value={job.remindAt} seconds min="07:00" max="18:00" trigger="ghost" />
//
// - It reads "14:30", "14h30", "14 h 30", "1430", "14", "2:30 pm", "midi" (date-core parseTime) and
//   shows "14 h 30" in French, "2:30 p.m." in English.
// - ArrowDown or a press on the field opens a list of steps (step, 15 minutes by default, from min to
//   max), highlighted and scrolled to the step nearest the typed or saved time.
// - Enter picks the step the arrows or the pointer moved to, else the typed time. Escape puts the
//   saved time back. Leaving the field saves a time it reads; one it cannot read, or out of range,
//   keeps the text, sets aria-invalid and says "Heure non reconnue" under the field.
// - The value is "HH:mm" or null; seconds writes "HH:mm:00", GlobalVision's shape.
// - trigger "field" (a form, the default) or "ghost" (a property column). Under 768px the list opens
//   under the field as above, never in a drawer: the field and its keyboard stay in view.
// - Built on Base UI's Combobox (the engine Autocomplete wraps), not Autocomplete: the list opens on the
//   nearest step only through the combobox's selected item (Δ-204). The check marks the saved step.

export interface TimeFieldWords {
  /** Under the field when the text is not a time. */
  unknown: string
  /** Under the field when the time is outside min and max. */
  outOfRange: (min: string, max: string) => string
  /** The list's name. */
  list: string
}

export const TIME_FIELD_WORDS: Record<DateLanguage, TimeFieldWords> = {
  fr: {
    unknown: "Heure non reconnue",
    outOfRange: (min, max) => `Entre ${min} et ${max}`,
    list: "Heures",
  },
  en: {
    unknown: "Time not recognized",
    outOfRange: (min, max) => `Between ${min} and ${max}`,
    list: "Times",
  },
}

export interface TimeFieldProps {
  /** "HH:mm" (or "HH:mm:00") or null. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /** Minutes between the list's steps. 15 by default. */
  step?: number
  /** The first time allowed, "HH:mm". */
  min?: PlainTime
  /** The last time allowed, "HH:mm". */
  max?: PlainTime
  /** Write "HH:mm:00" (GlobalVision's shape). */
  seconds?: boolean
  /** Empty is not allowed: leaving it empty puts the saved time back. */
  required?: boolean
  /** Where the list opens while the field is empty. 09:00 by default. */
  defaultTime?: PlainTime
  trigger?: "field" | "ghost"
  disabled?: boolean
  placeholder?: string
  /** The words' language; by default the nearest lang, else <html lang>. */
  lang?: DateLanguage
  words?: Partial<TimeFieldWords>
  /** The list, open or shut: controlled. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Where the list portals, in place of the host it opens in or <body>. */
  container?: OverlayContainer
  /** With a <label for={id}>, or aria-label, or aria-labelledby: the field needs one of the three. */
  id?: string
  /** Adds a hidden input with the value, for a form. */
  name?: string
  className?: string
  inputClassName?: string
  contentClassName?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "data-testid"?: string
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect
const minutesOf = (time: PlainTime) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
const normal = (value: string | null | undefined): PlainTime | null => (value && /^\d{2}:\d{2}/.test(value) ? value.slice(0, 5) : null)

/** The step nearest a time; the earlier one on a tie. */
function nearestStep(steps: readonly PlainTime[], time: PlainTime | null): PlainTime | null {
  if (!steps.length || !time) return null
  const target = minutesOf(time)
  let best = steps[0]
  for (const step of steps) if (Math.abs(minutesOf(step) - target) < Math.abs(minutesOf(best) - target)) best = step
  return best
}

// The ghost look's 1px border is inside its 8px: 7px of padding, so its words sit on the column's
// start as a ghost Picker's do (v5.2.0, the property list's 1px).
const inputLooks = {
  field: "border border-[var(--input)] bg-[var(--background)] px-[var(--field-padding-x,0.75rem)] pr-8",
  ghost:
    "-mx-2 w-[calc(100%+1rem)] border border-transparent bg-transparent px-[calc(0.5rem-1px)] hover:bg-[var(--interactive-hover)] active:bg-[var(--interactive-pressed)] focus-visible:bg-[var(--background)]",
} as const

function TimeField(props: TimeFieldProps) {
  const {
    className,
    container,
    contentClassName,
    defaultTime = "09:00",
    disabled = false,
    inputClassName,
    lang,
    max = "23:59",
    min = "00:00",
    name,
    onOpenChange,
    onValueChange,
    placeholder,
    required = false,
    seconds = false,
    step = 15,
    trigger = "field",
    words: wordProps,
  } = props

  const rootNode = React.useRef<HTMLDivElement | null>(null)
  const [language, setLanguage] = React.useState<DateLanguage>(lang ?? "fr")
  useIsomorphicLayoutEffect(() => setLanguage(lang ?? dateLanguageOf(rootNode.current)), [lang])
  const words = { ...TIME_FIELD_WORDS[language], ...wordProps }

  const [inner, setInner] = React.useState<PlainTime | null>(() => normal(props.defaultValue))
  const controlled = props.value !== undefined
  const committed = controlled ? normal(props.value) : inner
  const shownText = committed ? formatTime(committed, language) : ""

  const [text, setText] = React.useState(shownText)
  const [invalid, setInvalid] = React.useState<null | "unknown" | "range">(null)
  const [openInner, setOpenInner] = React.useState(props.defaultOpen ?? false)
  const open = props.open ?? openInner
  const setOpen = (next: boolean) => {
    setOpenInner(next)
    onOpenChange?.(next)
  }
  const editing = React.useRef(false)
  // Enter picks the highlighted step only after the arrows or the pointer moved to it.
  const navigated = React.useRef(false)

  // The saved time shows in the field whenever it is not being typed in.
  React.useEffect(() => {
    if (!editing.current) {
      setText(shownText)
      setInvalid(null)
    }
  }, [shownText])

  const steps = React.useMemo(() => timeSteps(step, min, max), [step, min, max])
  const typedTime = parseTime(text)
  const nearest = nearestStep(steps, typedTime ?? committed ?? defaultTime)
  const inRange = (time: PlainTime) => time >= min && time <= max

  const emit = (time: PlainTime | null) => {
    setText(time ? formatTime(time, language) : "")
    setInvalid(null)
    editing.current = false
    if (time === committed) return
    if (!controlled) setInner(time)
    onValueChange?.(time && seconds ? `${time}:00` : time)
  }

  /** Saves what the field reads. False when it cannot: the text stays, marked invalid. */
  const commitText = (): boolean => {
    const typed = text.trim()
    if (!typed) {
      if (required) emit(committed)
      else emit(null)
      return true
    }
    const time = parseTime(typed)
    if (!time) {
      setInvalid("unknown")
      return false
    }
    if (!inRange(time)) {
      setInvalid("range")
      return false
    }
    emit(time)
    return true
  }

  const restore = () => {
    editing.current = false
    setText(shownText)
    setInvalid(null)
  }

  /**
   * Typing is the field's own, and it never opens the list; typing in an open list shuts it. A list
   * opened by typing highlighted nothing, so ArrowDown went to the first step and Enter saved it in
   * place of the typed time. The input's onChange keeps Base UI out of typing for the same reason:
   * Base UI marks a typed query, and a list it later opens then highlights nothing.
   */
  const typed = (next: string) => {
    editing.current = true
    navigated.current = false
    setInvalid(null)
    setText(next)
    if (open) setOpen(false)
  }

  const [anchor, anchorNode] = usePortalAnchor()
  const host = useHostContainer(anchorNode, container)
  const region = useRegionAttributes(anchorNode)
  const guardRef = useEscapeGuard<HTMLDivElement>()
  const popupNode = React.useRef<HTMLDivElement>(null)
  const popupRef = useMergedRefs(guardRef, popupNode)
  const ids = React.useId()
  const errorId = `${ids}-error`
  const describedBy = [props["aria-describedby"], invalid ? errorId : null].filter(Boolean).join(" ") || undefined

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement> & { preventBaseUIHandler?: () => void }) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      navigated.current = open
    } else if (event.key === "Enter") {
      if (open && navigated.current) return
      event.preventBaseUIHandler?.()
      event.preventDefault()
      if (commitText()) setOpen(false)
    } else if (event.key === "Escape") {
      restore()
      if (!open) event.preventBaseUIHandler?.()
    }
  }

  const Root = ComboboxPrimitive.Root as unknown as React.ComponentType<Record<string, unknown>>
  const error = invalid === "unknown" ? words.unknown : invalid === "range" ? words.outOfRange(formatTime(min, language), formatTime(max, language)) : null

  return (
    <Root
      items={steps}
      filteredItems={steps}
      value={nearest}
      onValueChange={(next: string | null, details: { reason?: string }) => {
        if (details.reason === "item-press" && next) emit(next)
      }}
      open={open}
      onOpenChange={(next: boolean, details: { reason?: string; cancel?: () => void }) => {
        // Typing never opens the list (see typed): ArrowDown or a press opens it, on the nearest step.
        if (next && details.reason === "input-change") {
          details.cancel?.()
          return
        }
        navigated.current = false
        setOpen(next)
      }}
      inputValue={text}
      onInputValueChange={(next: string, details: { reason?: string }) => {
        if (details.reason === "input-change" || details.reason === "input-paste") typed(next)
      }}
      onItemHighlighted={(_value: unknown, details: { reason?: string }) => {
        if (details.reason === "keyboard" || details.reason === "pointer") navigated.current = true
      }}
      itemToStringLabel={(v: string) => formatTime(v, language)}
      openOnInputClick
      disabled={disabled}
    >
      {anchor}
      <div ref={rootNode} data-slot="time-field" data-variant={trigger} className={cn("relative grid w-full gap-1", className)}>
        <ComboboxPrimitive.InputGroup data-slot="time-field-group" className="relative flex w-full items-center">
          <ComboboxPrimitive.Input
            data-slot="time-field-input"
            id={props.id}
            data-testid={props["data-testid"]}
            aria-label={props["aria-label"]}
            aria-labelledby={props["aria-labelledby"]}
            aria-describedby={describedBy}
            aria-invalid={invalid ? true : undefined}
            aria-required={required || undefined}
            placeholder={placeholder ?? formatTime(defaultTime, language)}
            disabled={disabled}
            autoComplete="off"
            spellCheck={false}
            onKeyDown={onKeyDown}
            onChange={(event: React.ChangeEvent<HTMLInputElement> & { preventBaseUIHandler?: () => void }) => {
              // During IME composition Base UI keeps its handler: it holds the composing text, and
              // the open it asks for is refused in onOpenChange.
              if ((event.nativeEvent as InputEvent).isComposing) return
              event.preventBaseUIHandler?.()
              typed(event.currentTarget.value)
            }}
            onFocus={() => {
              navigated.current = false
            }}
            onBlur={() => {
              if (editing.current || invalid) commitText()
            }}
            className={cn(
              "h-[var(--control-height)] min-h-[var(--touch-target-min)] w-full min-w-0 rounded-[var(--radius)] text-base text-[var(--foreground)] [font-variant-numeric:tabular-nums] transition-colors duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] placeholder:text-[var(--muted-foreground)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)] disabled:cursor-not-allowed disabled:bg-[var(--interactive-disabled)] disabled:text-[var(--interactive-disabled-foreground)] aria-[invalid=true]:border-[var(--tone-danger-foreground)] md:text-[length:var(--text-sm,0.875rem)] md:leading-[var(--text-sm-leading,1.25rem)]",
              inputLooks[trigger],
              inputClassName,
            )}
          />
          {trigger === "field" ? (
            <Clock aria-hidden="true" data-slot="time-field-icon" className="pointer-events-none absolute right-2.5 size-4 text-[var(--muted-foreground)]" />
          ) : null}
        </ComboboxPrimitive.InputGroup>
        {error ? (
          <p id={errorId} data-slot="time-field-error" className="m-0 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--tone-danger-foreground)]">
            {error}
          </p>
        ) : null}
        {name ? <input type="hidden" name={name} value={committed ? (seconds ? `${committed}:00` : committed) : ""} /> : null}
      </div>
      <ComboboxPrimitive.Portal container={host}>
        <ComboboxPrimitive.Positioner
          data-slot="time-field-positioner"
          positionMethod="fixed"
          side="bottom"
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className="z-[var(--z-popover,60)]"
          {...region}
        >
          <ComboboxPrimitive.Popup
            ref={popupRef}
            data-slot="time-field-content"
            onClick={isolateEvent()}
            onPointerDown={isolateEvent()}
            className={cn(comboboxSurfaceClasses, "w-[var(--anchor-width)] min-w-[9rem] max-w-[min(16rem,var(--available-width))]", contentClassName)}
          >
            <ComboboxPrimitive.List data-slot="time-field-list" aria-label={words.list} className="max-h-[min(15rem,var(--available-height))] min-h-0 overflow-y-auto overscroll-contain scroll-py-1">
              {steps.map((time) => (
                <ComboboxPrimitive.Item
                  key={time}
                  value={time}
                  data-slot="time-field-option"
                  className={cn(comboboxItemClasses, "[font-variant-numeric:tabular-nums]")}
                  onPointerDownCapture={tapSelects}
                >
                  <span className="min-w-0 flex-1 truncate">{formatTime(time, language)}</span>
                  <span aria-hidden="true" data-slot="time-field-mark" className="ml-auto flex size-4 shrink-0 items-center justify-center">
                    {time === committed ? <Check /> : null}
                  </span>
                </ComboboxPrimitive.Item>
              ))}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </Root>
  )
}
TimeField.displayName = "TimeField"

export { TimeField }
