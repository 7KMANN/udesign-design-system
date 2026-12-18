"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { enCA } from "date-fns/locale/en-CA"
import { frCA } from "date-fns/locale/fr-CA"
import { CalendarDays, ChevronLeft, ChevronRight, CircleAlert } from "lucide-react"
import { DayPicker, type Matcher } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { DUE_DATE_WORDS, DueDate } from "@/components/ui/due-date"
import { pickerTriggerBase, pickerTriggerLooks } from "@/components/ui/picker"
import {
  addDays,
  currentMinute,
  dateLanguageOf,
  dayInZone,
  dayParts,
  dueStatus,
  formatDay,
  formatDayLong,
  formatTime,
  instantAt,
  isDay,
  parseDay,
  subscribeMinute,
  timeInZone,
  toDay,
  todayIn,
  weekStart,
  type DateLanguage,
  type PlainDay,
  type PlainTime,
} from "@/components/ui/date-core"
import {
  type OverlayContainer,
  isolateEvent,
  overlayPhoneSheet,
  useEscapeGuard,
  useHostContainer,
  useMergedRefs,
  usePortalAnchor,
  useRegionAttributes,
} from "@/components/ui/use-overlay"

// DatePicker (wave 4, W4-17, roadmap spec 18, D-100 proposed), on react-day-picker 10 inside Base
// UI's Popover (D-76), with date-core's words. Not in core: it adds react-day-picker and the date-fns
// it brings (D-100 measured the cost).
//
//   <DatePicker label="Échéance" due value={job.due} onValueChange={saveDue} trigger="chip" />
//   <DatePicker kind="instant" timeZone="America/Toronto" defaultTime="09:00" value={job.startsAt} ... />
//
// - The value: kind="day" (the default) is "YYYY-MM-DD" or null; kind="instant" an ISO instant or
//   null, read in timeZone; a new instant takes defaultTime ("09:00"), a changed day keeps its time.
//   min and max ("YYYY-MM-DD"), disabled(day) for the days that cannot be chosen, required (no
//   Effacer). A boolean disabled disables the trigger.
// - The trigger wears the Picker's looks: chip (rows), ghost (a property column), field (forms).
//   It shows "Demain" or "ven. 19 déc."; with due, the DueDate words ("En retard · ven. 12 déc.");
//   empty, "Ajouter une échéance" (with due) or "Ajouter une date".
// - The popup, 280 wide: a field where a date is typed ("demain", "ven.", "19 déc.") with what it
//   reads on a live line under it ("vendredi 19 décembre 2026" or "Date non reconnue"); the presets
//   Aujourd'hui, Demain, Lundi prochain, Dans 1 semaine; the month, Monday first, cells
//   --control-height (32 on a mouse, 44 on touch and under 768px), today ringed and bold, the chosen
//   day on the selected role, never the accent; Effacer at the foot unless required.
// - Keys: in the field Enter takes the date and closes (a date it cannot read stays open) and
//   ArrowDown moves into the month. In the month the arrows move by day and by week, Page Up and Page
//   Down by month (Shift by year), Home and End to the week's ends, Enter or Space picks and closes.
//   Escape closes from anywhere and the focus goes back to the trigger. Tab: the field, the presets,
//   the month buttons, the month (one stop), Effacer.
// - Under 768px it opens as the Picker's phone form, a sheet on the bottom edge, and the focus goes
//   to the month's day, not the field, so the keyboard does not cover the month (Δ-203).
// - The change applies at once, as the Picker's: if onValueChange returns a promise that rejects, the
//   value goes back visibly. Modal, as the Picker (D-85): the press that closes it never lands on the
//   row under it.
// - Words follow the nearest lang (fr-CA, en-CA) and every word is a prop (words).

