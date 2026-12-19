import fs from "node:fs"
import path from "node:path"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeAll, describe, expect, it } from "vitest"

import App from "../../showcase/src/App"
import { STATUS } from "../../showcase/src/pages/ops/queue-data"

// v5.2.0 slice 3: the ops reference pages (the job queue, the floor) and the list inset. The look in a
// browser is tests/e2e/v520-navigation.spec.ts; here, what the pages render and the rules they ship.

const root = process.cwd()
const open = (search: string) => window.history.replaceState(null, "", `/${search}`)
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
/** The declarations of every rule whose selector list holds selector (commas inside parentheses kept). */
const rule = (css: string, selector: string) =>
  [...css.matchAll(/([^{}]*)\{([^{}]*)\}/g)]
    .filter((m) => m[1].split(/,(?![^(]*\))/).some((part) => part.trim() === selector))
    .map((m) => m[2])
    .join(";")

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: query.includes("min-width") || query.includes("fine") || query.includes("hover: hover"),
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
})

afterEach(() => open(""))

describe("the queue's statuses (trivia)", () => {
  it("draws Blanks ordered and In production in two tones, the word still carrying each", () => {
    expect(STATUS["blanks-ordered"].tone).toBe("info")
    expect(STATUS["in-production"].tone).toBe("progress")
    expect(STATUS["blanks-ordered"].label).toBe("Blanks ordered")
  })
})

describe("the queue's list inset (P-10)", () => {
  const css = read("showcase/src/pages/ops/ops-queue.css")

  it("starts the rows on the page's inset, --surface-padding, as every list does", () => {
    expect(rule(css, "#queue-list")).toMatch(/--list-row-padding-x:\s*var\(--surface-padding, 1rem\)/)
  })
})

describe("the queue's phone rows (P-19)", () => {
  const css = read("showcase/src/pages/ops/ops-queue.css")

  it("stacked, the owner is its 24px avatar alone: the name leaves the sight, so the status lines up", () => {
    const stacked = css.slice(css.indexOf("@container ud-list-rows (max-width: 39.98rem)"))
    expect(stacked).not.toMatch(/\.oq-owner \[data-slot="avatar"\]\s*\{\s*display:\s*none/)
    expect(rule(stacked, '.oq-owner [data-slot="avatar"]')).toMatch(/display:\s*inline-flex/)
    const name = rule(stacked, '.oq-owner .oq-person-name')
    expect(name).toMatch(/clip-path:\s*inset\(50%\)/)
    expect(name).toMatch(/position:\s*absolute/)
  })
})

describe("the job queue's band (P-04)", () => {
  it("shows no keycap legend and no sort sentence; the list names its keys", async () => {
    open("?page=ops-queue")
    const { container } = render(<App />)
    await screen.findByRole("heading", { level: 1, name: "Job queue" })
    expect(container.querySelectorAll('[data-slot="kbd"]')).toHaveLength(0)
    expect(screen.queryByText(/soonest due first/)).toBeNull()
    expect(container.querySelector('[data-testid="queue-count"]')).toBeNull()
    expect(container.querySelector("#queue-list")).toHaveAttribute("aria-keyshortcuts", "J K X Enter Escape")
  })

  it("says how many of the view's jobs a search leaves, and nothing when it leaves none", async () => {
    const user = userEvent.setup()
    open("?page=ops-queue")
    const { container } = render(<App />)
    await screen.findByRole("heading", { level: 1, name: "Job queue" })
    const search = screen.getAllByRole("searchbox", { name: /Search jobs/ })[0]
    await user.type(search, "embroidered")
    const band = container.querySelector('[data-testid="queue-count"]')
    const shown = container.querySelectorAll('#queue-list [data-slot="list-row"]').length
    expect(band).toHaveTextContent(new RegExp(`^${shown} of 14 jobs$`))
    await user.type(search, " zzz")
    expect(container.querySelector('[data-testid="queue-count"]')).toBeNull()
  })
})
