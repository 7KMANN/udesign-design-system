import { afterEach, describe, expect, it, vi } from "vitest"

import {
  addDays,
  addMonths,
  currentMinute,
  dateLanguage,
  dayInZone,
  timeInZone,
  dayParts,
  daysBetween,
  dueStatus,
  formatDay,
  showsYear,
  formatDayLong,
  formatInstant,
  formatTime,
  instantAt,
  isDay,
  parseDay,
  parseTime,
  relativeWords,
  subscribeMinute,
  timeSteps,
  toDay,
  weekday,
  weekStart,
} from "@/components/ui/date-core"

// W4-05 (D-99, Δ-193 proposed): the dates with no React. Today is Friday 11 December 2026, the
// showcase queue's day.
const TODAY = "2026-12-11"
const TORONTO = "America/Toronto"

describe("date-core: plain days", () => {
  it("builds and checks a YYYY-MM-DD day, refusing one that does not exist", () => {
    expect(toDay(2026, 12, 19)).toBe("2026-12-19")
    expect(toDay(2026, 2, 30)).toBeNull()
    expect(toDay(2028, 2, 29)).toBe("2028-02-29")
    expect(toDay(2026, 13, 1)).toBeNull()
    expect(isDay("2026-12-19")).toBe(true)
    expect(isDay("2026-12-32")).toBe(false)
    expect(isDay("19/12/2026")).toBe(false)
    expect(dayParts("2026-12-19")).toEqual({ year: 2026, month: 12, day: 19 })
  })

  it("adds days and months, holding the day to the month's last", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01")
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28")
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28")
    expect(addMonths("2028-01-31", 1)).toBe("2028-02-29")
    expect(addMonths("2026-12-15", 1)).toBe("2027-01-15")
    expect(addMonths("2026-01-15", -1)).toBe("2025-12-15")
    expect(daysBetween("2026-12-11", "2026-12-19")).toBe(8)
    expect(daysBetween("2026-12-19", "2026-12-11")).toBe(-8)
  })

  it("starts weeks on Monday", () => {
    expect(weekday("2026-12-14")).toBe(0)
    expect(weekday("2026-12-11")).toBe(4)
    expect(weekday("2026-12-13")).toBe(6)
    expect(weekStart("2026-12-13")).toBe("2026-12-07")
    expect(weekStart("2026-12-14")).toBe("2026-12-14")
  })
})

describe("date-core: due status", () => {
  it("is overdue once past, today, soon in 1 or 2 days, none further, done when finished", () => {
    expect(dueStatus("2026-12-09", TODAY)).toBe("overdue")
    expect(dueStatus(TODAY, TODAY)).toBe("today")
    expect(dueStatus("2026-12-12", TODAY)).toBe("soon")
    expect(dueStatus("2026-12-13", TODAY)).toBe("soon")
    expect(dueStatus("2026-12-14", TODAY)).toBe("none")
    expect(dueStatus("2026-12-09", TODAY, true)).toBe("done")
    expect(dueStatus(null, TODAY)).toBe("none")
    expect(dueStatus("not a day", TODAY)).toBe("none")
  })
})

