import * as React from "react"
import { act, render, screen } from "@testing-library/react"
import axe from "axe-core"
import { afterEach, describe, expect, it, vi } from "vitest"

import { DUE_DATE_WORDS, DueDate } from "@/components/ui/due-date"
import { RelativeTime } from "@/components/ui/relative-time"
import { applyTailwind } from "./tailwind"

// W4-06 (D-99 proposed): the due mark and the relative time. Today is Friday 11 December 2026, the
// showcase queue's day; the browser renders the same marks on ?component=due-date and
// ?component=relative-time, both profiles and themes.
const TODAY = "2026-12-11"
const ZONE = "America/Toronto"

const due = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-slot="due-date"]')!
const shown = (element: HTMLElement) => element.querySelector('[aria-hidden="true"]:not([data-slot="badge-icon"])')?.textContent
const spoken = (element: HTMLElement) => element.querySelector(".sr-only")?.textContent

async function noViolations(container: HTMLElement) {
  const result = await axe.run(container, { rules: { region: { enabled: false } } })
  expect(result.violations.map((violation) => violation.id)).toEqual([])
}

afterEach(() => vi.useRealTimers())

describe("DueDate", () => {
  it("is a <time> with the day, its short form in the colour around it when nothing is near (P-12)", async () => {
    const { container } = render(<DueDate value="2026-12-18" today={TODAY} lang="fr" />)
    const mark = due(container)
    expect(mark.tagName).toBe("TIME")
    expect(mark).toHaveAttribute("datetime", "2026-12-18")
    expect(mark).toHaveAttribute("data-status", "none")
    expect(mark).toHaveAttribute("title", "vendredi 18 décembre 2026")
    expect(shown(mark)).toBe("ven. 18 déc.")
    expect(spoken(mark)).toBe("Échéance : vendredi 18 décembre 2026")
    // v5.2.0 (P-12): muted in a list's meta, which is muted itself; ink in a property's value (D-97),
    // where a muted date read as an empty "pick a date" field. Done stays muted (below).
    expect(mark.className).not.toContain("muted-foreground")
    expect(mark.className).not.toMatch(/(?:^|\s)text-\[(?:var|color)/)
    expect(mark.querySelector("svg")).toBeNull()
    await noViolations(container)
  })

  it("takes the muted colour of a list's meta and the ink of a property value (P-12)", async () => {
    const { container } = render(
      <div style={{ ["--muted-foreground" as string]: "rgb(1, 2, 3)" }}>
        <span data-testid="meta" style={{ color: "rgb(120, 110, 100)" }}>
          <DueDate value="2026-12-18" today={TODAY} lang="fr" />
        </span>
        <span data-testid="value" style={{ color: "rgb(20, 20, 20)" }}>
          <DueDate value="2026-12-18" today={TODAY} lang="fr" />
        </span>
      </div>,
    )
    const restore = await applyTailwind(container)
    const [meta, value] = Array.from(container.querySelectorAll<HTMLElement>('[data-slot="due-date"]'))
    expect(getComputedStyle(meta).color).toBe("rgb(120, 110, 100)")
    expect(getComputedStyle(value).color).toBe("rgb(20, 20, 20)")
    restore()
  })

  it("says Bientôt within 2 days and Aujourd'hui today, in ink, words alone (D-75)", () => {
    const soon = due(render(<DueDate value="2026-12-13" today={TODAY} lang="fr" />).container)
    expect(soon).toHaveAttribute("data-status", "soon")
    expect(shown(soon)).toBe("Bientôt")
    expect(spoken(soon)).toBe("Échéance : dimanche 13 décembre 2026, bientôt")
    expect(soon.className).toContain("text-[var(--foreground)]")
    expect(soon.querySelector("svg")).toBeNull()
    const today = due(render(<DueDate value={TODAY} today={TODAY} lang="fr" />).container)
    expect(shown(today)).toBe("Aujourd'hui")
    expect(spoken(today)).toBe("Échéance : vendredi 11 décembre 2026, aujourd'hui")
  })

  it("marks overdue as Badge B in the warning tone, the tone's fixed icon beside the word (D-65, D-72)", async () => {
    const { container } = render(<DueDate value="2026-12-09" today={TODAY} lang="fr" />)
    const mark = due(container)
    expect(mark.tagName).toBe("TIME")
    expect(mark).toHaveAttribute("data-status", "overdue")
    expect(mark).toHaveAttribute("data-variant", "icon")
    expect(mark.querySelector('[data-slot="badge-icon"]')).not.toBeNull()
    expect(mark.querySelector('[data-slot="badge-icon"]')).toHaveAttribute("aria-hidden", "true")
    expect(mark.querySelector('[data-slot="badge-icon"]')?.getAttribute("class")).toContain("text-[var(--tone-warning-foreground)]")
    expect(shown(mark)).toBe("En retard")
    expect(spoken(mark)).toBe("Échéance : mercredi 9 décembre 2026, en retard")
    await noViolations(container)
  })

  it("adds the date after the word in the full form", () => {
    expect(shown(due(render(<DueDate value="2026-12-09" today={TODAY} lang="fr" form="full" />).container))).toBe("En retard · mer. 9 déc.")
    expect(shown(due(render(<DueDate value="2026-12-12" today={TODAY} lang="fr" form="full" />).container))).toBe("Bientôt · sam. 12 déc.")
    expect(shown(due(render(<DueDate value="2026-12-18" today={TODAY} lang="fr" form="full" />).container))).toBe("ven. 18 déc.")
    expect(shown(due(render(<DueDate value="2027-01-05" today={TODAY} lang="fr" form="full" />).container))).toBe("mar. 5 janv.")
    expect(shown(due(render(<DueDate value="2027-08-20" today={TODAY} lang="fr" form="full" />).container))).toBe("ven. 20 août 2027")
  })

  it("drops the status once done, the date muted", () => {
    const mark = due(render(<DueDate value="2026-12-09" done today={TODAY} lang="fr" />).container)
    expect(mark).toHaveAttribute("data-status", "done")
    expect(mark).not.toHaveAttribute("data-variant")
    expect(shown(mark)).toBe("mer. 9 déc.")
    expect(spoken(mark)).toBe("Échéance : mercredi 9 décembre 2026")
    expect(mark.className).toContain("text-[var(--muted-foreground)]")
  })

  it("speaks the nearest lang, English when it starts with en, and takes words of its own", () => {
    const { container } = render(
      <div lang="en-CA">
        <DueDate value="2026-12-09" today={TODAY} form="full" />
      </div>,
    )
    expect(shown(due(container))).toBe("Overdue · Wed, Dec 9")
    expect(spoken(due(container))).toBe("Due Wednesday, December 9, 2026, overdue")
    const own = due(render(<DueDate value="2026-12-09" today={TODAY} lang="fr" words={{ overdue: "Échue" }} />).container)
    expect(shown(own)).toBe("Échue")
    expect(DUE_DATE_WORDS.fr.label("lundi 14 décembre 2026")).toBe("Échéance : lundi 14 décembre 2026")
  })

  it("moves at midnight on the shared minute when it reads the clock itself", () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-12-12T04:59:30Z")) // 23:59:30 on the 11th in Toronto
    const { container } = render(<DueDate value="2026-12-11" zone={ZONE} lang="fr" />)
    expect(shown(due(container))).toBe("Aujourd'hui")
    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(due(container)).toHaveAttribute("data-status", "overdue")
    expect(shown(due(container))).toBe("En retard")
  })

  it("forwards its ref to the <time>", () => {
    const ref = React.createRef<HTMLElement>()
    render(<DueDate ref={ref} value="2026-12-09" today={TODAY} />)
    expect(ref.current?.tagName).toBe("TIME")
  })
})

