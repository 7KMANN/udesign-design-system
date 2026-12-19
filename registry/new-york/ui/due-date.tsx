"use client"

import * as React from "react"

import { Badge } from "@/components/ui/badge"
import {
  currentMinute,
  dateLanguageOf,
  dueStatus,
  formatDay,
  formatDayLong,
  subscribeMinute,
  todayIn,
  type DateLanguage,
  type DueStatus,
  type PlainDay,
} from "@/components/ui/date-core"
import { cn } from "@/lib/utils"

// DueDate (wave 4, roadmap spec 18, D-99 proposed): when something is due and where that stands,
// one mark for every list, peek and record.
// - The value is a plain day ("2026-12-19"), read against today in the page's zone (or `today`).
// - Row form: the short date ("ven. 18 déc."), or the status word alone: "Bientôt" in 1 or 2
//   days, "Aujourd'hui", "En retard". Full form adds the date after the word ("En retard · mer. 9
//   déc."). Done drops the status and keeps the date, muted.
// - A date that is not near takes the colour around it (v5.2.0, P-12): muted in a list's meta, which
//   is muted itself, and ink in a property's value (D-97), where a muted date read as an empty "pick
//   a date" field. D-99's muted date is the meta line's, not the mark's.
// - Overdue is the one exception that needs action now (D-75): the warning tone as D-65 fixed it,
//   in Badge B's look, the tone's fixed icon beside the word (D-72). Soon and today stay in ink. A
//   date that is not late is words alone (D-75), so nothing rests on colour (ban 11).
// - A <time dateTime>; the accessible text always holds the whole date and the status ("Échéance :
//   vendredi 11 décembre 2026, en retard"), and the title the whole date for a mouse.
// - Words in French or English, from the nearest lang; the mark updates at midnight on the shared
//   minute of date-core.
//
//   <DueDate value="2026-12-19" />
//   <DueDate value={job.due} done={job.status === "ready"} form="full" />

export interface DueDateWords {
  soon: string
  today: string
  overdue: string
  /** The accessible text: the whole date, then the status when there is one. */
  label: (date: string, status?: string) => string
}

export const DUE_DATE_WORDS: Record<DateLanguage, DueDateWords> = {
  fr: {
    soon: "Bientôt",
    today: "Aujourd'hui",
    overdue: "En retard",
    label: (date, status) => `Échéance : ${date}${status ? `, ${status.toLocaleLowerCase("fr-CA")}` : ""}`,
  },
  en: {
    soon: "Soon",
    today: "Today",
    overdue: "Overdue",
    label: (date, status) => `Due ${date}${status ? `, ${status.toLocaleLowerCase("en-CA")}` : ""}`,
  },
}

export interface DueDateProps extends Omit<React.TimeHTMLAttributes<HTMLElement>, "children" | "dateTime"> {
  /** The due day, "YYYY-MM-DD". */
  value: PlainDay
  /** The work is finished: no status, the date muted. */
  done?: boolean
  /** "row" (the default) shows the word or the date; "full" the word and the date. */
  form?: "row" | "full"
  /** Today, "YYYY-MM-DD"; by default the day in `zone` now. Pass it when the page renders on a server. */
  today?: PlainDay
  /** The zone today is read in; the page's own by default. */
  zone?: string
  /** The words' language; by default the nearest lang, else <html lang>. */
  lang?: DateLanguage
  /** Any word, over the language's. */
  words?: Partial<DueDateWords>
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect
const stay = () => () => {}

const statusTone: Record<DueStatus, string> = {
  // The colour around it: a list's meta is muted, a property's value is ink (P-12).
  none: "",
  done: "text-[var(--muted-foreground)]",
  soon: "text-[var(--foreground)]",
  today: "text-[var(--foreground)]",
  overdue: "",
}

const DueDate = React.forwardRef<HTMLElement, DueDateProps>(
  ({ className, done = false, form = "row", lang, today: todayProp, value, words: wordProps, zone, ...props }, ref) => {
    const own = React.useRef<HTMLElement | null>(null)
    const setRefs = React.useCallback(
      (node: HTMLElement | null) => {
        own.current = node
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      },
      [ref],
    )
    const [language, setLanguage] = React.useState<DateLanguage>(lang ?? "fr")
    useIsomorphicLayoutEffect(() => setLanguage(lang ?? dateLanguageOf(own.current)), [lang])
    // Without a given today, the mark reads the clock again on each minute's turn, so it moves at midnight.
    React.useSyncExternalStore(todayProp ? stay : subscribeMinute, currentMinute, currentMinute)
    const today = todayProp ?? todayIn(zone)
    const words = { ...DUE_DATE_WORDS[language], ...wordProps }

    const status = dueStatus(value, today, done)
    const word = status === "soon" || status === "today" || status === "overdue" ? words[status] : undefined
    const short = formatDay(value, today, language)
    const long = formatDayLong(value, language)
    const shown = word ? (form === "full" ? `${word} · ${short}` : word) : short

    const label = (
      <>
        <span aria-hidden="true">{shown}</span>
        <span className="sr-only">{words.label(long, word)}</span>
      </>
    )
    // The <time> element with no children of its own: overdue, it is Badge B's element (render), and
    // the Badge puts its warning icon before the label inside it.
    const time = (
      <time
        ref={setRefs}
        dateTime={value}
        data-slot="due-date"
        data-status={status}
        data-form={form}
        title={long}
        className={cn(
          "whitespace-nowrap [font-variant-numeric:var(--font-numeric-variant,tabular-nums)]",
          status === "overdue" ? undefined : cn("inline-flex items-center", statusTone[status]),
          className,
        )}
        {...props}
      />
    )
    if (status !== "overdue") return React.cloneElement(time, undefined, label)
    return (
      <Badge render={time} variant="icon" tone="warning">
        {label}
      </Badge>
    )
  },
)
DueDate.displayName = "DueDate"

export { DueDate }
