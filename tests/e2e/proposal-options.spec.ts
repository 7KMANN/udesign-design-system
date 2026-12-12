import { expect, test } from "@playwright/test"
import type { FrameLocator, Page } from "@playwright/test"
import { readFileSync } from "node:fs"

// ECH-527: Kaleb's two open questions on proposal A, staged as options that layer on A
// (proposals/a-opt-*). One compare address per question shows its three options side by side.
const proposals = JSON.parse(readFileSync(new URL("../../proposals/index.json", import.meta.url), "utf8")) as {
  slug: string
  question?: string
  option?: string
}[]
const optionsFor = (question: string) => proposals.filter((proposal) => proposal.question === question)

const LINES = ["Lists none, tables light", "No lines anywhere", "Light lines everywhere"]
const DENSITY = ["44 default, 36 toggle on big tables", "One height, 44", "Set per screen by us"]

const compareUrl = (page: string, question: string, theme = "light") =>
  `/?page=${page}&design=operations&theme=${theme}&viewport=desktop&tokens=current&compare=1&frames=${optionsFor(question)
    .map((proposal) => `current:${proposal.slug}`)
    .join(",")}`

async function openCompare(page: Page, url: string) {
  await page.goto(url)
  const frames = page.getByTestId("compare-frame")
  await expect(frames).toHaveCount(3)
  await expect(page.getByRole("status").filter({ hasText: "Loading frame" })).toHaveCount(0, { timeout: 60_000 })
  for (const index of [0, 1, 2]) {
    await expect(frames.nth(index).contentFrame().locator("#proposal-link")).toHaveAttribute("data-state", "ready")
  }
  return [0, 1, 2].map((index) => frames.nth(index).contentFrame())
}

// The bottom line of the first body row of a data table, and of the first job queue row.
const tableRowLine = (frame: FrameLocator) =>
  frame
    .locator('[data-slot="table-body"] > [data-slot="table-row"][data-job]')
    .first()
    .evaluate((row) => {
      const cell = getComputedStyle(row.querySelector("td")!)
      return `${cell.borderBottomWidth} ${cell.borderBottomStyle} ${cell.borderBottomColor}`
    })
const queueRowLine = (frame: FrameLocator) =>
  frame.locator(".oq-row").first().evaluate((row) => getComputedStyle(row).borderBottomWidth)
const tableRowHeight = (frame: FrameLocator) =>
  frame
    .locator('[data-slot="table-body"] > [data-slot="table-row"][data-job]')
    .first()
    .evaluate((row) => row.getBoundingClientRect().height)

test("the index lists each question's three options, in Kaleb's words", () => {
  expect(optionsFor("Row lines").map((proposal) => proposal.option)).toEqual(LINES)
  expect(optionsFor("Density").map((proposal) => proposal.option)).toEqual(DENSITY)
})

for (const question of [
  { name: "Row lines", page: "ops-table", labels: LINES },
  { name: "Row lines", page: "ops-queue", labels: LINES },
  { name: "Density", page: "ops-table", labels: DENSITY },
]) {
  test(`${question.name} on ${question.page}: three labelled frames, no sideways scroll at 1280 or 375`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openCompare(page, compareUrl(question.page, question.name))
    const titles = page.getByTestId("compare-frame-title")
    await expect(titles).toHaveText(question.labels)
    for (const index of [0, 1, 2]) await expect(titles.nth(index)).toBeVisible()
    await expect(page.getByTestId("compare-question")).toContainText(`Open question: ${question.name}.`)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

    await page.setViewportSize({ width: 375, height: 812 })
    await expect(titles).toHaveText(question.labels)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  })
}

test("row lines: tables light draws a 1px divider under table rows and none under queue rows", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const [tables, none, all] = await openCompare(page, compareUrl("ops-table", "Row lines"))
  expect(await tableRowLine(tables)).toBe("1px solid rgb(228, 222, 208)")
  expect(await tableRowLine(none)).toMatch(/^0px /)
  expect(await tableRowLine(all)).toBe("1px solid rgb(228, 222, 208)")

  const [queueTables, queueNone, queueAll] = await openCompare(page, compareUrl("ops-queue", "Row lines"))
  expect(await queueRowLine(queueTables)).toBe("0px")
  expect(await queueRowLine(queueNone)).toBe("0px")
  expect(await queueRowLine(queueAll)).toBe("1px")
})

