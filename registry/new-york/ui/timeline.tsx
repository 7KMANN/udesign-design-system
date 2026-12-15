"use client"

import * as React from "react"

import { RelativeTime, type RelativeTimeProps } from "@/components/ui/relative-time"
import { cn } from "@/lib/utils"

// Timeline (wave 4, roadmap spec 19, D-101 proposed): what happened to a record, and the comments on
// it, newest day first or oldest, as the product reads it. The React twin of ud-timeline, with the
// same classes, so both read one stylesheet (css/components.css):
//
//   <div class="ud-timeline">
//     <section class="ud-timeline-day"><h3>Aujourd'hui</h3>
//       <ol class="ud-timeline-items">
//         <li class="ud-timeline-item">
//           <span class="ud-timeline-badge" data-tone="success" aria-hidden="true"><svg…/></span>
//           <div class="ud-timeline-body">
//             <p class="ud-timeline-text"><span class="ud-timeline-who">Maya</span> a changé le statut
//               à Prêt <time class="ud-timeline-time" datetime="…" title="…">il y a 3 heures</time></p>
//             <div class="ud-timeline-actions">…</div>
//           </div>
//         </li>
//       </ol>
//     </section>
//   </div>
//
// - Each day an <h3> ("Aujourd'hui", "Vendredi 12 décembre") over an <ol>; each event an <li>: a 2px
//   --border line behind a 32px round badge (16 when condensed) holding the icon in its tone, hidden
//   from a screen reader; then who, what changed and when (RelativeTime) at 14/20; then an actions
//   slot. The words carry the meaning, never the icon or its tone alone (ban 11).
// - No card (D-71) and no line between events (D-70): the line is the thread they hang on.
// - TimelineHidden: "4 événements masqués", a button with aria-expanded that shows them in place and
//   moves the focus to the first; pressed again, it hides them.
// - TimelineComment: the slot for a comment box, on the thread's text column.
// - In a container under 28rem the actions drop under the text.
// - Not in core: a product's activity feed is installed by name (planner's reading of roadmap 19).

export type TimelineLanguage = "fr" | "en"
export type TimelineTone = "neutral" | "info" | "success" | "warning" | "danger"

export interface TimelineWords {
  /** The hidden events' button, folded and shown. */
  hidden: (count: number) => string
  shown: (count: number) => string
  today: string
  yesterday: string
}

export const TIMELINE_WORDS: Record<TimelineLanguage, TimelineWords> = {
  fr: {
    hidden: (count) => (count === 1 ? "1 événement masqué" : `${count} événements masqués`),
    shown: (count) => (count === 1 ? "Masquer 1 événement" : `Masquer ${count} événements`),
    today: "Aujourd'hui",
    yesterday: "Hier",
  },
  en: {
    hidden: (count) => (count === 1 ? "1 hidden event" : `${count} hidden events`),
    shown: (count) => (count === 1 ? "Hide 1 event" : `Hide ${count} events`),
    today: "Today",
    yesterday: "Yesterday",
  },
}

const dayParts = (day: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day)
  return match ? { year: Number(match[1]), month: Number(match[2]), date: Number(match[3]) } : null
}

/**
 * A day's heading: "Aujourd'hui", "Hier", else the weekday and the date with a capital, the year
 * when it is not this one ("Vendredi 12 décembre", "Lundi 28 décembre 2025").
 */
export function timelineDayLabel(day: string, today: string, lang: TimelineLanguage = "fr"): string {
  const words = TIMELINE_WORDS[lang]
  const at = dayParts(day)
  const now = dayParts(today)
  if (!at || !now) return day
  const utc = (parts: { year: number; month: number; date: number }) => Date.UTC(parts.year, parts.month - 1, parts.date)
  const apart = Math.round((utc(now) - utc(at)) / 86_400_000)
  if (apart === 0) return words.today
  if (apart === 1) return words.yesterday
  const text = new Intl.DateTimeFormat(lang === "en" ? "en-CA" : "fr-CA", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: at.year === now.year ? undefined : "numeric",
    timeZone: "UTC",
  }).format(new Date(utc(at)))
  return text.charAt(0).toLocaleUpperCase(lang === "en" ? "en-CA" : "fr-CA") + text.slice(1)
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

const LanguageContext = React.createContext<TimelineLanguage>("fr")

export interface TimelineProps extends React.HTMLAttributes<HTMLDivElement> {
  /** A 16px badge with no room for actions under it: the peek's activity. */
  condensed?: boolean
  lang?: TimelineLanguage
}

const Timeline = React.forwardRef<HTMLDivElement, TimelineProps>(({ className, condensed = false, lang, ...props }, ref) => {
  const node = React.useRef<HTMLDivElement | null>(null)
  const setRefs = React.useCallback(
    (element: HTMLDivElement | null) => {
      node.current = element
      if (typeof ref === "function") ref(element)
      else if (ref) ref.current = element
    },
    [ref],
  )
  const [language, setLanguage] = React.useState<TimelineLanguage>(lang ?? "fr")
  useIsomorphicLayoutEffect(() => {
    if (lang) return setLanguage(lang)
    const found = node.current?.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang
    setLanguage(/^en\b/i.test(found ?? "") ? "en" : "fr")
  }, [lang])
  return (
    <LanguageContext.Provider value={language}>
      <div ref={setRefs} data-slot="timeline" data-condensed={condensed ? "" : undefined} className={cn("ud-timeline", className)} {...props} />
    </LanguageContext.Provider>
  )
})
Timeline.displayName = "Timeline"

