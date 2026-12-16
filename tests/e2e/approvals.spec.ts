import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import type { AddressInfo } from "node:net"
import AxeBuilder from "@axe-core/playwright"
import { expect, test as base, type Page } from "@playwright/test"
import { goto } from "./navigate"

// The approval tool (ECH-527, approvals/README.md) with the demo set, approvals/fixture-demo.json.
//
// The suite's own server (scripts/e2e-server.mjs) refuses to save answers: `vite preview` saves only
// when UD_APPROVALS_DIR is set. So this file serves the same build from a second `vite preview` in its
// own worker, with UD_APPROVALS_DIR pointing at a new temporary folder for each test, which the
// middleware reads on every request: no test ever writes into the repository's approvals/. The port is
// the first free one from APPROVALS_E2E_PORT (3262 by default). The tests of this file run one after
// another, so they share that one server.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
const FIRST_PORT = Number(process.env.APPROVALS_E2E_PORT || 3262)
const SET = "fixture-demo"

const test = base.extend<{ answersDir: string }, { approvalsBase: string }>({
  approvalsBase: [
    async ({}, use) => {
      const { preview } = await import("vite")
      const outDir = path.join(root, "dist-e2e", String(Number(process.env.E2E_PORT || 4173)))
      const server = await preview({
        configFile: path.join(root, "vite.config.ts"),
        logLevel: "warn",
        build: { outDir },
        preview: { host: "127.0.0.1", port: FIRST_PORT, strictPort: false, open: false },
      })
      const { port } = server.httpServer.address() as AddressInfo
      await use(`http://127.0.0.1:${port}`)
      await new Promise<void>((resolve) => server.httpServer.close(() => resolve()))
    },
    { scope: "worker" },
  ],
  answersDir: async ({}, use) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ud-approvals-e2e-"))
    const before = process.env.UD_APPROVALS_DIR
    process.env.UD_APPROVALS_DIR = dir
    await use(dir)
    if (before === undefined) delete process.env.UD_APPROVALS_DIR
    else process.env.UD_APPROVALS_DIR = before
    fs.rmSync(dir, { recursive: true, force: true })
  },
})

test.describe.configure({ mode: "default" })

const answers = (dir: string) => JSON.parse(fs.readFileSync(path.join(dir, `${SET}.answers.json`), "utf8")).answers as Record<string, { verdict: string; option?: string; note?: string }>
const itemTitle = (page: Page) => page.getByTestId("approve-item").getByRole("heading", { level: 2 })
const saved = (page: Page) => expect(page.getByTestId("approve-status")).toHaveText("Saved")

async function open(page: Page, url: string) {
  await goto(page, url)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Demo: how the approval tool works", { timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
}

/** Every frame has drawn its page: the DeviceFrame's "Loading frame" is gone. */
async function framesReady(page: Page) {
  await expect(page.locator(".showcase-device-loading")).toHaveCount(0, { timeout: 30_000 })
}