export interface DatePickerWords {
  /** The trigger, empty. */
  placeholder: string
  /** The popup's name. */
  dialog: string
  /** The typed field's name. */
  field: string
  /**
   * The live line before anything is typed: forms a person may type, after "Essayez :" ("Try:") so
   * the line reads as several things to type, not as one date (Kaleb, question 131, option b,
   * 2026-12-16).
   */
  hint: string
  /** The live line when the text is not a date. */
  unknown: string
  /** The live line when the date read cannot be chosen. */
  unavailable: (date: string) => string
  today: string
  tomorrow: string
  yesterday: string
  nextMonday: string
  inAWeek: string
  /** The presets' group. */
  presets: string
  clear: string
  previousMonth: string
  nextMonth: string
  /** The month buttons' group. */
  months: string
  /** Said after a day's name in the month: the day chosen, today. */
  selected: string
  todayMark: string
  /** A day and its time on the trigger. */
  at: (day: string, time: string) => string
  /** Between the label and the value in the trigger's name. */
  separator: string
  /** Said when a change was refused and the value went back. */
  reverted: string
  /** The trigger's name, empty. */
  none: string
}

export const DATE_PICKER_WORDS: Record<DateLanguage, DatePickerWords> = {
  fr: {
    placeholder: "Ajouter une date",
    dialog: "Choisir une date",
    field: "Saisir une date",
    // A no-break space before the colon, as French sets it, so the colon never starts a line.
    hint: "Essayez : demain, ven., 19 déc.",
    unknown: "Date non reconnue",
    unavailable: (date) => `${date} : date non permise`,
    today: "Aujourd'hui",
    tomorrow: "Demain",
    yesterday: "Hier",
    nextMonday: "Lundi prochain",
    inAWeek: "Dans 1 semaine",
    presets: "Raccourcis",
    clear: "Effacer",
    previousMonth: "Mois précédent",
    nextMonth: "Mois suivant",
    months: "Changer de mois",
    selected: "choisi",
    todayMark: "aujourd'hui",
    at: (day, time) => `${day}, ${time}`,
    separator: " :",
    reverted: "La date n'a pas été enregistrée.",
    none: "aucune",
  },
  en: {
    placeholder: "Add a date",
    dialog: "Choose a date",
    field: "Type a date",
    hint: "Try: tomorrow, fri, dec 19",
    unknown: "Date not recognized",
    unavailable: (date) => `${date}: not available`,
    today: "Today",
    tomorrow: "Tomorrow",
    yesterday: "Yesterday",
    nextMonday: "Next Monday",
    inAWeek: "In 1 week",
    presets: "Shortcuts",
    clear: "Clear",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    months: "Change month",
    selected: "chosen",
    todayMark: "today",
    at: (day, time) => `${day}, ${time}`,
    separator: ":",
    reverted: "The date was not saved.",
    none: "none",
  },
}

/** The words with due on: the trigger and the popup name the due date. */
const DUE_WORDS: Record<DateLanguage, Partial<DatePickerWords>> = {
  fr: { placeholder: "Ajouter une échéance", dialog: "Choisir une échéance" },
  en: { placeholder: "Add a due date", dialog: "Choose a due date" },
}

interface DatePickerCommon {
  /** What the date is for, in the trigger's name: "Échéance". The popup's name when dialog words are not given. */
  label?: string
  trigger?: "chip" | "ghost" | "field"
  /** The trigger shows the DueDate words: Bientôt, Aujourd'hui, En retard. */
  due?: boolean
  /**
   * With due, the DueDate's form: "row" says the word alone when there is one ("En retard"), "full"
   * the word and the date ("En retard · ven. 12 déc."). By default "row" on a chip, "full" otherwise;
   * a peek's chip passes "full", as the peek shows the date (Δ-195).
   */
  dueForm?: "row" | "full"
  /** With due: the work is finished, so no status. */
  done?: boolean
  /** The first day that can be chosen, "YYYY-MM-DD". */
  min?: PlainDay
  /** The last day that can be chosen, "YYYY-MM-DD". */
  max?: PlainDay
  /** true disables the trigger; a function, the days it returns true for. */
  disabled?: boolean | ((day: PlainDay) => boolean)
  /** No Effacer: a value is always set. */
  required?: boolean
  /** Today, "YYYY-MM-DD"; by default the day now in timeZone, or the page's zone. Pass it on a server. */
  today?: PlainDay
  /** The words' language; by default the nearest lang, else <html lang>. */
  lang?: DateLanguage
  words?: Partial<DatePickerWords>
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Called when a change was refused (its promise rejected), after the value went back. */
  onError?: (error: unknown) => void
  /** Where the popup portals, in place of the host it opens in or <body>. */
  container?: OverlayContainer
  className?: string
  contentClassName?: string
  id?: string
  "aria-describedby"?: string
  "data-testid"?: string
  /** false keeps the focus where it is when it opens (a showcase frame); the field, or the month on a phone, by default. */
  initialFocus?: false
}