describe("date-core: typed days", () => {
  const fr = (text: string) => parseDay(text, TODAY, "fr")
  const en = (text: string) => parseDay(text, TODAY, "en")

  it("reads the French words", () => {
    expect(fr("aujourd'hui")).toBe(TODAY)
    expect(fr("Aujourd’hui")).toBe(TODAY)
    expect(fr("demain")).toBe("2026-12-12")
    expect(fr("après-demain")).toBe("2026-12-13")
    expect(fr("apres demain")).toBe("2026-12-13")
    expect(fr("hier")).toBe("2026-12-10")
  })

  it("reads a weekday as the next one, today left out, and 'prochain' as next week's", () => {
    expect(fr("lundi")).toBe("2026-12-14")
    expect(fr("lun")).toBe("2026-12-14")
    expect(fr("lun.")).toBe("2026-12-14")
    expect(fr("vendredi")).toBe("2026-12-18")
    expect(fr("samedi")).toBe("2026-12-12")
    expect(fr("lundi prochain")).toBe("2026-12-14")
    expect(fr("samedi prochain")).toBe("2026-12-19")
    expect(en("mon")).toBe("2026-12-14")
    expect(en("next monday")).toBe("2026-12-14")
    expect(en("next friday")).toBe("2026-12-18")
    expect(parseDay("lundi prochain", "2026-12-14", "fr")).toBe("2026-12-21")
    expect(parseDay("lundi", "2026-12-14", "fr")).toBe("2026-12-21")
  })

  it("reads a day and month, French day first, and takes the nearest year", () => {
    expect(fr("19 déc.")).toBe("2026-12-19")
    expect(fr("19 décembre")).toBe("2026-12-19")
    expect(fr("le 19 déc")).toBe("2026-12-19")
    expect(fr("ven. 18 déc.")).toBe("2026-12-18")
    expect(fr("19/12")).toBe("2026-12-19")
    expect(fr("5 janv.")).toBe("2027-01-05")
    expect(fr("5/1")).toBe("2027-01-05")
    expect(fr("30 nov")).toBe("2026-11-30")
    expect(fr("19 déc. 2027")).toBe("2027-12-19")
    expect(fr("19/12/27")).toBe("2027-12-19")
    expect(fr("31 févr.")).toBeNull()
  })

  it("reads English month first", () => {
    expect(en("Dec 19")).toBe("2026-12-19")
    expect(en("19 Dec")).toBe("2026-12-19")
    expect(en("December 19, 2027")).toBe("2027-12-19")
    expect(en("12/19")).toBe("2026-12-19")
    expect(en("19/12")).toBeNull()
  })

  it("reads ISO days and offsets in days, weeks and months", () => {
    expect(fr("2027-03-04")).toBe("2027-03-04")
    expect(fr("+3j")).toBe("2026-12-14")
    expect(fr("+3")).toBe("2026-12-14")
    expect(fr("+2s")).toBe("2026-12-25")
    expect(fr("+1m")).toBe("2027-01-11")
    expect(fr("dans 3 jours")).toBe("2026-12-14")
    expect(fr("dans 1 semaine")).toBe("2026-12-18")
    expect(en("+3d")).toBe("2026-12-14")
    expect(en("+2w")).toBe("2026-12-25")
    expect(en("in 3 days")).toBe("2026-12-14")
    expect(en("today")).toBe(TODAY)
    expect(en("tomorrow")).toBe("2026-12-12")
  })

  it("gives null for anything else, never a throw", () => {
    for (const text of ["", "  ", "bientôt", "+3x", "32/12", "2026-02-30", "lundi dernier", "19"]) expect(fr(text)).toBeNull()
    expect(parseDay("demain", "not a day")).toBeNull()
  })
})

describe("date-core: days in words", () => {
  it("writes the short day, with the year only in another year more than 6 months away (question 117, b)", () => {
    expect(formatDay("2026-12-18", TODAY, "fr")).toBe("ven. 18 déc.")
    expect(formatDay("2026-12-18", TODAY, "en")).toBe("Fri, Dec 18")
    expect(formatDay("2027-01-05", TODAY, "fr")).toBe("mar. 5 janv.")
    expect(formatDay("2027-01-15", TODAY, "en")).toBe("Fri, Jan 15")
    expect(formatDay("2027-08-20", TODAY, "fr")).toBe("ven. 20 août 2027")
    expect(formatDay("2025-11-20", TODAY, "en")).toBe("Thu, Nov 20, 2025")
    expect(showsYear("2027-06-01", TODAY)).toBe(false)
    expect(showsYear("2027-07-01", TODAY)).toBe(true)
    expect(showsYear("2026-01-02", TODAY)).toBe(false)
    expect(formatDay("not a day", TODAY)).toBe("")
  })

  it("writes the long day for the accessible text", () => {
    expect(formatDayLong("2026-12-18", "fr")).toBe("vendredi 18 décembre 2026")
    expect(formatDayLong("2026-12-18", "en")).toBe("Friday, December 18, 2026")
  })

  it("reads the language from a tag", () => {
    expect(dateLanguage("en-CA")).toBe("en")
    expect(dateLanguage("fr-CA")).toBe("fr")
    expect(dateLanguage("")).toBe("fr")
    expect(dateLanguage(undefined)).toBe("fr")
  })
})

