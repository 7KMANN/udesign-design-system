import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { CircleCheck, MessageSquare } from "lucide-react"
import { beforeEach, describe, expect, it } from "vitest"

import { Timeline, TimelineComment, TimelineDay, TimelineHidden, TimelineItem, timelineDayLabel } from "@/components/ui/timeline"

// W4-26 (D-101 proposed): a record's activity. Now is Friday 11 December 2026 at 12:00 in Toronto.
// The 28rem container and the thread are drawn by css/components.css: the browser checks them on
// ?component=timeline and in tests/e2e/record.spec.ts.
const NOW = "2026-12-11T17:00:00Z"
const ZONE = "America/Toronto"

async function noViolations(container: HTMLElement) {
  const result = await axe.run(container, { rules: { region: { enabled: false } } })
  expect(result.violations.map((violation) => violation.id)).toEqual([])
}

beforeEach(() => {
  document.documentElement.lang = "fr-CA"
})

const Feed = ({ condensed = false }: { condensed?: boolean }) => (
  <Timeline condensed={condensed}>
    <TimelineDay label={timelineDayLabel("2026-12-11", "2026-12-11")}>
      <TimelineItem icon={<CircleCheck />} tone="success" who="Maya" what="a changé le statut à Prêt" at="2026-12-11T14:00:00Z" now={NOW} zone={ZONE} />
      <TimelineItem
        icon={<MessageSquare />}
        who="Jules"
        what="a commenté"
        at="2026-12-11T13:00:00Z"
        now={NOW}
        zone={ZONE}
        actions={<button type="button">Répondre</button>}
      >
        <p>Le fil argent, pas le blanc.</p>
      </TimelineItem>
    </TimelineDay>
    <TimelineDay label={timelineDayLabel("2026-12-09", "2026-12-11")}>
      <TimelineItem who="Jules" what="a assigné Maya" at="2026-12-09T15:00:00Z" now={NOW} zone={ZONE} />
      <TimelineHidden>
        <TimelineItem who="Kaleb" what="a reçu les tuques" at="2026-12-09T14:00:00Z" now={NOW} zone={ZONE} />
        <TimelineItem who="Jules" what="a joint la maquette" at="2026-12-09T13:30:00Z" now={NOW} zone={ZONE} />
      </TimelineHidden>
      <TimelineItem who="Jules" what="a créé la commande" at="2026-12-09T13:00:00Z" now={NOW} zone={ZONE} />
    </TimelineDay>
    <TimelineComment>
      <textarea aria-label="Commentaire" />
    </TimelineComment>
  </Timeline>
)

describe("timelineDayLabel", () => {
  it("says today, yesterday, else the weekday and the date with a capital, the year when not this one", () => {
    expect(timelineDayLabel("2026-12-11", "2026-12-11")).toBe("Aujourd'hui")
    expect(timelineDayLabel("2026-12-10", "2026-12-11")).toBe("Hier")
    expect(timelineDayLabel("2026-12-09", "2026-12-11")).toBe("Mercredi 9 décembre")
    expect(timelineDayLabel("2025-12-29", "2026-01-02")).toBe("Lundi 29 décembre 2025")
    expect(timelineDayLabel("2026-12-09", "2026-12-11", "en")).toBe("Wednesday, December 9")
    expect(timelineDayLabel("2026-12-10", "2026-12-11", "en")).toBe("Yesterday")
    expect(timelineDayLabel("hier", "2026-12-11")).toBe("hier")
  })
})

describe("Timeline", () => {
  it("is days of <h3> over an <ol>, each event an <li>: a badge hidden from a screen reader, who, what and when", async () => {
    const { container } = render(<Feed />)
    const timeline = container.querySelector('[data-slot="timeline"]')!
    expect(timeline).toHaveClass("ud-timeline")
    expect(timeline).not.toHaveAttribute("data-condensed")
    expect(screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual(["Aujourd'hui", "Mercredi 9 décembre"])
    const lists = screen.getAllByRole("list")
    expect(lists.map((list) => list.tagName)).toEqual(["OL", "OL"])
    const first = lists[0].querySelector("li")!
    expect(first).toHaveClass("ud-timeline-item")
    const badge = first.querySelector(".ud-timeline-badge")!
    expect(badge).toHaveAttribute("aria-hidden", "true")
    expect(badge).toHaveAttribute("data-tone", "success")
    expect(first.querySelector(".ud-timeline-who")).toHaveTextContent("Maya")
    const time = first.querySelector("time.ud-timeline-time")!
    expect(time).toHaveAttribute("datetime", "2026-12-11T14:00:00.000Z")
    expect(time.querySelector('[aria-hidden="true"]')).toHaveTextContent("il y a 3 heures")
    // Not a Tab stop in a feed: one stop per event is too many.
    expect(time).not.toHaveAttribute("tabindex")
    // The actions and the comment's body sit in the event's body.
    const comment = lists[0].querySelectorAll("li")[1]
    expect(comment.querySelector(".ud-timeline-actions")).toContainElement(screen.getByRole("button", { name: "Répondre" }))
    expect(comment.querySelector(".ud-timeline-more")).toHaveTextContent("Le fil argent, pas le blanc.")
    expect(container.querySelector('[data-slot="timeline-comment"]')).toHaveClass("ud-timeline-comment")
    await noViolations(container)
  })

  it("condensed marks itself for the 16px badge", () => {
    const { container } = render(<Feed condensed />)
    expect(container.querySelector(".ud-timeline")).toHaveAttribute("data-condensed", "")
  })

  it("hidden events fold behind a button with aria-expanded; shown, the focus moves to the first", async () => {
    const user = userEvent.setup()
    const { container } = render(<Feed />)
    expect(screen.queryByText("a reçu les tuques")).toBeNull()
    const more = screen.getByRole("button", { name: "2 événements masqués" })
    expect(more).toHaveAttribute("aria-expanded", "false")
    expect(more).toHaveClass("ud-timeline-toggle")
    expect(more.closest("li")).toHaveClass("ud-timeline-hidden")
    await user.click(more)
    expect(more).toHaveAttribute("aria-expanded", "true")
    expect(more).toHaveAccessibleName("Masquer 2 événements")
    const revealed = screen.getByText("a reçu les tuques").closest("li")!
    expect(revealed).toHaveFocus()
    expect(revealed).toHaveAttribute("tabindex", "-1")
    expect(more.getAttribute("aria-controls")).toBe(revealed.id)
    // In order, after the button, in the same list.
    const items = [...revealed.parentElement!.children].map((li) => li.textContent)
    expect(items.findIndex((text) => text?.includes("a reçu les tuques"))).toBe(items.findIndex((text) => text?.includes("Masquer")) + 1)
    await noViolations(container)
    await user.click(more)
    expect(screen.queryByText("a reçu les tuques")).toBeNull()
    expect(more).toHaveFocus()
  })

  it("says one hidden event in the singular, and speaks English after the nearest lang", () => {
    render(
      <div lang="en">
        <Timeline>
          <TimelineDay label="Today">
            <TimelineHidden>
              <TimelineItem what="Order created" at={NOW} now={NOW} />
            </TimelineHidden>
          </TimelineDay>
        </Timeline>
      </div>,
    )
    expect(screen.getByRole("button", { name: "1 hidden event" })).toBeInTheDocument()
  })
})