export interface DatePickerDayProps extends DatePickerCommon {
  kind?: "day"
  /** "YYYY-MM-DD" or null. */
  value?: PlainDay | null
  defaultValue?: PlainDay | null
  onValueChange?: (value: PlainDay | null) => void | Promise<unknown>
  timeZone?: string
  defaultTime?: never
}

export interface DatePickerInstantProps extends DatePickerCommon {
  kind: "instant"
  /** An ISO instant or null. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void | Promise<unknown>
  /** The zone the day and the time are read in (IANA); the page's own by default. */
  timeZone?: string
  /** The time a new instant takes, "HH:mm". 09:00 by default. */
  defaultTime?: PlainTime
}

export type DatePickerProps = DatePickerDayProps | DatePickerInstantProps

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect
const stay = () => () => {}
const PHONE = "(max-width: 767.98px)"
/** Under 768px, read when the popup opens: the phone form takes the focus to the month. */
const isPhone = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(PHONE).matches

/** A plain day as a local Date at noon, the form react-day-picker reads; noon keeps it off a zone's edge. */
function localDate(day: PlainDay): Date {
  const parts = dayParts(day)!
  return new Date(parts.year, parts.month - 1, parts.day, 12)
}
/** A local Date's plain day. */
function plainOf(date: Date): PlainDay {
  return toDay(date.getFullYear(), date.getMonth() + 1, date.getDate())!
}

/** A day's short words against today: Aujourd'hui, Demain, Hier, else "ven. 19 déc.". */
function dayWords(day: PlainDay, today: PlainDay, lang: DateLanguage, words: DatePickerWords): string {
  if (day === today) return words.today
  if (day === addDays(today, 1)) return words.tomorrow
  if (day === addDays(today, -1)) return words.yesterday
  return formatDay(day, today, lang)
}

// The month buttons and the days: --control-height square, the touch floor, the hover and pressed
// steps, the ring on focus.
const navButtonClasses =
  "inline-flex size-[var(--control-height)] min-h-[var(--touch-target-min)] min-w-[var(--touch-target-min)] cursor-pointer items-center justify-center rounded-[var(--radius)] text-[var(--popover-foreground)] transition-colors duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:bg-[var(--interactive-hover)] active:bg-[var(--interactive-pressed)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)] aria-disabled:cursor-not-allowed aria-disabled:bg-transparent aria-disabled:text-[var(--interactive-disabled-foreground)] [&_svg]:size-4"

const dayButtonClasses = cn(
  "relative inline-flex size-[var(--control-height)] min-h-[var(--touch-target-min)] min-w-[var(--touch-target-min)] cursor-pointer items-center justify-center rounded-[var(--radius)] text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--popover-foreground)] [font-variant-numeric:tabular-nums] transition-colors duration-[var(--motion-duration-instant)] ease-[var(--motion-easing-standard)] hover:bg-[var(--interactive-hover)] active:bg-[var(--interactive-pressed)]",
  "focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)]",
  // Days of the months around: muted, still choosable.
  "group-data-[outside]:text-[var(--muted-foreground)]",
  // Today: bold, ringed in the 3:1 boundary.
  "group-data-[today]:font-semibold group-data-[today]:shadow-[inset_0_0_0_1px_var(--border-strong)]",
  // The chosen day: the selected role, its boundary as the ring, never the accent.
  "group-data-[selected]:bg-[var(--interactive-selected)] group-data-[selected]:font-semibold group-data-[selected]:text-[var(--interactive-selected-foreground)] group-data-[selected]:shadow-[inset_0_0_0_1px_var(--interactive-selected-border)] group-data-[selected]:active:bg-[var(--interactive-pressed)]",
  // A day that cannot be chosen: the disabled ink, struck through (not by colour alone), no press.
  "group-data-[disabled]:cursor-not-allowed group-data-[disabled]:bg-transparent group-data-[disabled]:text-[var(--interactive-disabled-foreground)] group-data-[disabled]:line-through",
  "forced-colors:group-data-[selected]:[forced-color-adjust:none] forced-colors:group-data-[selected]:bg-[color:Highlight] forced-colors:group-data-[selected]:text-[color:HighlightText] forced-colors:group-data-[today]:outline forced-colors:group-data-[today]:outline-1 forced-colors:group-data-[today]:-outline-offset-1 forced-colors:group-data-[disabled]:text-[color:GrayText]",
)