describe("date-core: times", () => {
  it("reads typed times", () => {
    expect(parseTime("14:30")).toBe("14:30")
    expect(parseTime("14h30")).toBe("14:30")
    expect(parseTime("14 h 30")).toBe("14:30")
    expect(parseTime("14 h")).toBe("14:00")
    expect(parseTime("14h")).toBe("14:00")
    expect(parseTime("14")).toBe("14:00")
    expect(parseTime("1430")).toBe("14:30")
    expect(parseTime("930")).toBe("09:30")
    expect(parseTime("2:30 pm")).toBe("14:30")
    expect(parseTime("2:30 p.m.")).toBe("14:30")
    expect(parseTime("12 a.m.")).toBe("00:00")
    expect(parseTime("12pm")).toBe("12:00")
    expect(parseTime("midi")).toBe("12:00")
    expect(parseTime("minuit")).toBe("00:00")
    for (const text of ["", "25:00", "14:75", "13 pm", "midi et demi", "abc"]) expect(parseTime(text)).toBeNull()
  })

  it("writes times in each language", () => {
    expect(formatTime("14:30", "fr")).toBe("14 h 30")
    expect(formatTime("14:30", "en")).toBe("2:30 p.m.")
    expect(formatTime("nope")).toBe("")
  })

  it("lists the steps of a time list", () => {
    expect(timeSteps(30, "08:00", "10:00")).toEqual(["08:00", "08:30", "09:00", "09:30", "10:00"])
    expect(timeSteps(15)).toHaveLength(96)
    expect(timeSteps(0)).toEqual([])
  })
})

describe("date-core: zones", () => {
  it("finds the day an instant falls on in a zone", () => {
    const late = new Date("2026-12-12T03:30:00Z")
    expect(dayInZone(late, TORONTO)).toBe("2026-12-11")
    expect(dayInZone(late, "UTC")).toBe("2026-12-12")
    expect(dayInZone("nope", TORONTO)).toBeNull()
  })

  // Moved from date-picker.tsx on the wave 4 merge (slice 3's open issue 1): the wall clock's time.
  it("reads the wall clock's time an instant shows in a zone, either side of a change of hour", () => {
    expect(timeInZone(new Date("2026-12-12T03:30:00Z"), TORONTO)).toBe("22:30")
    expect(timeInZone("2026-07-01T18:30:00.000Z", TORONTO)).toBe("14:30")
    expect(timeInZone("2026-12-12T00:05:00Z", "UTC")).toBe("00:05")
    expect(timeInZone(instantAt("2026-11-01", "01:30", TORONTO)!, TORONTO)).toBe("01:30")
    expect(timeInZone("nope", TORONTO)).toBeNull()
  })

  it("finds the instant of a wall clock, standard and summer time", () => {
    expect(instantAt("2026-12-18", "14:30", TORONTO)?.toISOString()).toBe("2026-12-18T19:30:00.000Z")
    expect(instantAt("2026-07-01", "14:30", TORONTO)?.toISOString()).toBe("2026-07-01T18:30:00.000Z")
    expect(instantAt("2026-12-18", "25:00", TORONTO)).toBeNull()
  })

  it("crosses the night the clock springs forward: a skipped time gives the hour after", () => {
    expect(instantAt("2026-03-08", "01:30", TORONTO)?.toISOString()).toBe("2026-03-08T06:30:00.000Z")
    expect(instantAt("2026-03-08", "02:30", TORONTO)?.toISOString()).toBe("2026-03-08T07:30:00.000Z")
    expect(instantAt("2026-03-08", "03:30", TORONTO)?.toISOString()).toBe("2026-03-08T07:30:00.000Z")
    expect(dayInZone(new Date("2026-03-08T04:59:00Z"), TORONTO)).toBe("2026-03-07")
    expect(dayInZone(new Date("2026-03-08T05:00:00Z"), TORONTO)).toBe("2026-03-08")
  })

  it("crosses the night the clock falls back: a time read twice gives the first", () => {
    expect(instantAt("2026-11-01", "00:30", TORONTO)?.toISOString()).toBe("2026-11-01T04:30:00.000Z")
    expect(instantAt("2026-11-01", "01:30", TORONTO)?.toISOString()).toBe("2026-11-01T05:30:00.000Z")
    expect(instantAt("2026-11-01", "02:30", TORONTO)?.toISOString()).toBe("2026-11-01T07:30:00.000Z")
    expect(dayInZone(new Date("2026-11-02T04:59:00Z"), TORONTO)).toBe("2026-11-01")
    expect(dayInZone(new Date("2026-11-02T05:00:00Z"), TORONTO)).toBe("2026-11-02")
  })
})