export interface TimelineDayProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The day's heading: "Aujourd'hui", "Vendredi 12 décembre" (timelineDayLabel writes it). */
  label: React.ReactNode
  /** The heading's level, h3 by default: under the record's h2 tabs. */
  level?: 2 | 3 | 4
}

const TimelineDay = React.forwardRef<HTMLElement, TimelineDayProps>(({ children, className, label, level = 3, ...props }, ref) => {
  const Heading = `h${level}` as "h3"
  // Not named: a named <section> is a landmark, and a record's days are headings, not regions.
  return (
    <section ref={ref} data-slot="timeline-day" className={cn("ud-timeline-day", className)} {...props}>
      <Heading>{label}</Heading>
      <ol className="ud-timeline-items">{children}</ol>
    </section>
  )
})
TimelineDay.displayName = "TimelineDay"

export interface TimelineItemProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "children"> {
  /** A 16px lucide icon, in the badge; decoration (ban 11): the words say what happened. */
  icon?: React.ReactNode
  tone?: TimelineTone
  /** Who did it, in 600. */
  who?: React.ReactNode
  /** What changed: "a changé le statut à Prêt". */
  what: React.ReactNode
  /** When, as a RelativeTime: an instant. */
  at?: RelativeTimeProps["value"]
  /** Now, for a page that renders the same on any day. */
  now?: RelativeTimeProps["now"]
  zone?: string
  /** Buttons or links on the event (reply, open the version): ghost, never the accent. */
  actions?: React.ReactNode
  /** More under the text, such as a comment's body. */
  children?: React.ReactNode
}

const TimelineItem = React.forwardRef<HTMLLIElement, TimelineItemProps>(
  ({ actions, at, children, className, icon, now, tone = "neutral", what, who, zone, ...props }, ref) => {
    const language = React.useContext(LanguageContext)
    return (
      <li ref={ref} data-slot="timeline-item" className={cn("ud-timeline-item", className)} {...props}>
        <span className="ud-timeline-badge" data-tone={tone} aria-hidden="true">
          {icon}
        </span>
        <div className="ud-timeline-body">
          <p className="ud-timeline-text">
            {who ? <span className="ud-timeline-who">{who}</span> : null}
            {who ? " " : null}
            {what}
            {at !== undefined ? (
              <>
                {" "}
                <RelativeTime className="ud-timeline-time" value={at} now={now} zone={zone} lang={language} />
              </>
            ) : null}
          </p>
          {actions ? <div className="ud-timeline-actions">{actions}</div> : null}
          {children ? <div className="ud-timeline-more">{children}</div> : null}
        </div>
      </li>
    )
  },
)
TimelineItem.displayName = "TimelineItem"

export interface TimelineHiddenProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "children"> {
  /** The events folded away: TimelineItems. */
  children: React.ReactNode
  /** Shown at first. */
  defaultOpen?: boolean
  lang?: TimelineLanguage
  words?: Partial<TimelineWords>
}

const TimelineHidden = React.forwardRef<HTMLLIElement, TimelineHiddenProps>(
  ({ children, className, defaultOpen = false, lang, words: wordProps, ...props }, ref) => {
    const context = React.useContext(LanguageContext)
    const words = { ...TIMELINE_WORDS[lang ?? context], ...wordProps }
    const [open, setOpen] = React.useState(defaultOpen)
    const item = React.useRef<HTMLLIElement | null>(null)
    const setRefs = React.useCallback(
      (element: HTMLLIElement | null) => {
        item.current = element
        if (typeof ref === "function") ref(element)
        else if (ref) ref.current = element
      },
      [ref],
    )
    const moveFocus = React.useRef(false)
    const count = React.Children.toArray(children).filter(React.isValidElement).length
    const id = React.useId()
    // The first event shown takes the focus, so a keyboard goes on reading where it pressed.
    useIsomorphicLayoutEffect(() => {
      if (!open || !moveFocus.current) return
      moveFocus.current = false
      const first = item.current?.nextElementSibling as HTMLElement | null
      if (!first) return
      if (!first.hasAttribute("tabindex")) first.setAttribute("tabindex", "-1")
      first.focus()
    }, [open])
    return (
      <>
        <li ref={setRefs} data-slot="timeline-hidden" className={cn("ud-timeline-hidden", className)} {...props}>
          <button
            type="button"
            // ud-timeline-toggle draws it (css/components.css), the press and the ring included, for
            // the React and the static timeline alike; the utilities repeat them for a product that
            // has not loaded the stylesheet yet.
            className="ud-timeline-toggle cursor-pointer active:bg-[var(--interactive-pressed)] focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)]"
            aria-expanded={open}
            aria-controls={open ? id : undefined}
            onClick={() => {
              moveFocus.current = !open
              setOpen(!open)
            }}
          >
            {open ? words.shown(count) : words.hidden(count)}
          </button>
        </li>
        {open ? (
          <React.Fragment key={id}>
            {React.Children.map(children, (child, index) =>
              index === 0 && React.isValidElement<{ id?: string }>(child) ? React.cloneElement(child, { id: child.props.id ?? id }) : child,
            )}
          </React.Fragment>
        ) : null}
      </>
    )
  },
)
TimelineHidden.displayName = "TimelineHidden"

const TimelineComment = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div ref={ref} data-slot="timeline-comment" className={cn("ud-timeline-comment", className)} {...props} />
))
TimelineComment.displayName = "TimelineComment"

export { Timeline, TimelineComment, TimelineDay, TimelineHidden, TimelineItem }