const calendarClassNames = {
  root: "w-full",
  months: "relative flex flex-col",
  month: "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-y-1",
  month_caption: "flex min-w-0 items-center px-1.5",
  caption_label: "truncate text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] font-semibold text-[var(--popover-foreground)] first-letter:uppercase",
  nav: "flex items-center",
  button_previous: navButtonClasses,
  button_next: navButtonClasses,
  chevron: "size-4",
  month_grid: "col-span-2 mx-auto border-collapse",
  weekdays: "",
  weekday:
    "h-7 p-0 text-center text-[length:var(--text-xs,0.75rem)] leading-[var(--text-xs-leading,1rem)] font-medium text-[var(--muted-foreground)] max-md:h-8",
  weeks: "",
  week: "",
  day: "group p-0 text-center",
  day_button: dayButtonClasses,
  outside: "",
  today: "",
  selected: "",
  disabled: "",
  hidden: "invisible",
  focused: "",
  range_start: "",
  range_middle: "",
  range_end: "",
} as const

function Chevron({ orientation, className }: { orientation?: "up" | "down" | "left" | "right"; className?: string }) {
  return orientation === "left" ? <ChevronLeft aria-hidden="true" className={className} /> : <ChevronRight aria-hidden="true" className={className} />
}
const calendarComponents = { Chevron }