describe("date-core: instants in words", () => {
  const now = new Date("2026-12-11T17:00:00Z")
  const ago = (ms: number) => new Date(now.getTime() - ms)
  const MIN = 60_000
  const HOUR = 60 * MIN

  it("says how long ago, in French by default", () => {
    expect(relativeWords(ago(20_000), now)).toBe("maintenant")
    expect(relativeWords(ago(5 * MIN), now)).toBe("il y a 5 minutes")
    expect(relativeWords(ago(3 * HOUR), now)).toBe("il y a 3 heures")
    expect(relativeWords(ago(26 * HOUR), now, "fr", TORONTO)).toBe("hier")
    expect(relativeWords(ago(50 * HOUR), now, "fr", TORONTO)).toBe("avant-hier")
    expect(relativeWords(ago(4 * 24 * HOUR), now, "fr", TORONTO)).toBe("il y a 4 jours")
    expect(relativeWords(new Date(now.getTime() + 49 * HOUR), now, "fr", TORONTO)).toBe("après-demain")
  })

  it("says it in English", () => {
    expect(relativeWords(ago(3 * HOUR), now, "en")).toBe("3 hours ago")
    expect(relativeWords(ago(26 * HOUR), now, "en", TORONTO)).toBe("yesterday")
  })

  it("gives the day itself past 7 days", () => {
    expect(relativeWords(ago(9 * 24 * HOUR), now, "fr", TORONTO)).toBe("mer. 2 déc.")
    expect(relativeWords("2025-11-02T15:00:00Z", now, "en", TORONTO)).toBe("Sun, Nov 2, 2025")
    expect(relativeWords("nope", now)).toBe("")
  })

  it("writes the whole date and time for a title", () => {
    expect(formatInstant("2026-12-18T19:30:00Z", "fr", TORONTO)).toBe("vendredi 18 décembre 2026 à 14 h 30")
    expect(formatInstant("2026-12-18T19:30:00Z", "en", TORONTO)).toBe("Friday, December 18, 2026 at 2:30 p.m.")
  })
})

describe("date-core: the shared minute", () => {
  afterEach(() => vi.useRealTimers())

  it("runs one timer while anyone listens and stops with the last", () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-12-11T17:00:30Z"))
    const first = vi.fn()
    const second = vi.fn()
    const stopFirst = subscribeMinute(first)
    const stopSecond = subscribeMinute(second)
    expect(vi.getTimerCount()).toBe(1)
    const before = currentMinute()
    vi.advanceTimersByTime(31_000)
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledTimes(1)
    expect(currentMinute()).toBe(before + 1)
    vi.advanceTimersByTime(60_000)
    expect(first).toHaveBeenCalledTimes(2)
    stopFirst()
    vi.advanceTimersByTime(60_000)
    expect(first).toHaveBeenCalledTimes(2)
    expect(second).toHaveBeenCalledTimes(3)
    stopSecond()
    expect(vi.getTimerCount()).toBe(0)
  })

  it("keeps one timer when a listener leaves and another joins as the minute turns", () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-12-11T17:00:30Z"))
    const joined = vi.fn()
    let stopJoined = () => {}
    let stopLeaving = () => {}
    // The one listener leaves inside the turn and a new one joins at once, as a row that unmounts
    // and its replacement would.
    const leaving = vi.fn(() => {
      stopLeaving()
      stopJoined = subscribeMinute(joined)
    })
    stopLeaving = subscribeMinute(leaving)
    vi.advanceTimersByTime(31_000)
    expect(leaving).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(1)
    vi.advanceTimersByTime(60_000)
    expect(joined).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(1)
    stopJoined()
    expect(vi.getTimerCount()).toBe(0)
    // A later listener starts the clock again.
    const later = vi.fn()
    const stopLater = subscribeMinute(later)
    expect(vi.getTimerCount()).toBe(1)
    vi.advanceTimersByTime(60_000)
    expect(later).toHaveBeenCalledTimes(1)
    stopLater()
  })
})