test.describe("on a desk, 1440, light", () => {
  test.use({ viewport: { width: 1440, height: 1000 } })

  // D-114 (proposed, lead's addition): the showcase's toolbar links to the tool, so it is reached
  // without typing the address.
  test("the showcase's toolbar has an Approvals link that opens the list of sets", async ({ page, approvalsBase }) => {
    await goto(page, `${approvalsBase}/?page=system`)
    const link = page.getByRole("link", { name: /Approvals/ })
    await expect(link).toBeVisible({ timeout: 30_000 })
    await expect(link).toHaveAttribute("href", "?approve")
    await link.click()
    await expect(page).toHaveURL(/\?approve$/)
    await expect(page.getByRole("link", { name: /Demo: how the approval tool works/ }).or(page.getByText("Demo: how the approval tool works")).first()).toBeVisible({ timeout: 30_000 })
  })

  test("the item in three live frames; A approves, the answers file holds it, the next item opens", async ({ page, approvalsBase, answersDir }, testInfo) => {
    await open(page, `${approvalsBase}/?approve=${SET}`)
    await expect(page.locator("html")).toHaveAttribute("data-design", "operations")
    await expect(page.getByTestId("approve-progress")).toHaveText("0 of 7 answered")
    await expect(itemTitle(page)).toHaveText("The side panel opens beside the job queue")

    // The showcase's own frames (?embed=1): light, dark and phone, side by side.
    const frames = page.getByTestId("approve-frame")
    await expect(frames).toHaveCount(3)
    await expect(frames.nth(0)).toHaveAttribute("src", /embed=1&page=ops-queue&design=operations&theme=light&.*viewport=desktop/)
    await expect(frames.nth(1)).toHaveAttribute("src", /theme=dark/)
    await expect(frames.nth(2)).toHaveAttribute("src", /viewport=mobile/)
    await expect(frames.nth(2)).toHaveAttribute("width", "375")
    await framesReady(page)
    await expect(page.frameLocator('[data-testid="approve-frame"] >> nth=1').locator("html")).toHaveAttribute("data-theme", "dark")
    await testInfo.attach("desk-1440", { body: await page.screenshot(), contentType: "image/png" })

    await page.keyboard.press("a")
    await saved(page)
    expect(answers(answersDir)["demo-queue-peek"]).toMatchObject({ verdict: "approved" })
    await expect(itemTitle(page)).toHaveText("A filter kept in the address")
    await expect(page.getByTestId("approve-progress")).toHaveText("1 of 7 answered")
    // The page's own params go into its frames: the queue opens on Ready alone.
    await expect(frames).toHaveCount(2)
    await expect(frames.first()).toHaveAttribute("src", /&status=ready(&|$)/)
    // The repository's approvals/ is never written by a test.
    expect(fs.existsSync(path.join(root, "approvals", `${SET}.answers.json`))).toBe(false)
  })

  test("a question: Recommended first and chosen, one click approves it; Needs a change keeps the owner's words", async ({ page, approvalsBase, answersDir }) => {
    await open(page, `${approvalsBase}/?approve=${SET}`)
    await page.getByLabel("Group").selectOption("questions")
    await expect(itemTitle(page)).toHaveText(`A clock beside "Bientôt" and "Aujourd'hui"?`)
    const options = page.getByTestId("approve-options").getByRole("radio")
    await expect(options.first()).toHaveAccessibleName("Words alone, Recommended, as built")
    await expect(options.first()).toHaveAttribute("aria-checked", "true")
    await page.getByRole("button", { name: "Approve recommended" }).click()
    await saved(page)
    expect(answers(answersDir)["demo-q-due"]).toMatchObject({ verdict: "approved", option: "a" })

    await expect(itemTitle(page)).toHaveText("When does a row's check show on a mouse?")
    await page.keyboard.press("n")
    const note = page.getByRole("textbox", { name: "What should change?" })
    await expect(note).toBeFocused()
    // A, N and L typed in the note stay in the note.
    await note.pressSequentially("Always show it, on a phone too. A, N, L")
    await expect(note).toHaveValue("Always show it, on a phone too. A, N, L")
    await expect(itemTitle(page)).toHaveText("When does a row's check show on a mouse?")
    await page.getByRole("button", { name: "Save note" }).click()
    await saved(page)
    expect(answers(answersDir)["demo-q-check"]).toMatchObject({ verdict: "change", option: "a", note: "Always show it, on a phone too. A, N, L" })
  })

  test("Approve this group asks once, says how many, and saves them all", async ({ page, approvalsBase, answersDir }) => {
    await open(page, `${approvalsBase}/?approve=${SET}`)
    await page.getByRole("button", { name: "Approve this group" }).click()
    const dialog = page.getByRole("dialog", { name: "Approve 2 items" })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole("button", { name: "Approve 2 items" })).toBeFocused()
    await dialog.getByRole("button", { name: "Approve 2 items" }).click()
    await expect(dialog).toBeHidden()
    await saved(page)
    expect(Object.keys(answers(answersDir))).toEqual(["demo-queue-peek", "demo-queue-ready"])
    await expect(itemTitle(page)).toHaveText("Buttons press and show their wait")
  })

  test("keys and focus: Left and Right move, the focus ring shows, and axe finds nothing", async ({ page, approvalsBase }) => {
    await open(page, `${approvalsBase}/?approve=${SET}`)
    await page.keyboard.press("ArrowRight")
    await expect(itemTitle(page)).toHaveText("A filter kept in the address")
    await page.keyboard.press("ArrowLeft")
    await expect(itemTitle(page)).toHaveText("The side panel opens beside the job queue")
    await page.keyboard.press("Shift")
    await page.getByTestId("approve-main").focus()
    expect(await page.getByTestId("approve-main").evaluate((element) => getComputedStyle(element).outlineStyle)).not.toBe("none")
    await framesReady(page)
    const result = await new AxeBuilder({ page }).exclude('[data-testid="approve-frame"]').analyze()
    expect(result.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([])
  })

  test("the server refuses an unknown item or option, and vite preview saves nothing without UD_APPROVALS_DIR", async ({ request, approvalsBase, answersDir }) => {
    const unknownItem = await request.post(`${approvalsBase}/approvals/${SET}/answer`, { data: { itemId: "nope", verdict: "approved" } })
    expect(unknownItem.status()).toBe(400)
    expect((await unknownItem.json()).error).toBe(`No item "nope" in ${SET}.`)
    const unknownOption = await request.post(`${approvalsBase}/approvals/${SET}/answer`, { data: { itemId: "demo-q-due", verdict: "approved", option: "z" } })
    expect((await unknownOption.json()).error).toBe('"z" is not an option of demo-q-due (a, b).')
    expect(fs.existsSync(path.join(answersDir, `${SET}.answers.json`))).toBe(false)

    delete process.env.UD_APPROVALS_DIR
    const refused = await request.post(`${approvalsBase}/approvals/${SET}/answer`, { data: { itemId: "demo-button", verdict: "approved" } })
    expect(refused.status()).toBe(403)
    expect((await refused.json()).error).toMatch(/UD_APPROVALS_DIR/)
    expect(fs.existsSync(path.join(root, "approvals", `${SET}.answers.json`))).toBe(false)
  })
})

