"use client"

import * as React from "react"

import { Avatar } from "@/components/ui/avatar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

// Presence (v5.1.0, Δ-277 proposed, D-113's terms, amends D-64): who else is viewing a record.
// - stack: up to max (3) small Avatars, overlapping, then a "+n" tag for the rest. For a record's
//   header, beside its actions.
// - dot: an 8px success dot, for a row's meta, where a stack would crowd the line. In a ListRow it
//   takes tabIndex={-1}: the row's title stays the list's one Tab stop, and the title's description,
//   the meta, carries the sentence.
// - The avatars and the tag are hidden; the whole is one role="img" element named by one sentence
//   ("Aussi sur cette fiche : Jules, Maya, Léa et 2 autres"). It is a Tab stop, and a Tooltip says the
//   same sentence on hover and on a keyboard's focus; the Tooltip repeats the name, so it describes
//   nothing (aria-describedby left off, as IconButton does). A tabIndex given wins.
// - It sits over a row's stretched press (the title's ::after), as the row's controls do, so a
//   mouse's hover reaches the Tooltip. On touch, where no Tooltip opens, and in a list's selection
//   mode, it takes no pointer: the tap goes through to the row.
// - Nobody: nothing renders. A person on two tabs counts once: the first entry for an id wins.
// - The page brings the people from its live feed (a socket, a poll); Presence only draws them.
//
//   <Presence people={viewers} />                               // in a RecordHeader's actions
//   <Presence people={viewers} variant="dot" tabIndex={-1} />   // in a ListRow's meta

export interface PresencePerson {
  /** The person's id: one entry per id. */
  id: string
  /** The name the avatar's initial and the sentence come from. */
  name: string
}

export interface PresenceWords {
  /** The sentence: the names shown, then how many more. */
  label: (names: readonly string[], more: number) => string
  /** The tag after the avatars: "+2". */
  more: (count: number) => string
}

const list = (names: readonly string[], and: string) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} ${and} ${names[names.length - 1]}`)

export const PRESENCE_WORDS: Record<"fr" | "en", PresenceWords> = {
  fr: {
    label: (names, more) => `Aussi sur cette fiche\u00a0: ${list(more > 0 ? [...names, `${more}\u00a0${more === 1 ? "autre" : "autres"}`] : names, "et")}`,
    more: (count) => `+${count}`,
  },
  en: {
    label: (names, more) => `Also on this record: ${list(more > 0 ? [...names, `${more}\u00a0${more === 1 ? "other" : "others"}`] : names, "and")}`,
    more: (count) => `+${count}`,
  },
}

export interface PresenceProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Who else is viewing, from the page's live feed, without the person looking. */
  people: readonly PresencePerson[]
  /** stack (a record's header) or dot (a row's meta). */
  variant?: "stack" | "dot"
  /** How many avatars before "+n". 3 by default. */
  max?: number
  /** The words' language: French unless "en". */
  lang?: "fr" | "en"
  /** Words to override, in part. */
  words?: Partial<PresenceWords>
}

const Presence = React.forwardRef<HTMLSpanElement, PresenceProps>(({ className, lang, max = 3, people, variant = "stack", words: wordProps, ...props }, ref) => {
  const words = { ...PRESENCE_WORDS[lang === "en" ? "en" : "fr"], ...wordProps }
  // One entry per id, the first one wins.
  const unique = people.filter((person, index) => people.findIndex((other) => other.id === person.id) === index)
  if (unique.length === 0) return null
  const limit = Math.max(1, Math.floor(max))
  const shown = unique.slice(0, limit)
  const more = unique.length - shown.length
  const label = words.label(
    shown.map((person) => person.name),
    more,
  )
  const trigger = (
    <span
      ref={ref}
      data-slot="presence"
      data-variant={variant}
      role="img"
      aria-label={label}
      tabIndex={0}
      lang={lang}
      className={cn(
        "relative z-[1] inline-flex shrink-0 items-center rounded-[var(--radius)] align-middle",
        "pointer-coarse:pointer-events-none [.ud-list-rows[data-selecting]_&]:pointer-events-none",
        "focus-visible:outline focus-visible:outline-[length:var(--focus-ring-width,2px)] focus-visible:outline-offset-[length:var(--focus-ring-offset,2px)] focus-visible:outline-[color:var(--interactive-focus)]",
        variant === "dot" ? "size-4 justify-center" : "gap-1",
        className,
      )}
      {...props}
    >
      {variant === "dot" ? (
        <span data-slot="presence-dot" aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[var(--tone-success-solid)]" />
      ) : (
        <>
          <span aria-hidden="true" className="flex items-center">
            {shown.map((person, index) => (
              // Each overlaps the one before by a quarter; its own brand border keeps them apart on any
              // surface (a header on the work panel, a row), so no ring of one surface's colour.
              <Avatar key={person.id} name={person.name} size="sm" className={index > 0 ? "-ms-1.5" : undefined} />
            ))}
          </span>
          {more > 0 ? (
            <span
              data-slot="presence-more"
              aria-hidden="true"
              className="inline-flex h-[var(--counter-height,1.25rem)] min-w-[var(--counter-height,1.25rem)] items-center justify-center rounded-[var(--badge-radius,4px)] bg-[var(--muted)] px-1 text-[length:0.6875rem] font-semibold leading-none text-[var(--muted-foreground)] [font-variant-numeric:tabular-nums]"
            >
              {words.more(more)}
            </span>
          ) : null}
        </>
      )}
    </span>
  )
  return (
    <Tooltip>
      {/* The Tooltip repeats the name: it describes nothing. */}
      <TooltipTrigger render={trigger} aria-describedby={undefined} />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
})
Presence.displayName = "Presence"

export { Presence }
