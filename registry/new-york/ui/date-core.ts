// date-core.ts (wave 4, roadmap spec 18, D-99 and Δ-193 proposed): days, times, zones and their
// words, with no React and no library, so a server, a static generator and every date part share
// them. It installs beside due-date, relative-time and date-picker.
// - A plain day is a "YYYY-MM-DD" string, never a Date at midnight: a due date has no hour and no
//   zone, so it never moves a day when the page is read somewhere else.
// - An instant is a Date (or anything new Date() takes). dayInZone, timeInZone and instantAt move
//   between the two with Intl only, across changes of hour.
// - Weeks start on Monday (the owner's GlobalVision decision Q3-12).
// - Words in French (fr-CA) and English (en-CA). Bad input gives null, never a throw.
//
//   parseDay("demain", "2026-12-11")          // "2026-12-12"
//   formatDay("2026-12-18", "2026-12-11")     // "ven. 18 déc."
//   dueStatus("2026-12-09", "2026-12-11")     // "overdue"
//   relativeWords(new Date(Date.now() - 3 * 3_600_000), new Date(), "fr") // "il y a 3 heures"

export type DateLanguage = "fr" | "en"
/** "YYYY-MM-DD". */
export type PlainDay = string
/** "HH:mm", 24 hours. */
export type PlainTime = string
export type DueStatus = "none" | "soon" | "today" | "overdue" | "done"
export type Instant = Date | string | number

const DAY_MS = 86_400_000
const LOCALES: Record<DateLanguage, string> = { fr: "fr-CA", en: "en-CA" }

/** The language of the words: English when the tag starts with "en", else French. */
export function dateLanguage(lang?: string | null): DateLanguage {
  return /^en/i.test(lang ?? "") ? "en" : "fr"
}

/** The words' language from an element: its nearest lang, else <html lang>. French on a server. */
export function dateLanguageOf(from?: Element | null): DateLanguage {
  if (typeof document === "undefined") return "fr"
  return dateLanguage(from?.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang)
}

const pad = (value: number, size = 2) => String(value).padStart(size, "0")