test.describe("on a phone, 375 by touch, light", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })

  test("one frame with a Light / Dark / Phone switch, the bar at the foot in thumb reach, nothing sideways", async ({ page, approvalsBase, answersDir }, testInfo) => {
    await open(page, `${approvalsBase}/?approve=${SET}`)
    const frames = page.getByTestId("approve-frame")
    await expect(frames).toHaveCount(1)
    const frame = page.frameLocator('[data-testid="approve-frame"]')
    await framesReady(page)
    await expect(frame.locator("html")).toHaveAttribute("data-theme", "light")
    await page.getByRole("radio", { name: "Dark" }).tap()
    await expect(frame.locator("html")).toHaveAttribute("data-theme", "dark")
    await page.getByRole("radio", { name: "Phone" }).tap()
    await expect(frames).toHaveAttribute("width", "375")
    await expect(frame.locator("html")).toHaveAttribute("data-theme", "light")

    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
    // The bar stays at the foot of the screen; Approve is on its bottom row, every button 44px or more.
    const bar = await page.getByTestId("approve-bar").boundingBox()
    const main = await page.getByTestId("approve-main").boundingBox()
    expect(bar && bar.y + bar.height).toBeCloseTo(812, 0)
    expect(main && 812 - (main.y + main.height)).toBeLessThan(24)
    for (const button of await page.getByTestId("approve-bar").getByRole("button").all()) {
      expect((await button.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44)
    }
    await testInfo.attach("phone-375", { body: await page.screenshot(), contentType: "image/png" })

    await page.getByTestId("approve-main").tap()
    await saved(page)
    expect(answers(answersDir)["demo-queue-peek"]).toMatchObject({ verdict: "approved" })
    await expect(itemTitle(page)).toHaveText("A filter kept in the address")
    const result = await new AxeBuilder({ page }).exclude('[data-testid="approve-frame"]').analyze()
    expect(result.violations.map((violation) => violation.id)).toEqual([])
  })
})