describe("RelativeTime", () => {
  const NOW = new Date("2026-12-11T17:00:00Z")
  const ago = (ms: number) => new Date(NOW.getTime() - ms)

  it("is a <time> with the words, the whole date in its title and its accessible text", async () => {
    const { container } = render(<RelativeTime value={ago(3 * 3_600_000)} now={NOW} zone={ZONE} lang="fr" />)
    const time = container.querySelector<HTMLElement>('[data-slot="relative-time"]')!
    expect(time.tagName).toBe("TIME")
    expect(time).toHaveAttribute("datetime", "2026-12-11T14:00:00.000Z")
    expect(time).toHaveAttribute("title", "vendredi 11 décembre 2026 à 9 h 00")
    expect(time.querySelector('[aria-hidden="true"]')?.textContent).toBe("il y a 3 heures")
    expect(time.querySelector(".sr-only")?.textContent).toBe("il y a 3 heures, vendredi 11 décembre 2026 à 9 h 00")
    expect(time.className).toContain("[font-variant-numeric:tabular-nums]")
    expect(time).not.toHaveAttribute("tabindex")
    await noViolations(container)
  })

  it("gives the day past 7 days, and English after the nearest lang", () => {
    const { container } = render(<RelativeTime value={ago(9 * 86_400_000)} now={NOW} zone={ZONE} lang="fr" />)
    expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe("mer. 2 déc.")
    const english = render(
      <p lang="en">
        <RelativeTime value={ago(26 * 3_600_000)} now={NOW} zone={ZONE} />
      </p>,
    )
    expect(english.container.querySelector('[aria-hidden="true"]')?.textContent).toBe("yesterday")
  })

  it("takes a Tab stop and a Tooltip only when focusable", async () => {
    const { container } = render(<RelativeTime value={ago(3 * 3_600_000)} now={NOW} zone={ZONE} lang="fr" focusable />)
    const time = container.querySelector<HTMLElement>('[data-slot="relative-time"]')!
    expect(time).toHaveAttribute("tabindex", "0")
    expect(time).not.toHaveAttribute("title")
    expect(time.className).toContain("focus-visible:outline-[length:var(--focus-ring-width,2px)]")
    act(() => time.focus())
    expect(await screen.findAllByText("vendredi 11 décembre 2026 à 9 h 00")).not.toHaveLength(0)
  })

  it("moves every mounted time on one shared minute", () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-12-11T17:00:10Z"))
    const { container } = render(
      <>
        <RelativeTime value="2026-12-11T16:59:00Z" lang="fr" />
        <RelativeTime value="2026-12-11T16:58:00Z" lang="fr" />
      </>,
    )
    const words = () => [...container.querySelectorAll('[data-slot="relative-time"] [aria-hidden="true"]')].map((node) => node.textContent)
    expect(words()).toEqual(["il y a 1 minute", "il y a 2 minutes"])
    expect(vi.getTimerCount()).toBe(1)
    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(words()).toEqual(["il y a 2 minutes", "il y a 3 minutes"])
  })

  it("renders nothing to read for a value that is not a date, and never throws", () => {
    const { container } = render(<RelativeTime value="not a date" lang="fr" />)
    const time = container.querySelector('[data-slot="relative-time"]')!
    expect(time).not.toHaveAttribute("datetime")
    expect(time.textContent).toBe("")
  })
})