/** A plain day from its parts, or null when it does not exist (30 February). Month from 1. */
export function toDay(year: number, month: number, day: number): PlainDay | null {
  if (![year, month, day].every(Number.isInteger) || year < 1 || year > 9999 || month < 1 || month > 12 || day < 1) return null
  const date = new Date(Date.UTC(year, month - 1, day))
  date.setUTCFullYear(year)
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`
}

/** The parts of a plain day, or null when the text is not one. */
export function dayParts(day: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day)
  if (!match) return null
  const [year, month, date] = [Number(match[1]), Number(match[2]), Number(match[3])]
  return toDay(year, month, date) ? { year, month, day: date } : null
}

export function isDay(value: unknown): value is PlainDay {
  return typeof value === "string" && dayParts(value) !== null
}

function dayTime(day: PlainDay): number {
  const parts = dayParts(day)
  if (!parts) throw new RangeError(`Not a plain day: ${day}`)
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day))
  date.setUTCFullYear(parts.year)
  return date.getTime()
}

function dayFromTime(time: number): PlainDay {
  const date = new Date(time)
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

export function addDays(day: PlainDay, days: number): PlainDay {
  return dayFromTime(dayTime(day) + Math.trunc(days) * DAY_MS)
}

/** A month later or earlier, the day held to the month's last: 31 January plus one month is 28 February. */
export function addMonths(day: PlainDay, months: number): PlainDay {
  const parts = dayParts(day)
  if (!parts) throw new RangeError(`Not a plain day: ${day}`)
  const index = parts.year * 12 + (parts.month - 1) + Math.trunc(months)
  const year = Math.floor(index / 12)
  const month = (index % 12) + 1
  return toDay(year, month, Math.min(parts.day, daysInMonth(year, month))) as PlainDay
}

function daysInMonth(year: number, month: number): number {
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
  return [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]
}

/** Whole days from one plain day to another: positive when `to` is later. */
export function daysBetween(from: PlainDay, to: PlainDay): number {
  return Math.round((dayTime(to) - dayTime(from)) / DAY_MS)
}

/** The day of the week, Monday 0 to Sunday 6. */
export function weekday(day: PlainDay): number {
  return (new Date(dayTime(day)).getUTCDay() + 6) % 7
}

/** The Monday of the day's week. */
export function weekStart(day: PlainDay): PlainDay {
  return addDays(day, -weekday(day))
}

// Zones -------------------------------------------------------------------------------------------

const zoneFormats = new Map<string, Intl.DateTimeFormat>()
function zoneFormat(zone: string | undefined): Intl.DateTimeFormat {
  const key = zone ?? ""
  let format = zoneFormats.get(key)
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
    zoneFormats.set(key, format)
  }
  return format
}

function toDate(instant: Instant): Date | null {
  const date = instant instanceof Date ? instant : new Date(instant)
  return Number.isNaN(date.getTime()) ? null : date
}

/** The wall clock in a zone, as if it were UTC: the zone's offset is the difference. */
function wallClock(time: number, zone: string | undefined): number {
  const parts: Record<string, number> = {}
  for (const part of zoneFormat(zone).formatToParts(new Date(time))) {
    if (part.type !== "literal") parts[part.type] = Number(part.value)
  }
  const wall = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour % 24, parts.minute, parts.second))
  wall.setUTCFullYear(parts.year)
  return wall.getTime()
}

/** The plain day an instant falls on in a zone (the page's own zone by default). */
export function dayInZone(instant: Instant, zone?: string): PlainDay | null {
  const date = toDate(instant)
  if (!date) return null
  return dayFromTime(wallClock(date.getTime(), zone))
}

/** The wall clock's "HH:mm" an instant reads in a zone (the page's own zone by default). */
export function timeInZone(instant: Instant, zone?: string): PlainTime | null {
  const date = toDate(instant)
  if (!date) return null
  const wall = new Date(wallClock(date.getTime(), zone))
  return `${String(wall.getUTCHours()).padStart(2, "0")}:${String(wall.getUTCMinutes()).padStart(2, "0")}`
}

/** Today in a zone. */
export function todayIn(zone?: string, now: Instant = new Date()): PlainDay {
  return dayInZone(now, zone) ?? dayFromTime(Date.now())
}

/**
 * The instant a wall clock reads `time` on `day` in `zone`. A time the clock skips (02:30 the night
 * it springs forward) gives the hour after (03:30); a time it reads twice (01:30 the night it falls
 * back) gives the first. That is Temporal's "compatible" choice.
 */
export function instantAt(day: PlainDay, time: PlainTime = "00:00", zone?: string): Date | null {
  const parts = dayParts(day)
  const clock = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(time)
  if (!parts || !clock) return null
  const [hour, minute, second] = [Number(clock[1]), Number(clock[2]), Number(clock[3] ?? 0)]
  if (hour > 23 || minute > 59 || second > 59) return null
  const target = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, hour, minute, second))
  target.setUTCFullYear(parts.year)
  const wanted = target.getTime()
  const offsetAt = (time: number) => wallClock(time, zone) - time
  const before = offsetAt(wanted - DAY_MS)
  const after = offsetAt(wanted + DAY_MS)
  const fits = [...new Set([before, after])].map((offset) => wanted - offset).filter((time) => wallClock(time, zone) === wanted)
  if (fits.length) return new Date(Math.min(...fits))
  return new Date(wanted - before)
}

// Days in words -----------------------------------------------------------------------------------

const shortFormats = new Map<string, Intl.DateTimeFormat>()
function dayFormat(lang: DateLanguage, kind: "short" | "short-year" | "long"): Intl.DateTimeFormat {
  const key = `${lang}:${kind}`
  let format = shortFormats.get(key)
  if (!format) {
    const options: Intl.DateTimeFormatOptions =
      kind === "long"
        ? { weekday: "long", day: "numeric", month: "long", year: "numeric" }
        : { weekday: "short", day: "numeric", month: "short", ...(kind === "short-year" ? { year: "numeric" } : {}) }
    format = new Intl.DateTimeFormat(LOCALES[lang], { ...options, timeZone: "UTC" })
    shortFormats.set(key, format)
  }
  return format
}

/** "ven. 18 déc." ("Fri, Dec 18"). The year shows only on a date in another year that is more than
 *  6 months from today: in December, "Fri, Jan 15" is clear and keeps a phone row on one line
 *  (Kaleb, question 117, option b, 2026-12-16; a date as far behind reads the same way, the lead's
 *  reading). */
export function formatDay(day: PlainDay, today: PlainDay = todayIn(), lang: DateLanguage = "fr"): string {
  if (!isDay(day)) return ""
  return dayFormat(lang, showsYear(day, today) ? "short-year" : "short").format(new Date(dayTime(day)))
}

/** Whether a short date carries its year: another year than today's, and more than 6 months away. */
export function showsYear(day: PlainDay, today: PlainDay = todayIn()): boolean {
  if (!isDay(day) || !isDay(today) || day.slice(0, 4) === today.slice(0, 4)) return false
  return day > addMonths(today, 6) || day < addMonths(today, -6)
}

/** "vendredi 18 décembre 2026" ("Friday, December 18, 2026"): for the accessible text and a title. */
export function formatDayLong(day: PlainDay, lang: DateLanguage = "fr"): string {
  if (!isDay(day)) return ""
  return dayFormat(lang, "long").format(new Date(dayTime(day)))
}

/**
 * Where a due day stands: overdue once past, today, soon in 1 or 2 days, none further out; done
 * when the work is finished, whatever the day.
 */
export function dueStatus(day: PlainDay | null | undefined, today: PlainDay, done = false): DueStatus {
  if (done) return "done"
  if (!day || !isDay(day) || !isDay(today)) return "none"
  const days = daysBetween(today, day)
  if (days < 0) return "overdue"
  if (days === 0) return "today"
  if (days <= 2) return "soon"
  return "none"
}

// Reading a typed day -----------------------------------------------------------------------------

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, " ")
    .trim()

// Weekdays, Monday first: the French and English names and abbreviations.
const WEEKDAYS: string[][] = [
  ["lundi", "lun", "monday", "mon"],
  ["mardi", "mar", "tuesday", "tue", "tues"],
  ["mercredi", "mer", "wednesday", "wed"],
  ["jeudi", "jeu", "thursday", "thu", "thur", "thurs"],
  ["vendredi", "ven", "friday", "fri"],
  ["samedi", "sam", "saturday", "sat"],
  ["dimanche", "dim", "sunday", "sun"],
]

// Months, January first: French and English names and abbreviations, accents folded.
const MONTHS: string[][] = [
  ["janvier", "janv", "jan", "january"],
  ["fevrier", "fevr", "fev", "february", "feb"],
  ["mars", "march", "mar"],
  ["avril", "avr", "april", "apr"],
  ["mai", "may"],
  ["juin", "june", "jun"],
  ["juillet", "juil", "july", "jul"],
  ["aout", "august", "aug"],
  ["septembre", "sept", "sep", "september"],
  ["octobre", "oct", "october"],
  ["novembre", "nov", "november"],
  ["decembre", "dec", "december"],
]

const UNITS: Record<string, "day" | "week" | "month"> = {
  j: "day", jr: "day", jrs: "day", jour: "day", jours: "day", d: "day", day: "day", days: "day",
  s: "week", sem: "week", semaine: "week", semaines: "week", w: "week", wk: "week", wks: "week", week: "week", weeks: "week",
  m: "month", mo: "month", mois: "month", month: "month", months: "month",
}

const WORDS: Record<string, number> = {
  "aujourd'hui": 0, aujourdhui: 0, auj: 0, today: 0,
  demain: 1, tomorrow: 1,
  "apres-demain": 2, "apres demain": 2,
  hier: -1, yesterday: -1,
}

function lookup(list: string[][], word: string): number {
  const bare = word.replace(/\.$/, "")
  return list.findIndex((names) => names.includes(bare))
}

function shift(today: PlainDay, count: number, unit: "day" | "week" | "month"): PlainDay {
  if (unit === "month") return addMonths(today, count)
  return addDays(today, unit === "week" ? count * 7 : count)
}

/** The occurrence of a month and day nearest today: last month's 30th, not next year's. */
function nearest(month: number, date: number, today: PlainDay): PlainDay | null {
  const year = Number(today.slice(0, 4))
  const candidates = [year - 1, year, year + 1].map((y) => toDay(y, month, date)).filter((day): day is PlainDay => day !== null)
  if (!candidates.length) return null
  return candidates.reduce((best, day) => {
    const distance = Math.abs(daysBetween(today, day))
    const bestDistance = Math.abs(daysBetween(today, best))
    return distance < bestDistance || (distance === bestDistance && day > best) ? day : best
  })
}

function fullYear(text: string | undefined): number | undefined {
  if (text === undefined) return undefined
  const year = Number(text)
  return text.length <= 2 ? 2000 + year : year
}

function dated(month: number, date: number, year: number | undefined, today: PlainDay): PlainDay | null {
  return year === undefined ? nearest(month, date, today) : toDay(year, month, date)
}

/**
 * A typed day, read against today. French: "aujourd'hui", "demain", "après-demain", "vendredi" or
 * "ven" (the next one, today left out), "vendredi prochain" (the one of next week), "19 déc.",
 * "19 décembre", "19/12" (day first), "2026-12-19", "+3j", "+2s", "+1m", "dans 3 jours". English:
 * "today", "tomorrow", "fri", "next friday", "Dec 19", "19 Dec", "12/19" (month first), "+3d",
 * "+2w", "in 3 days". The other language's words are read too. No year: the nearest occurrence.
 * Anything else gives null.
 */
export function parseDay(text: string, today: PlainDay, lang: DateLanguage = "fr"): PlainDay | null {
  if (!isDay(today)) return null
  const input = fold(text).replace(/^(le|the|on) /, "").replace(/,/g, " ").replace(/\s+/g, " ").trim()
  if (!input) return null

  if (input in WORDS) return addDays(today, WORDS[input])

  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(input)
  if (match) return toDay(Number(match[1]), Number(match[2]), Number(match[3]))

  match = /^\+ ?(\d{1,4}) ?([a-z]*)$/.exec(input) ?? /^(?:dans|in) (\d{1,4}) ?([a-z]+)$/.exec(input)
  if (match) {
    const unit = match[2] ? UNITS[match[2]] : "day"
    return unit ? shift(today, Number(match[1]), unit) : null
  }

  match = /^(?:(prochain|next) )?([a-z]+\.?)(?: (prochain|prochaine))?$/.exec(input)
  if (match) {
    const index = lookup(WEEKDAYS, match[2])
    if (index >= 0) {
      if (match[1] || match[3]) return addDays(weekStart(today), 7 + index)
      const ahead = (index - weekday(today) + 7) % 7 || 7
      return addDays(today, ahead)
    }
  }

  // "19 déc.", "19 décembre 2027", "ven. 19 déc." (a weekday before is read and ignored).
  match = /^(?:[a-z]+\.? )?(\d{1,2}) ([a-z]+\.?)(?: (\d{4}))?$/.exec(input)
  if (match) {
    const month = lookup(MONTHS, match[2])
    if (month >= 0) return dated(month + 1, Number(match[1]), fullYear(match[3]), today)
  }

  // "Dec 19", "December 19 2027", "Fri Dec 19".
  match = /^(?:[a-z]+\.? )?([a-z]+\.?) (\d{1,2})(?: (\d{4}))?$/.exec(input)
  if (match) {
    const month = lookup(MONTHS, match[1])
    if (month >= 0) return dated(month + 1, Number(match[2]), fullYear(match[3]), today)
  }

  // "19/12" in French, "12/19" in English, with a year or not.
  match = /^(\d{1,2})[/.](\d{1,2})(?:[/.](\d{2}|\d{4}))?$/.exec(input)
  if (match) {
    const [first, second] = [Number(match[1]), Number(match[2])]
    const [month, date] = lang === "en" ? [first, second] : [second, first]
    return dated(month, date, fullYear(match[3]), today)
  }

  return null
}

// Times -------------------------------------------------------------------------------------------

/**
 * A typed time as "HH:mm": "14:30", "14h30", "14 h 30", "14 h", "1430", "930", "14", "2:30 pm",
 * "2 p.m.", "midi", "minuit", "noon", "midnight". Anything else gives null.
 */
export function parseTime(text: string): PlainTime | null {
  const input = fold(text).replace(/\./g, "").replace(/\b([ap]) m\b/g, "$1m").trim()
  if (!input) return null
  const named: Record<string, PlainTime> = { midi: "12:00", noon: "12:00", minuit: "00:00", midnight: "00:00" }
  if (input in named) return named[input]
  const match = /^(\d{1,2})(?: ?[:h] ?(\d{2}))? ?h? ?(am|pm)?$/.exec(input) ?? /^(\d{1,2})(\d{2}) ?(am|pm)?$/.exec(input)
  if (!match) return null
  let hour = Number(match[1])
  const minute = Number(match[2] ?? 0)
  const half = match[3]
  if (minute > 59) return null
  if (half) {
    if (hour < 1 || hour > 12) return null
    hour = (hour % 12) + (half === "pm" ? 12 : 0)
  }
  if (hour > 23) return null
  return `${pad(hour)}:${pad(minute)}`
}

const timeFormats = new Map<DateLanguage, Intl.DateTimeFormat>()
/** "14 h 30" in French, "2:30 p.m." in English. */
export function formatTime(time: PlainTime, lang: DateLanguage = "fr"): string {
  const match = /^(\d{2}):(\d{2})/.exec(time)
  if (!match) return ""
  let format = timeFormats.get(lang)
  if (!format) {
    format = new Intl.DateTimeFormat(LOCALES[lang], { hour: "numeric", minute: "2-digit", timeZone: "UTC" })
    timeFormats.set(lang, format)
  }
  return format.format(new Date(Date.UTC(2000, 0, 1, Number(match[1]), Number(match[2]))))
}

/** The times from min to max, every `step` minutes: the choices of a time list. */
export function timeSteps(step = 15, min: PlainTime = "00:00", max: PlainTime = "23:59"): PlainTime[] {
  const minutes = (time: PlainTime) => {
    const match = /^(\d{2}):(\d{2})/.exec(time)
    return match ? Number(match[1]) * 60 + Number(match[2]) : NaN
  }
  const [from, to, every] = [minutes(min), minutes(max), Math.trunc(step)]
  if (!Number.isFinite(from) || !Number.isFinite(to) || every < 1) return []
  const out: PlainTime[] = []
  for (let at = from; at <= to; at += every) out.push(`${pad(Math.floor(at / 60))}:${pad(at % 60)}`)
  return out
}

// Instants in words -------------------------------------------------------------------------------

const relativeFormats = new Map<DateLanguage, Intl.RelativeTimeFormat>()
const instantFormats = new Map<string, Intl.DateTimeFormat>()

/**
 * How long ago or how soon, in words, up to 7 days: "maintenant", "il y a 5 minutes", "il y a 3
 * heures", "hier", "avant-hier", "dans 2 jours" (Intl.RelativeTimeFormat, numeric "auto"). Under a
 * day it counts hours; past that, days on the calendar. Further than 7 days, the day itself.
 */
export function relativeWords(instant: Instant, now: Instant = new Date(), lang: DateLanguage = "fr", zone?: string): string {
  const at = toDate(instant)
  const current = toDate(now)
  if (!at || !current) return ""
  let words = relativeFormats.get(lang)
  if (!words) {
    words = new Intl.RelativeTimeFormat(LOCALES[lang], { numeric: "auto" })
    relativeFormats.set(lang, words)
  }
  const seconds = (at.getTime() - current.getTime()) / 1000
  const size = Math.abs(seconds)
  const sign = seconds < 0 ? -1 : 1
  if (size < 60) return words.format(0, "second")
  if (size < 3600) return words.format(sign * Math.floor(size / 60), "minute")
  if (size < 86_400) return words.format(sign * Math.floor(size / 3600), "hour")
  const day = dayInZone(at, zone) as PlainDay
  const today = dayInZone(current, zone) as PlainDay
  const days = daysBetween(today, day)
  if (Math.abs(days) <= 7) return words.format(days, "day")
  return formatDay(day, today, lang)
}

/** The whole date and time: "vendredi 18 décembre 2026 à 14 h 30" ("Friday, December 18, 2026 at 2:30 p.m."). */
export function formatInstant(instant: Instant, lang: DateLanguage = "fr", zone?: string): string {
  const at = toDate(instant)
  if (!at) return ""
  const key = `${lang}:${zone ?? ""}`
  let format = instantFormats.get(key)
  if (!format) {
    // Named parts, not dateStyle and timeStyle: fr-CA's short time style pads the hour ("09 h 00").
    format = new Intl.DateTimeFormat(LOCALES[lang], { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: zone })
    instantFormats.set(key, format)
  }
  return format.format(at)
}

// The shared minute -------------------------------------------------------------------------------

// One timer for every relative time and due mark on the page: it wakes on each minute's turn while
// at least one listens, and stops when the last leaves.
const minuteListeners = new Set<() => void>()
let minuteTimer: ReturnType<typeof setTimeout> | undefined

function nextMinute() {
  minuteTimer = setTimeout(() => {
    // The fired timer is spent: forget it first, so a listener that leaves and one that joins while
    // the minute turns never leave a second timer running, or none.
    minuteTimer = undefined
    for (const listener of [...minuteListeners]) listener()
    if (minuteListeners.size && minuteTimer === undefined) nextMinute()
  }, 60_000 - (Date.now() % 60_000) + 5)
}

/** Listen to the turn of each minute; returns the way to stop. */
export function subscribeMinute(listener: () => void): () => void {
  minuteListeners.add(listener)
  if (minuteListeners.size === 1 && minuteTimer === undefined) nextMinute()
  return () => {
    minuteListeners.delete(listener)
    if (!minuteListeners.size && minuteTimer !== undefined) {
      clearTimeout(minuteTimer)
      minuteTimer = undefined
    }
  }
}

/** The current minute, as a count since 1970: the same value until the minute turns. */
export function currentMinute(): number {
  return Math.floor(Date.now() / 60_000)
}