test("row lines in dark: the divider is A's dark divider", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const [tables] = await openCompare(page, compareUrl("ops-table", "Row lines", "dark"))
  expect(await tableRowLine(tables)).toBe("1px solid rgb(71, 64, 54)")
})

test("density: the Compact switch takes the table's rows to 36px; one height stays 44; per screen is 36 with no control", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const [toggle, one, perScreen] = await openCompare(page, compareUrl("ops-table", "Density"))

  const compact = toggle.getByRole("switch", { name: "Compact rows" })
  await expect(compact).toBeVisible()
  await expect(compact).toHaveAttribute("aria-checked", "false")
  expect(await tableRowHeight(toggle)).toBe(44)
  await compact.click()
  await expect(compact).toHaveAttribute("aria-checked", "true")
  await expect.poll(() => tableRowHeight(toggle)).toBe(36)
  // The header row stays 36: it holds the 32px sort buttons.
  expect(await toggle.locator('[data-slot="table-header"] [data-slot="table-head"]').first().evaluate((head) => head.getBoundingClientRect().height)).toBe(36)

  await expect(one.getByRole("switch", { name: "Compact rows" })).toBeHidden()
  expect(await tableRowHeight(one)).toBe(44)

  await expect(perScreen.getByRole("switch", { name: "Compact rows" })).toBeHidden()
  await expect(perScreen.locator("[data-density-control]")).toBeHidden()
  expect(await tableRowHeight(perScreen)).toBe(36)
})

test("A on a mouse from md: every control is 32px, toolbar and compact included; 44 below md", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("/?page=ops-table&design=operations&theme=light&viewport=desktop&tokens=current&proposal=a-quiet-canvas")
  await expect(page.locator("#proposal-link")).toHaveAttribute("data-state", "ready")
  const heights = () =>
    page.evaluate(() => {
      const visible = (element: Element) => element.getBoundingClientRect().height > 0
      const height = (selector: string) =>
        [...document.querySelectorAll(selector)].filter(visible).map((element) => element.getBoundingClientRect().height)
      return {
        search: height('[data-slot="app-shell-toolbar"] input[type="search"]'),
        select: height('[data-slot="app-shell-toolbar"] [data-slot="native-select"] > select'),
        sort: height('[data-slot="table-header"] [data-slot="button"]'),
        nav: height('nav[aria-label="Main"] a'),
      }
    })
  const desk = await heights()
  for (const list of Object.values(desk)) {
    expect(list.length).toBeGreaterThan(0)
    for (const value of list) expect(value).toBe(32)
  }

  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto("/?page=ops-table&design=operations&theme=light&viewport=mobile&tokens=current&proposal=a-quiet-canvas")
  await expect(page.locator("#proposal-link")).toHaveAttribute("data-state", "ready")
  const phone = await page.evaluate(() =>
    [...document.querySelectorAll('[data-slot="app-shell-toolbar"] input[type="search"], [data-slot="app-shell-toolbar"] [data-slot="button"]')]
      .filter((element) => element.getBoundingClientRect().height > 0)
      .map((element) => element.getBoundingClientRect().height),
  )
  expect(phone.length).toBeGreaterThan(0)
  for (const value of phone) expect(value).toBe(44)
})

test("two-frame compare addresses still work, titled Frame 1 and Frame 2", async ({ page }) => {
  await page.goto("/?page=ops-queue&viewport=desktop&compare=1&frames=current:none,current:a-quiet-canvas")
  await expect(page.getByTestId("compare-frame")).toHaveCount(2)
  await expect(page.getByTestId("compare-frame-title")).toHaveText(["Frame 1", "Frame 2"])
  await expect(page.getByTestId("compare-question")).toHaveCount(0)
})
