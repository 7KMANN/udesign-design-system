"use client"

import * as React from "react"

import {
  currentMinute,
  dateLanguageOf,
  formatInstant,
  relativeWords,
  subscribeMinute,
  type DateLanguage,
  type Instant,
} from "@/components/ui/date-core"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

// RelativeTime (wave 4, roadmap spec 18, D-99 proposed): when something happened, in words, up to
// 7 days ("il y a 3 heures", "hier"), then the date (Intl.RelativeTimeFormat, numeric "auto").
// - A <time dateTime title>: the whole date and time sit in the title for a mouse and in the
//   accessible text, so a screen reader hears "il y a 3 heures, vendredi 11 décembre 2026 à 9 h 00".
// - Tabular figures. Every RelativeTime on the page moves on one shared minute (date-core).
// - `focusable` adds a Tab stop and a Tooltip with the whole date, for a place where the time is the
//   only date shown, such as a record's foot. A feed leaves it off: one stop per event is too many.
//
//   <RelativeTime value={comment.createdAt} />
//   <RelativeTime value="2026-12-11T14:00:00Z" focusable />

export interface RelativeTimeProps extends Omit<React.TimeHTMLAttributes<HTMLElement>, "children" | "dateTime"> {
  /** The instant: a Date, an ISO string or milliseconds. */
  value: Instant
  /** Now; by default the clock, read again on each minute's turn. */
  now?: Instant
  /** The zone the days are counted in; the page's own by default. */
  zone?: string
  /** The words' language; by default the nearest lang, else <html lang>. */
  lang?: DateLanguage
  /** A Tab stop and a Tooltip with the whole date, where the time is the only date shown. */
  focusable?: boolean
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect
const stay = () => () => {}

const RelativeTime = React.forwardRef<HTMLElement, RelativeTimeProps>(
  ({ className, focusable = false, lang, now: nowProp, value, zone, ...props }, ref) => {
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
    React.useSyncExternalStore(nowProp === undefined ? subscribeMinute : stay, currentMinute, currentMinute)

    const at = value instanceof Date ? value : new Date(value)
    const valid = !Number.isNaN(at.getTime())
    const words = valid ? relativeWords(at, nowProp ?? new Date(), language, zone) : ""
    const full = valid ? formatInstant(at, language, zone) : ""

    const time = (
      <time
        ref={setRefs}
        dateTime={valid ? at.toISOString() : undefined}
        data-slot="relative-time"
        title={focusable ? undefined : full}
        tabIndex={focusable ? 0 : undefined}
        suppressHydrationWarning
        className={cn(
          "whitespace-nowrap [font-variant-numeric:tabular-nums]",
          focusable &&
            "rounded-[var(--radius)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)]",
          className,
        )}
        {...props}
      >
        <span aria-hidden="true" suppressHydrationWarning>
          {words}
        </span>
        <span className="sr-only" suppressHydrationWarning>
          {full ? `${words}, ${full}` : words}
        </span>
      </time>
    )
    if (!focusable || !full) return time
    return (
      <Tooltip>
        <TooltipTrigger asChild>{time}</TooltipTrigger>
        <TooltipContent>{full}</TooltipContent>
      </Tooltip>
    )
  },
)
RelativeTime.displayName = "RelativeTime"

export { RelativeTime }
