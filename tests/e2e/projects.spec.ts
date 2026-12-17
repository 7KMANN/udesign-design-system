import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import zlib from "node:zlib"
import { fileURLToPath } from "node:url"
import type { AddressInfo } from "node:net"
import AxeBuilder from "@axe-core/playwright"
import { expect, test as base, type Page } from "@playwright/test"
import { goto } from "./navigate"

// The projects gallery (ECH-580, projects/README.md) against a fixture: one manifest and its
// screenshots, written into a new temporary folder, never the repository's projects/ or the real
// screenshots. This file serves the suite's build from its own `vite preview` in its worker, with
// UD_PROJECTS_DIR and UD_PROJECTS_SHOTS_DIR pointing at the fixture (the middleware reads them on every
// request), on the first free port from PROJECTS_E2E_PORT (3481 by default).

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
const FIRST_PORT = Number(process.env.PROJECTS_E2E_PORT || 3481)

/** A PNG of one colour, as tall as asked, so a cut and a whole page differ. */
function png(width: number, height: number, rgb: [number, number, number]): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const length = Buffer.alloc(4)
    length.writeUInt32BE(data.length, 0)
    const body = Buffer.concat([Buffer.from(type, "ascii"), data])
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(zlib.crc32(body) >>> 0, 0)
    return Buffer.concat([length, body, crc])
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 2
  const row = Buffer.alloc(width * 3 + 1)
  for (let x = 0; x < width; x++) row.set(rgb, 1 + x * 3)
  const rows = Buffer.concat(Array.from({ length: height }, () => row))
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", header), chunk("IDAT", zlib.deflateSync(rows)), chunk("IEND", Buffer.alloc(0))])
}

const BEFORE: [number, number, number] = [230, 200, 160]
const AFTER: [number, number, number] = [120, 160, 200]

const shot = (look: string, width: number, theme: "light" | "dark", name: string, w: number, h: number) => ({ look, width, theme, src: `demo/${look}/${name}`, w, h })

const MANIFEST = {
  id: "demo",
  name: "Demo product",
  what: "A product the tests made up.",
  repo: "demo",
  profile: "operations",
  version: "v5.0.0",
  updated: "2026-12-17",
  order: 1,
  compare: "before-after",
  looks: [
    { id: "before", label: "Before", version: "v3.8.0" },
    { id: "v4", label: "v4.0.0", version: "v4.0.0" },
    { id: "after", label: "v5.0.0", version: "v5.0.0" },
  ],
  screens: [
    {
      id: "home",
      title: "Home",
      shots: [
        shot("before", 1280, "light", "home-1280.png", 1280, 800),
        shot("before", 375, "light", "home-375.png", 375, 812),
        shot("v4", 1280, "light", "home-1280.png", 1280, 800),
        shot("after", 1280, "light", "home-light-1280.png", 1280, 2400),
        shot("after", 1280, "dark", "home-dark-1280.png", 1280, 2400),
        shot("after", 375, "light", "home-light-375.png", 375, 2000),
        shot("after", 375, "dark", "home-dark-375.png", 375, 2000),
      ],
    },
    {
      id: "settings",
      title: "Settings",
      shots: [shot("before", 375, "light", "settings-375.png", 375, 812), shot("after", 375, "light", "settings-light-375.png", 375, 812)],
    },
    {
      id: "new-screen",
      title: "A new screen",
      shots: [shot("after", 375, "light", "new-light-375.png", 375, 812)],
    },
  ],
}

function writeFixture(dir: string) {
  const projects = path.join(dir, "projects")
  const shots = path.join(dir, "shots")
  fs.mkdirSync(projects, { recursive: true })
  fs.writeFileSync(path.join(projects, "demo.json"), JSON.stringify(MANIFEST, null, 2))
  for (const screen of MANIFEST.screens) {
    for (const entry of screen.shots) {
      const file = path.join(shots, entry.src)
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fs.writeFileSync(file, png(entry.w, entry.h, entry.look === "before" ? BEFORE : AFTER))
    }
  }
  fs.writeFileSync(path.join(dir, "secret.png"), png(4, 4, [0, 0, 0]))
  return { projects, shots }
}