function DatePicker(props: DatePickerProps) {
  const {
    className,
    container,
    contentClassName,
    disabled,
    done = false,
    due = false,
    dueForm,
    label,
    lang,
    max,
    min,
    onError,
    onOpenChange,
    open: openProp,
    required = false,
    timeZone,
    today: todayProp,
    trigger = "field",
    words: wordProps,
  } = props
  const instant = props.kind === "instant"
  const defaultTime = (instant ? (props as DatePickerInstantProps).defaultTime : undefined) ?? "09:00"

  const triggerNode = React.useRef<HTMLButtonElement | null>(null)
  const [language, setLanguage] = React.useState<DateLanguage>(lang ?? "fr")
  useIsomorphicLayoutEffect(() => setLanguage(lang ?? dateLanguageOf(triggerNode.current)), [lang])
  const words: DatePickerWords = { ...DATE_PICKER_WORDS[language], ...(due ? DUE_WORDS[language] : {}), ...wordProps }
  // The calendar's labels change only with the words they say: made here, before any call reads the words.
  const labels = React.useMemo(
    () => ({
      labelPrevious: () => words.previousMonth,
      labelNext: () => words.nextMonth,
      labelNav: () => words.months,
      labelDayButton: (date: Date, modifiers: { today?: boolean; selected?: boolean }) =>
        [formatDayLong(plainOf(date), language), modifiers.today ? words.todayMark : null, modifiers.selected ? words.selected : null].filter(Boolean).join(", "),
    }),
    [language, words.previousMonth, words.nextMonth, words.months, words.todayMark, words.selected],
  )

  // Today moves at midnight on the shared minute, as the DueDate's does.
  React.useSyncExternalStore(todayProp ? stay : subscribeMinute, currentMinute, currentMinute)
  const today = todayProp ?? todayIn(timeZone)

  // The value: the page's (controlled) or the picker's own, and over it the change not yet saved.
  const [inner, setInner] = React.useState<string | null>(() => props.defaultValue ?? null)
  const controlled = props.value !== undefined
  const committed = controlled ? (props.value ?? null) : inner
  const [pending, setPending] = React.useState<{ value: string | null } | null>(null)
  const shown = pending ? pending.value : committed
  const [reverted, setReverted] = React.useState(false)

  const shownDay: PlainDay | null = shown == null ? null : instant ? dayInZone(shown, timeZone) : isDay(shown) ? shown : null
  const shownTime: PlainTime | null = instant && shown != null ? timeInZone(shown, timeZone) : null

  const [openInner, setOpenInner] = React.useState(props.defaultOpen ?? false)
  const open = openProp ?? openInner
  const [text, setText] = React.useState("")
  const [month, setMonth] = React.useState<Date>(() => localDate(shownDay ?? today))

  React.useEffect(() => {
    if (!reverted) return
    const timer = window.setTimeout(() => setReverted(false), 4000)
    return () => window.clearTimeout(timer)
  }, [reverted])

  const dayDisabled = typeof disabled === "function" ? disabled : undefined
  const allowed = (day: PlainDay) => (!min || day >= min) && (!max || day <= max) && !dayDisabled?.(day)

  const handleOpen = (next: boolean) => {
    if (next) {
      setText("")
      setMonth(localDate(shownDay ?? today))
      setReverted(false)
    }
    setOpenInner(next)
    onOpenChange?.(next)
  }

  const apply = (day: PlainDay | null) => {
    let next: string | null = day
    if (instant && day) next = instantAt(day, shownTime ?? defaultTime, timeZone)?.toISOString() ?? null
    handleOpen(false)
    if (next === shown) return
    const before = shown
    setReverted(false)
    setPending({ value: next })
    if (!controlled) setInner(next)
    const result = instant ? (props as DatePickerInstantProps).onValueChange?.(next) : (props as DatePickerDayProps).onValueChange?.(next)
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

  // What the field reads, on the live line.
  const typed = text.trim()
  const parsed = typed ? parseDay(typed, today, language) : null
  const parsedOk = parsed != null && allowed(parsed)
  const line = !typed ? words.hint : parsed == null ? words.unknown : parsedOk ? formatDayLong(parsed, language) : words.unavailable(formatDayLong(parsed, language))
  const onText = (next: string) => {
    setText(next)
    const day = next.trim() ? parseDay(next.trim(), today, language) : null
    if (day) setMonth(localDate(day))
  }

  const [anchor, anchorNode] = usePortalAnchor()
  const host = useHostContainer(anchorNode, container)
  const region = useRegionAttributes(anchorNode)
  const guardRef = useEscapeGuard<HTMLDivElement>()
  const popupNode = React.useRef<HTMLDivElement>(null)
  const popupRef = useMergedRefs(guardRef, popupNode)
  const fieldNode = React.useRef<HTMLInputElement>(null)
  const ids = React.useId()
  const lineId = `${ids}-line`
  const focusMonth = () => popupNode.current?.querySelector<HTMLButtonElement>('[data-slot="date-picker-calendar"] button[tabindex="0"]') ?? null

  const onFieldKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault()
      if (parsed && parsedOk) apply(parsed)
    } else if (event.key === "ArrowDown") {
      event.preventDefault()
      focusMonth()?.focus()
    }
  }

  // A press on the trigger, and every event the portal bubbles through React, stays here: the row
  // around the picker never sees it (Q2, "Title opens, controls work").
  const stop = isolateEvent()
  const stopOpenKeys = (event: React.KeyboardEvent) => {
    if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(event.key)) event.stopPropagation()
  }

  // The trigger's words.
  const timeWords = shownTime ? formatTime(shownTime, language) : null
  const shortWords = shownDay ? dayWords(shownDay, today, language, words) : null
  const longWords = shownDay ? formatDayLong(shownDay, language) : null
  const status = due && shownDay ? dueStatus(shownDay, today, done) : "none"
  const statusWord = status === "soon" || status === "today" || status === "overdue" ? DUE_DATE_WORDS[language][status].toLocaleLowerCase(language === "en" ? "en-CA" : "fr-CA") : null
  const when = longWords ? (timeWords ? words.at(longWords, timeWords) : longWords) : words.none
  const name = `${label ?? words.dialog}${words.separator} ${statusWord ? `${when}, ${statusWord}` : when}`
  const presets: { label: string; day: PlainDay }[] = [
    { label: words.today, day: today },
    { label: words.tomorrow, day: addDays(today, 1) },
    { label: words.nextMonday, day: addDays(weekStart(today), 7) },
    { label: words.inAWeek, day: addDays(today, 7) },
  ]

  const matchers: Matcher[] = []
  if (min) matchers.push({ before: localDate(min) })
  if (max) matchers.push({ after: localDate(max) })
  if (dayDisabled) matchers.push((date: Date) => dayDisabled(plainOf(date)))

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={(next) => handleOpen(next)} modal>
      {anchor}
      <PopoverPrimitive.Trigger
        ref={triggerNode}
        data-slot="date-picker"
        data-variant={trigger}
        data-reverted={reverted || undefined}
        aria-label={name}
        aria-describedby={props["aria-describedby"]}
        id={props.id}
        data-testid={props["data-testid"]}
        disabled={disabled === true}
        onClick={stop}
        onPointerDown={stop}
        onKeyDown={stopOpenKeys}
        className={cn(pickerTriggerBase, pickerTriggerLooks[trigger], className)}
      >
        {shownDay == null ? (
          <span className="min-w-0 truncate text-[var(--muted-foreground)]">{words.placeholder}</span>
        ) : due ? (
          <span className="flex min-w-0 items-center gap-1.5 truncate">
            <DueDate value={shownDay} done={done} today={today} lang={language} form={dueForm ?? (trigger === "chip" ? "row" : "full")} />
            {timeWords ? <span aria-hidden="true">{timeWords}</span> : null}
          </span>
        ) : (
          <span className="min-w-0 truncate">{timeWords && shortWords ? words.at(shortWords, timeWords) : shortWords}</span>
        )}
        {reverted ? (
          <CircleAlert aria-hidden="true" data-slot="date-picker-reverted" className="ml-auto text-[var(--tone-danger-foreground)]" />
        ) : trigger === "ghost" ? null : (
          <CalendarDays aria-hidden="true" data-slot="date-picker-icon" className="ml-auto text-[var(--muted-foreground)]" />
        )}
      </PopoverPrimitive.Trigger>
      {/* Mounted while a change saves, so the refusal is announced; a table of pickers carries no idle live regions. */}
      {pending || reverted ? (
        <span role="status" aria-live="polite" className="sr-only">
          {reverted ? words.reverted : ""}
        </span>
      ) : null}
      <PopoverPrimitive.Portal container={host}>
        <PopoverPrimitive.Backdrop
          data-slot="date-picker-backdrop"
          className={overlayPhoneSheet.backdrop}
          onClick={isolateEvent()}
          onPointerDown={isolateEvent()}
          onMouseDown={(event) => event.preventDefault()}
        />
        <PopoverPrimitive.Positioner
          data-slot="date-picker-positioner"
          positionMethod="fixed"
          side="bottom"
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className={cn("z-[var(--z-popover,60)]", overlayPhoneSheet.positioner)}
          {...region}
        >
          <PopoverPrimitive.Popup
            ref={popupRef}
            data-slot="date-picker-content"
            aria-label={words.dialog}
            initialFocus={props.initialFocus === false ? false : () => (isPhone() ? (focusMonth() ?? true) : (fieldNode.current ?? true))}
            finalFocus={triggerNode}
            onClick={isolateEvent()}
            onPointerDown={isolateEvent()}
            onKeyDown={isolateEvent()}
            className={cn(
              "flex max-h-[var(--available-height)] w-max min-w-[min(17.5rem,var(--available-width))] max-w-[var(--available-width)] flex-col gap-2 overflow-y-auto rounded-[var(--radius-lg)] border border-[var(--overlay-border,var(--border))] bg-[var(--popover)] p-2 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--popover-foreground)] [box-shadow:var(--shadow-3)] focus-visible:[outline:2px_solid_transparent] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)]",
              "origin-[var(--transform-origin)] transition-[opacity,translate] duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-enter)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[ending-style]:ease-[var(--motion-easing-exit)] md:data-[side=bottom]:data-[starting-style]:-translate-y-1 md:data-[side=top]:data-[starting-style]:translate-y-1",
              overlayPhoneSheet.popup,
              contentClassName,
            )}
          >
            <span aria-hidden="true" data-slot="date-picker-handle" className={overlayPhoneSheet.handle} />
            <div data-slot="date-picker-field" className="grid gap-1">
              <input
                ref={fieldNode}
                data-slot="date-picker-input"
                type="text"
                inputMode="text"
                autoComplete="off"
                spellCheck={false}
                aria-label={words.field}
                aria-describedby={lineId}
                aria-invalid={typed && !parsedOk ? true : undefined}
                placeholder={shownDay ? formatDay(shownDay, today, language) : words.field}
                value={text}
                onChange={(event) => onText(event.target.value)}
                onKeyDown={onFieldKey}
                className="h-[var(--control-height)] min-h-[var(--touch-target-min)] w-full rounded-[var(--radius)] border border-[var(--input)] bg-[var(--background)] px-[var(--field-padding-x,0.75rem)] text-base text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[calc(var(--focus-ring-width,2px)*-1)] focus-visible:outline-[color:var(--interactive-focus)] aria-[invalid=true]:border-[var(--tone-danger-foreground)] md:text-[length:var(--text-sm,0.875rem)] md:leading-[var(--text-sm-leading,1.25rem)]"
              />
              <p
                id={lineId}
                data-slot="date-picker-parsed"
                data-state={!typed ? "hint" : parsed == null ? "unknown" : parsedOk ? "parsed" : "unavailable"}
                aria-live="polite"
                className="m-0 min-h-[var(--text-sm-leading,1.25rem)] px-1 text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)] text-[var(--muted-foreground)] data-[state=parsed]:text-[var(--popover-foreground)] data-[state=unknown]:text-[var(--tone-danger-foreground)] data-[state=unavailable]:text-[var(--tone-danger-foreground)]"
              >
                {line}
              </p>
            </div>
            <div data-slot="date-picker-presets" role="group" aria-label={words.presets} className="grid grid-cols-2 gap-1">
              {presets.map((preset) => (
                <Button
                  key={preset.label}
                  type="button"
                  variant="ghost"
                  size="compact"
                  disabled={!allowed(preset.day)}
                  className="justify-start px-2 font-normal"
                  onClick={() => apply(preset.day)}
                >
                  {preset.label}
                </Button>
              ))}
              {/* Under 768px Effacer sits with the presets, above the month, so the sheet needs no
                  scroll to reach it (Kaleb, question 126, option b, 2026-12-16); from md it stays
                  under the month. One of the two is display:none, so neither a screen reader nor
                  Tab meets it twice. */}
              {required ? null : (
                <Button
                  type="button"
                  variant="ghost"
                  size="compact"
                  disabled={shown == null}
                  className="justify-start px-2 font-normal md:hidden"
                  onClick={() => apply(null)}
                >
                  {words.clear}
                </Button>
              )}
            </div>
            <div data-slot="date-picker-calendar" className="border-t border-[var(--border)] pt-1">
              <DayPicker
                mode="single"
                selected={shownDay ? localDate(shownDay) : undefined}
                onSelect={() => undefined}
                onDayClick={(date, modifiers) => {
                  if (!modifiers.disabled) apply(plainOf(date))
                }}
                month={month}
                onMonthChange={setMonth}
                startMonth={min ? localDate(min) : undefined}
                endMonth={max ? localDate(max) : undefined}
                disabled={matchers.length ? matchers : undefined}
                today={localDate(today)}
                weekStartsOn={1}
                locale={language === "en" ? enCA : frCA}
                navLayout="after"
                showOutsideDays
                fixedWeeks
                labels={labels}
                classNames={calendarClassNames}
                components={calendarComponents}
              />
            </div>
            {required ? null : (
              <div className="flex border-t border-[var(--border)] pt-1 max-md:hidden">
                <Button
                  type="button"
                  variant="ghost"
                  size="compact"
                  disabled={shown == null}
                  className="px-2 font-normal"
                  onClick={() => apply(null)}
                >
                  {words.clear}
                </Button>
              </div>
            )}
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}
DatePicker.displayName = "DatePicker"

export { DatePicker }