const test = base.extend<{ fixture: { projects: string; shots: string } }, { projectsBase: string }>({
  projectsBase: [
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
  fixture: async ({}, use) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ud-projects-e2e-"))
    const folders = writeFixture(dir)
    const before = { projects: process.env.UD_PROJECTS_DIR, shots: process.env.UD_PROJECTS_SHOTS_DIR }
    process.env.UD_PROJECTS_DIR = folders.projects
    process.env.UD_PROJECTS_SHOTS_DIR = folders.shots
    await use(folders)
    for (const [key, value] of [["UD_PROJECTS_DIR", before.projects], ["UD_PROJECTS_SHOTS_DIR", before.shots]] as const) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
    fs.rmSync(dir, { recursive: true, force: true })
  },
})

test.describe.configure({ mode: "default" })

async function open(page: Page, url: string, heading: string) {
  await goto(page, url)
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading, { timeout: 30_000 })
  await page.evaluate(() => document.fonts.ready)
}

/** A screen's pictures have arrived: no placeholder left, each image decoded. (The pictures load lazily, so only a screen in view is waited for.) */
async function picturesReady(page: Page, screen = "home") {
  const scope = page.locator(`[data-testid=project-screen][data-screen="${screen}"]`)
  await scope.scrollIntoViewIfNeeded()
  await expect(scope.locator("[data-testid=project-shot] [data-slot=skeleton]")).toHaveCount(0, { timeout: 30_000 })
  await expect.poll(() => scope.locator("[data-testid=project-shot] img").evaluateAll((images) => images.every((image) => (image as HTMLImageElement).naturalWidth > 0))).toBe(true)
}

const screens = (page: Page) => page.getByTestId("project-screen")
const shots = (page: Page, screen: string) => page.locator(`[data-testid=project-screen][data-screen="${screen}"] [data-testid=project-shot] img`)

test.describe("on a desk, 1440, light", () => {
  test.use({ viewport: { width: 1440, height: 1000 } })

  test("the showcase's toolbar links to the gallery, and the list opens a project", async ({ page, projectsBase, fixture }) => {
    void fixture
    await goto(page, `${projectsBase}/?page=system`)
    const link = page.getByTestId("projects-link")
    await expect(link).toBeVisible({ timeout: 30_000 })
    await expect(link).toHaveAttribute("href", "?projects")
    await link.click()
    await expect(page).toHaveURL(/\?projects$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Projects", { timeout: 30_000 })
    const card = page.getByTestId("project-card")
    await expect(card).toHaveCount(1)
    await expect(card).toContainText("Demo product")
    await expect(card).toContainText("3 screens: Before, then v4.0.0, then v5.0.0")
    // The card's picture is the after look's first window, cut on the server.
    await expect(card.locator("img")).toHaveAttribute("src", "/projects/shots/demo/after/home-light-1280.png?top=800")
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await card.click()
    await expect(page).toHaveURL(/\?projects=demo$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Demo product")
  })

  test("before and after sit side by side, phone first, and every filter redraws at once", async ({ page, projectsBase, fixture }) => {
    void fixture
    await open(page, `${projectsBase}/?projects=demo`, "Demo product")
    await expect(page.getByTestId("project-count")).toHaveText("3 of 3 screens at 375, light")
    await expect(page.getByRole("radio", { name: "375" })).toHaveAttribute("aria-checked", "true")
    await picturesReady(page)

    const [left, right] = await shots(page, "home").all()
    const a = (await left.boundingBox())!
    const b = (await right.boundingBox())!
    expect(Math.abs(a.y - b.y)).toBeLessThan(2)
    expect(b.x).toBeGreaterThan(a.x + a.width)
    // A phone shot stays phone-sized on a desk.
    expect(Math.round(a.width)).toBeLessThanOrEqual(375)
    // The new screen has no before: the frame says so.
    await expect(page.locator('[data-screen="new-screen"] [data-testid=project-missing]')).toHaveText("No shot of this screen in Before")

    // Width: the frames change before anything else, and the address follows.
    await page.getByRole("radio", { name: "1280" }).click()
    await expect(page.getByTestId("project-count")).toHaveText("1 of 3 screens at 1280, light")
    await expect(page).toHaveURL(/\?projects=demo&width=1280$/)
    await expect(shots(page, "home").nth(1)).toHaveAttribute("src", "/projects/shots/demo/after/home-light-1280.png?top=800")

    // Whole page: the full picture, and back.
    const whole = page.getByTestId("project-whole")
    await whole.click()
    await expect(whole).toHaveAttribute("aria-pressed", "true")
    await expect(shots(page, "home").nth(1)).toHaveAttribute("src", "/projects/shots/demo/after/home-light-1280.png")
    await picturesReady(page)
    expect((await shots(page, "home").nth(1).boundingBox())!.height).toBeGreaterThan(900)
    await whole.click()
    await expect(whole).toHaveAttribute("aria-pressed", "false")

    // Theme: the page turns dark with the shots; the before look had no dark, so it shows light and says so.
    await page.getByRole("radio", { name: "Dark" }).click()
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
    await expect(page).toHaveURL(/width=1280&theme=dark$/)
    await expect(page.locator('[data-screen="home"] [data-testid=project-shot]').first()).toContainText("Before, v3.8.0: light, no dark shot")
    await picturesReady(page)
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  })

  test("with more than two looks, any two compare, and the address keeps them", async ({ page, projectsBase, fixture }) => {
    void fixture
    await open(page, `${projectsBase}/?projects=demo&width=1280`, "Demo product")
    const before = page.getByTestId("project-before")
    const after = page.getByTestId("project-after")
    await expect(before).toHaveValue("before")
    await expect(after).toHaveValue("after")
    await before.selectOption("v4")
    await expect(page).toHaveURL(/before=v4/)
    await expect(shots(page, "home").first()).toHaveAttribute("src", "/projects/shots/demo/v4/home-1280.png")
    // Choosing the look on the other side swaps them, so a look is never compared with itself.
    await after.selectOption("v4")
    await expect(before).toHaveValue("after")
    await expect(after).toHaveValue("v4")
    await page.reload()
    await expect(page.getByTestId("project-before")).toHaveValue("after", { timeout: 30_000 })
    await expect(page.getByTestId("project-after")).toHaveValue("v4")
  })

  test("the server refuses a picture outside the screenshots folder, and the page says when the folder is missing", async ({ page, projectsBase, fixture }) => {
    for (const address of ["/projects/shots/..%2Fsecret.png", "/projects/shots/demo%2F..%2F..%2Fsecret.png", "/projects/shots/C:%2FWindows%2Fwin.png"]) {
      expect((await page.request.get(`${projectsBase}${address}`)).status(), address).toBe(400)
    }
    expect((await page.request.get(`${projectsBase}/projects/shots/demo/after/home-light-375.png`)).status()).toBe(200)

    process.env.UD_PROJECTS_SHOTS_DIR = path.join(fixture.shots, "missing")
    await open(page, `${projectsBase}/?projects`, "Projects")
    await expect(page.getByRole("alert").or(page.getByText("The screenshots folder is not there"))).toBeVisible()
    await page.getByTestId("project-card").click()
    await expect(page.getByText("The screenshots folder is not there")).toBeVisible({ timeout: 30_000 })
    await expect(page.getByText(/Could not load demo\//).first()).toBeVisible()
  })
})

test.describe("on a phone, 375 by touch, light", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })

  test("before above after, the filters in reach while the screens scroll, nothing wider than the phone", async ({ page, projectsBase, fixture }) => {
    void fixture
    await open(page, `${projectsBase}/?projects=demo`, "Demo product")
    await picturesReady(page)
    const [top, bottom] = await shots(page, "home").all()
    const a = (await top.boundingBox())!
    const b = (await bottom.boundingBox())!
    expect(b.y).toBeGreaterThanOrEqual(a.y + a.height)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)

    await page.locator('[data-screen="new-screen"]').scrollIntoViewIfNeeded()
    const filters = page.getByTestId("project-filters")
    await expect(filters).toBeInViewport()
    expect((await filters.boundingBox())!.y).toBeLessThan(2)

    await page.getByRole("radio", { name: "Dark" }).tap()
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark")
    await expect(page.getByTestId("project-count")).toHaveText("1 of 3 screens at 375, dark")
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  })
})
