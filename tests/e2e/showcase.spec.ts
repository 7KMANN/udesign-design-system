import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { readFileSync } from "node:fs"

// The proposals the showcase lists (ECH-527): the live ones, with no status (proposals/README.md).
// A proposal's stylesheet may not be written yet: the tests below read only the <link>, never what
// it styles. Since wave 1 none is live (W1-08), so the tests that pick one wait for the next.
const index = JSON.parse(readFileSync(new URL("../../proposals/index.json", import.meta.url), "utf8")) as {
  slug: string
  pitch: string
  recommended: boolean
  status?: "in-base" | "answered" | "archived"
}[]
const proposals = index.filter((proposal) => !proposal.status)
const retired = index.filter((proposal) => proposal.status)
const recommended = (proposals.find((proposal) => proposal.recommended) ?? proposals[0])
const NO_LIVE_PROPOSAL = "no proposal is live since wave 1 (W1-08); this runs again with the next one"
// v3.10.0 is built but not tagged: the showcase serves its tokens frozen (W1-15, Δ-71), and compare
// opens on it beside the worktree. Once the release has its history snapshot, this goes.
const FROZEN = "v3.10.0"
const FROZEN_HREF = `frozen/${FROZEN}/tokens.css`
const newestRelease = async (page: Page) => {
  await expect(page.getByTestId("tokens-select").locator("option")).not.toHaveCount(1)
  return (await page.evaluate(() => (window as unknown as { UD_VERSIONS?: string[] }).UD_VERSIONS?.[0])) as string
}

const viewports = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 1000 },
]

for (const viewport of viewports) {
  test(`${viewport.name} showcase covers every theme and profile`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport)
    await page.goto("/")

    const root = page.locator("html")
    const themeToggle = page.getByTestId("theme-toggle")
    const profileToggle = page.getByTestId("profile-toggle")
    const pageSelect = page.getByLabel("Page")

    await expect(themeToggle).toBeVisible()
    await expect(profileToggle).toBeVisible()
    await expect(themeToggle).toHaveAccessibleName(/switch to dark theme/i)
    await expect(profileToggle).toHaveAccessibleName(/switch to operations profile/i)

    const stateSelect = page.getByRole("combobox", { name: "Record state" })
    await stateSelect.focus()
    await page.keyboard.press("ArrowDown")
    await expect(page.getByRole("option", { name: "Active" })).toBeVisible()
    expect((await new AxeBuilder({ page }).include('[role="listbox"]').analyze()).violations, `${viewport.name} open select`).toEqual([])
    await page.keyboard.press("End")
    await page.keyboard.press("Enter")
    await expect(stateSelect).toContainText("Paused")

    const sheetTrigger = page.getByRole("button", { name: "Open sheet" })
    await sheetTrigger.click()
    await expect(page.getByRole("dialog", { name: "Responsive sheet" })).toBeVisible()
    await expect(page.getByRole("button", { name: "Close sheet" })).toBeFocused()
    expect((await new AxeBuilder({ page }).include('[role="dialog"]').analyze()).violations, `${viewport.name} open sheet`).toEqual([])
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog", { name: "Responsive sheet" })).not.toBeVisible()
    await expect(sheetTrigger).toBeFocused()

    for (const pageName of ["system", "login", "dashboard", "analytics"]) {
      await pageSelect.selectOption(pageName)

      for (const combination of [
        { theme: "light", profile: "presentation" },
        { theme: "dark", profile: "presentation" },
        { theme: "dark", profile: "operations" },
        { theme: "light", profile: "operations" },
      ]) {
        if ((await root.getAttribute("data-theme")) !== combination.theme) await themeToggle.click()
        if ((await root.getAttribute("data-design")) !== combination.profile) await profileToggle.click()

        await expect(root).toHaveAttribute("data-theme", combination.theme)
        await expect(root).toHaveAttribute("data-design", combination.profile)
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
          `${viewport.name} ${pageName} ${combination.theme} ${combination.profile} must not overflow horizontally`,
        ).toBe(true)

        const accessibility = await new AxeBuilder({ page }).analyze()
        expect(accessibility.violations, `${viewport.name} ${pageName} ${combination.theme} ${combination.profile}`).toEqual([])

        await page.screenshot({
          path: testInfo.outputPath(`${viewport.name}-${pageName}-${combination.theme}-${combination.profile}.png`),
          fullPage: true,
        })
      }
    }
  })
}

// In a browser, with the compiled utilities: a label hidden with visibility leaves no name.
test("a pending button keeps its accessible name", async ({ page }) => {
  await page.goto("/")
  const pending = page.getByRole("button", { name: "Save draft" })
  await expect(pending).toHaveAttribute("aria-busy", "true")
  await expect(pending).toBeDisabled()
  await expect(pending).toHaveAccessibleName("Save draft")
})

// D-47: asked to wrap, a long badge stays inside a narrow card instead of running past its edge.
test("a badge asked to wrap stays inside a narrow card", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto("/")
  const card = page.getByTestId("narrow-card")
  const badge = card.getByText("Embroidered with each player's name")
  const outer = (await card.boundingBox())!
  const box = (await badge.boundingBox())!
  expect(box.x + box.width, "the badge ends inside the card").toBeLessThanOrEqual(outer.x + outer.width)
  expect(box.height, "the label takes a second line").toBeGreaterThan(28)
})

test("a dialog holds its close button while its action runs, and onOpenChange decides on Escape", async ({ page }) => {
  // The demo's send ends on a timer. The page's clock stands still while the test looks, so a
  // slow machine cannot let the send end first, and runs again at the end. axe needs a
  // running clock, so it scans the dialog before the clock stops.
  await page.clock.install()
  await page.goto("/")
  await page.getByRole("button", { name: "Open held dialog" }).click()
  const dialog = page.getByRole("dialog", { name: "Send the order" })
  const close = dialog.getByRole("button", { name: "Close order" })
  await expect(close).toBeEnabled()
  expect((await new AxeBuilder({ page }).include('[role="dialog"]').analyze()).violations, "held dialog").toEqual([])
  await page.clock.pauseAt(Date.now() + 1000)
  await dialog.getByRole("button", { name: "Send the order" }).click()
  await expect(close).toBeDisabled()
  await expect(dialog.getByRole("button", { name: "Send the order" }), "the pending action keeps its name").toHaveAttribute("aria-busy", "true")
  await page.keyboard.press("Escape")
  await page.waitForTimeout(150)
  await expect(dialog, "the caller ignores Escape while the order sends").toBeVisible()
  await expect(close).toBeDisabled()
  await page.clock.runFor(2000)
  // Base UI unmounts the dialog once its exit transition has run, in an animation frame (W5-08): the
  // page's clock runs again for that.
  await expect(dialog, "the send's end closes the dialog").toHaveAttribute("data-closed", "")
  await page.clock.resume()
  await expect(dialog, "the dialog closes itself once the send ends").toBeHidden()
})

// Only the title row leaves room for the close button: a block in the description runs out
// to the footer's edge, and still starts below the button's icon at every padding.
for (const viewport of [{ width: 375, height: 812 }, { width: 1440, height: 1000 }]) {
  for (const profile of ["presentation", "operations"]) {
    test(`the close button's room is the title row, ${profile} at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto("/")
      if (profile === "operations") await page.getByTestId("profile-toggle").click()
      await expect(page.locator("html")).toHaveAttribute("data-design", profile)
      await page.getByRole("button", { name: "Open held dialog" }).click()
      const dialog = page.getByRole("dialog", { name: "Send the order" })
      // Measured at rest: the entrance scales from 0.98 (W2-21, a transition since W5-08).
      await expect(dialog).toBeVisible()
      await expect.poll(() => dialog.evaluate((el) => el.getAnimations({ subtree: true }).filter((animation) => animation.playState === "running").length)).toBe(0)
      const box = async (locator: ReturnType<typeof page.locator>) => (await locator.boundingBox())!
      const close = await box(dialog.getByRole("button", { name: "Close order" }))
      const icon = await box(dialog.getByRole("button", { name: "Close order" }).locator("svg"))
      const block = await box(dialog.locator('[data-slot="alert"]'))
      const send = await box(dialog.getByRole("button", { name: "Send the order" }))
      const description = await box(dialog.getByText("While it sends", { exact: false }))
      // The title's content box: where a long title has to wrap.
      const titleTextRight = await dialog.getByRole("heading", { name: "Send the order" }).evaluate((h) => h.getBoundingClientRect().right - parseFloat(getComputedStyle(h).paddingRight))
      expect(Math.abs(block.x + block.width - (send.x + send.width)), "block and footer share a right edge").toBeLessThanOrEqual(1)
      expect(description.y - (icon.y + icon.height), "the description starts below the close icon").toBeGreaterThanOrEqual(3.5)
      expect(titleTextRight, "a long title wraps before the close button").toBeLessThanOrEqual(close.x + 0.5)
    })
  }
}

// Why native-select exists: an open Select locks the page's scroll on <body> (Radix also set
// pointer-events there; Base UI since v5.0.0 sets overflow alone and blocks the page with a backdrop
// of its own, W5-11, Δ-S2d), and the browser restyles the page when it does (D-43, measured again in
// tests/e2e/restyle-trace.spec.ts, W5-14). The platform's select opens without touching <body>.
test("a native select leaves <body> alone when it opens; a Select locks the scroll", async ({ page }) => {
  await page.goto("/")
  const body = () => page.evaluate(() => ({ pointerEvents: document.body.style.pointerEvents, overflow: document.body.style.overflow, locked: document.body.hasAttribute("data-scroll-locked") }))
  const native = page.getByRole("combobox", { name: "Record owner" })
  await native.click()
  expect(await body()).toEqual({ pointerEvents: "", overflow: "", locked: false })
  await page.keyboard.press("Escape")
  await native.selectOption("studio")
  await expect(native).toHaveValue("studio")
  const select = page.getByRole("combobox", { name: "Record state" })
  await select.click()
  await expect(page.getByRole("listbox")).toBeVisible()
  expect(await body()).toEqual({ pointerEvents: "", overflow: "hidden", locked: false })
  await page.keyboard.press("Escape")
  await expect(page.getByRole("listbox")).toHaveCount(0)
  expect(await body()).toEqual({ pointerEvents: "", overflow: "", locked: false })
})

// D-45, in the browser: the scroll lock's property stays on <body> and no longer inherits,
// so setting it restyles <body> alone. Below <body> it reads its initial 0px.
test("tokens.css keeps the scroll lock's property on <body>", async ({ page }) => {
  await page.goto("/")
  const read = await page.evaluate(() => {
    document.body.style.setProperty("--removed-body-scroll-bar-size", "15px")
    const child = document.body.firstElementChild as Element
    const value = (el: Element) => getComputedStyle(el).getPropertyValue("--removed-body-scroll-bar-size").trim()
    const result = { body: value(document.body), child: value(child) }
    document.body.style.removeProperty("--removed-body-scroll-bar-size")
    return result
  })
  expect(read).toEqual({ body: "15px", child: "0px" })
})

test("motion tokens collapse to zero under prefers-reduced-motion, moment scale stays inert without it", async ({ page }) => {
  await page.goto("/")

  // Baseline (no reduced-motion emulation): the general motion tokens carry
  // real values, and data-game="on" is pinned by the showcase shell, so the
  // gamification-exclusive scale tokens are present too.
  const baseline = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement)
    return {
      durationFast: style.getPropertyValue("--motion-duration-fast").trim(),
      momentScale2: style.getPropertyValue("--moment-intensity-2-scale").trim(),
    }
  })
  expect(baseline.durationFast).toBe("150ms")
  expect(baseline.momentScale2).toBe("1.04")

  await page.emulateMedia({ reducedMotion: "reduce" })
  const reduced = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement)
    return {
      durationFast: style.getPropertyValue("--motion-duration-fast").trim(),
      durationEmphasis: style.getPropertyValue("--motion-duration-emphasis").trim(),
      momentScale1: style.getPropertyValue("--moment-intensity-1-scale").trim(),
      momentScale2: style.getPropertyValue("--moment-intensity-2-scale").trim(),
    }
  })
  expect(reduced.durationFast).toBe("0ms")
  expect(reduced.durationEmphasis).toBe("0ms")
  expect(reduced.momentScale1).toBe("1")
  expect(reduced.momentScale2).toBe("1")

  // The showcase's own live readout (KitchenSink's Motion section) reflects
  // the emulated preference too - proves the page can actually observe it,
  // not just that the token layer can.
  await page.getByRole("combobox", { name: "Page" }).selectOption("system")
  await expect(page.getByTestId("motion-showcase")).toContainText(/prefers-reduced-motion.*currently reads\s*reduce/is)
})

// W1-08: a retired proposal (in the base, answered or archived) leaves the menu, and an address that
// names one loads with no overlay.
test("the Proposal menu lists no retired proposal, and a retired slug loads without an overlay", async ({ page }) => {
  expect(retired.map((proposal) => proposal.slug)).toContain("a-quiet-canvas")
  for (const proposal of retired) expect(proposal.recommended, proposal.slug).toBe(false)
  await page.goto("/?page=ops-queue&design=operations&proposal=a-quiet-canvas")
  await expect(page.getByTestId("tokens-select")).toBeVisible()
  if (proposals.length) {
    const offered = await page.getByTestId("proposal-select").locator("option").evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value))
    for (const proposal of retired) expect(offered, proposal.slug).not.toContain(proposal.slug)
  } else {
    // W1-15: with no live proposal the menu is hidden, and so is its shortcut in the footer.
    await expect(page.getByTestId("proposal-select")).toHaveCount(0)
    await expect(page.getByText("Shortcuts:")).not.toContainText("proposal")
  }
  await expect(page.locator("#proposal-link")).toHaveCount(0)
  await expect(page.getByTestId("proposal-pitch")).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => location.search)).not.toContain("proposal=")
})

// ECH-527: a proposal lays a second stylesheet over the tokens, over the worktree or a release.
test("a proposal is an overlay: its link comes right after the tokens link", async ({ page }) => {
  test.skip(!recommended, NO_LIVE_PROPOSAL)
  await page.goto("/")
  const overlay = page.locator("#proposal-link")
  await expect(overlay).toHaveCount(0)

  await page.getByTestId("proposal-select").selectOption(recommended.slug)
  await expect(overlay).toHaveAttribute("href", `../proposals/${recommended.slug}/tokens.css`)
  const order = () =>
    page.evaluate(() => {
      const tokens = document.getElementById("tokens-link")!
      const proposal = document.getElementById("proposal-link")!
      return {
        adjacent: tokens.nextElementSibling === proposal,
        after: Boolean(tokens.compareDocumentPosition(proposal) & Node.DOCUMENT_POSITION_FOLLOWING),
        tokens: tokens.getAttribute("href"),
      }
    })
  expect(await order()).toEqual({ adjacent: true, after: true, tokens: "../dist/tokens.css" })
  await expect(page.getByTestId("proposal-pitch")).toContainText(recommended.pitch)

  // Over a release, the overlay stays where it is: the tokens change under it.
  const release = await newestRelease(page)
  await page.getByTestId("tokens-select").selectOption(release)
  await expect(page.locator("#tokens-link")).toHaveAttribute("href", `../history/${release}/tokens.css`)
  expect(await order()).toEqual({ adjacent: true, after: true, tokens: `../history/${release}/tokens.css` })

  await page.getByTestId("proposal-select").selectOption("")
  await expect(overlay).toHaveCount(0)
  await expect(page.getByTestId("proposal-pitch")).toHaveCount(0)
})

test("the address holds the view, and the link alone reopens it", async ({ page, context }) => {
  // With no live proposal the address carries none, and compare opens on two plain frames.
  const pick = recommended?.slug ?? ""
  await page.goto("/")
  await expect.poll(() => page.evaluate(() => location.search)).toMatch(
    /^\?page=system&design=presentation&theme=light&viewport=(desktop|tablet|mobile)&tokens=current$/,
  )

  const release = await newestRelease(page)
  await page.getByLabel("Page").selectOption("dashboard")
  await page.getByTestId("theme-toggle").click()
  await page.getByTestId("profile-toggle").click()
  await page.getByLabel("Viewport").selectOption("mobile")
  await page.getByTestId("tokens-select").selectOption(release)
  if (pick) await page.getByTestId("proposal-select").selectOption(pick)
  const link = `?page=dashboard&design=operations&theme=dark&viewport=mobile&tokens=${release}${pick ? `&proposal=${pick}` : ""}`
  await expect.poll(() => page.evaluate(() => location.search)).toBe(link)

  const reopened = await context.newPage()
  await reopened.goto(`/${link}`)
  await expect(reopened.locator("html")).toHaveAttribute("data-theme", "dark")
  await expect(reopened.locator("html")).toHaveAttribute("data-design", "operations")
  await expect(reopened.getByLabel("Page")).toHaveValue("dashboard")
  await expect(reopened.getByLabel("Viewport")).toHaveValue("mobile")
  await expect(reopened.getByTestId("tokens-select")).toHaveValue(release)
  if (pick) await expect(reopened.getByTestId("proposal-select")).toHaveValue(pick)
  else await expect(reopened.getByTestId("proposal-select")).toHaveCount(0)
  await expect(reopened.locator("#tokens-link")).toHaveAttribute("href", `../history/${release}/tokens.css`)
  if (pick) await expect(reopened.locator("#proposal-link")).toHaveAttribute("href", `../proposals/${pick}/tokens.css`)
  else await expect(reopened.locator("#proposal-link")).toHaveCount(0)
  expect(await reopened.evaluate(() => location.search)).toBe(link)

  // Compare is part of the view too. It opens on the frozen v3.10.0 beside the worktree (W1-15).
  await reopened.getByTestId("compare-toggle").click()
  const frames = `frames=${FROZEN}:none,current:none`
  await expect.poll(() => reopened.evaluate(() => location.search)).toBe(`${link}&compare=1&${frames}`)
  const again = await context.newPage()
  await again.goto(`/${link}&compare=1&${frames}`)
  await expect(again.getByTestId("compare-frame")).toHaveCount(2)
  await expect(again.getByLabel("Frame 1 tokens")).toHaveValue(FROZEN)
  if (pick) await expect(again.getByLabel("Frame 2 proposal")).toHaveValue("")
  else await expect(again.getByLabel("Frame 2 proposal")).toHaveCount(0)
})

test("compare shows the showcase in frames at the viewport's true width", async ({ page }) => {
  const pick = recommended?.slug ?? ""
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto("/?viewport=desktop")
  await page.getByTestId("compare-toggle").click()
  await expect(page.getByTestId("compare-toggle")).toHaveAttribute("aria-pressed", "true")

  const frames = page.getByTestId("compare-frame")
  await expect(frames).toHaveCount(2)
  for (const index of [0, 1]) {
    await expect(frames.nth(index)).toHaveAttribute("src", /^\?embed=1&/)
    await expect(frames.nth(index)).toHaveAttribute("width", "1200")
  }
  // Left: the frozen v3.10.0. Right: the worktree as it is. Neither carries a proposal (W1-15).
  await expect(frames.nth(0)).toHaveAttribute("src", new RegExp(`&tokens=${FROZEN}(&|$)`))
  await expect(frames.nth(1)).toHaveAttribute("src", /&tokens=current(&|$)/)
  for (const index of [0, 1]) await expect(frames.nth(index)).not.toHaveAttribute("src", /proposal=/)

  const left = frames.nth(0).contentFrame()
  const right = frames.nth(1).contentFrame()
  // Each frame loads the whole showcase, slow on a dev server busy with the axe scans above.
  // Its own status says so until the frame answers.
  await expect(page.getByRole("status").filter({ hasText: "Loading frame" })).toHaveCount(0, { timeout: 60_000 })
  // Embedded, the showcase renders the preview alone.
  await expect(right.locator(".showcase-embed")).toBeVisible()
  await expect(right.getByTestId("theme-toggle")).toHaveCount(0)
  await expect(left.locator("#proposal-link")).toHaveCount(0)
  await expect(right.locator("#proposal-link")).toHaveCount(0)
  await expect(left.locator("#tokens-link")).toHaveAttribute("href", FROZEN_HREF)
  await expect(right.locator("#tokens-link")).toHaveAttribute("href", "../dist/tokens.css")

  // The frame is the device: its media queries answer to 1200px, then to 375px, not to the window.
  const inside = (index: number) =>
    frames.nth(index).evaluate((frame: HTMLIFrameElement) => [
      frame.contentWindow!.innerWidth,
      frame.contentWindow!.matchMedia("(min-width: 768px)").matches,
    ])
  await expect.poll(() => inside(0)).toEqual([1200, true])
  await page.getByLabel("Viewport").selectOption("mobile")
  await expect(frames.nth(0)).toHaveAttribute("width", "375")
  await expect.poll(() => inside(0)).toEqual([375, false])
  await expect.poll(() => inside(1)).toEqual([375, false])

  // A theme flip reaches every frame in place, and the frames share one height.
  await page.getByTestId("theme-toggle").click()
  await expect(left.locator("html")).toHaveAttribute("data-theme", "dark")
  await expect(right.locator("html")).toHaveAttribute("data-theme", "dark")
  const heights = await frames.evaluateAll((list) => list.map((frame) => frame.parentElement!.getBoundingClientRect().height))
  expect(heights[0]).toBeGreaterThan(400)
  expect(heights[1]).toBe(heights[0])

  // Each frame picks its own proposal.
  if (pick) {
    await page.getByLabel("Frame 1 proposal").selectOption(pick)
    await expect(left.locator("#proposal-link")).toHaveAttribute("href", `../proposals/${pick}/tokens.css`)
  }

  await page.getByRole("button", { name: "3 frames" }).click()
  await expect(frames).toHaveCount(3)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test("the device frame view shows one frame at the viewport's true width", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("/?viewport=mobile")
  await page.getByTestId("view-frame").click()
  const frame = page.getByTestId("device-frame")
  await expect(frame).toHaveAttribute("width", "375")
  await expect(frame).toHaveAttribute("src", /^\?embed=1&/)
  await expect(page.getByRole("status").filter({ hasText: "Loading frame" })).toHaveCount(0, { timeout: 60_000 })
  await expect(frame.contentFrame().locator(".showcase-embed")).toBeVisible()
  await expect.poll(() => frame.evaluate((element: HTMLIFrameElement) => element.contentWindow!.innerWidth)).toBe(375)
  await expect.poll(() => page.evaluate(() => location.search)).toContain("&frame=1")
})

test("shortcuts switch the view, and keys typed in a field stay in the field", async ({ page }) => {
  await page.goto("/")
  const root = page.locator("html")

  await page.keyboard.press("t")
  await expect(root).toHaveAttribute("data-theme", "dark")
  await page.keyboard.press("p")
  await expect(root).toHaveAttribute("data-design", "operations")
  // The brackets step through the live proposals; with none live they do nothing (W1-15).
  await page.keyboard.press("]")
  if (recommended) await expect(page.getByTestId("proposal-select")).toHaveValue(recommended.slug)
  else await expect.poll(() => page.evaluate(() => location.search)).not.toContain("proposal=")
  await page.keyboard.press("[")
  if (recommended) await expect(page.getByTestId("proposal-select")).toHaveValue("")
  await expect(page.locator("#proposal-link")).toHaveCount(0)

  const notes = page.getByRole("textbox", { name: "Notes" })
  await notes.click()
  await page.keyboard.type("tcp")
  await expect(notes).toHaveValue("tcp")
  await expect(root).toHaveAttribute("data-theme", "dark")
  await expect(root).toHaveAttribute("data-design", "operations")
  await expect(page.getByTestId("compare-frame")).toHaveCount(0)

  await notes.blur()
  await page.keyboard.press("c")
  await expect(page.getByTestId("compare-frame")).toHaveCount(2)
  await page.keyboard.press("c")
  await expect(page.getByTestId("compare-frame")).toHaveCount(0)
  await expect(page.getByText("Shortcuts:")).toBeVisible()
})

// W1-15, D-70: density is the app's Appearance setting, set once on <html>, never per table or page.
// D-11 amended (Δ-106): until the person chooses, the production table opens compact on its own.
test("the Density control writes data-density on <html> and the address, and a compare frame follows", async ({ page, context }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto("/?page=ops-table&design=operations&viewport=desktop")
  const root = page.locator("html")
  const density = page.getByTestId("density-select")
  await expect(density).toHaveValue("default")
  await expect(root).not.toHaveAttribute("data-density", /.+/)
  expect(await density.locator("option").evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value))).toEqual([
    "default",
    "standard",
    "compact",
  ])
  // The page has no density control of its own any more.
  await expect(page.locator("[data-density-control], [data-density-switch], [data-big-table]")).toHaveCount(0)
  const rowHeight = () => page.locator('[data-slot="table"] tbody tr').first().evaluate((row) => (row as HTMLElement).offsetHeight)
  await expect.poll(rowHeight).toBe(36)

  // Standard is the person's explicit 44px, and it wins over the screen's own default.
  await density.selectOption("standard")
  await expect(root).toHaveAttribute("data-density", "default")
  await expect.poll(() => page.evaluate(() => location.search)).toContain("&density=standard&")
  await expect.poll(rowHeight).toBe(44)

  await density.selectOption("compact")
  await expect(root).toHaveAttribute("data-density", "compact")
  await expect.poll(() => page.evaluate(() => location.search)).toContain("&density=compact&")
  await expect.poll(rowHeight).toBe(36)

  // The address alone reopens it.
  const reopened = await context.newPage()
  await reopened.setViewportSize({ width: 1440, height: 1000 })
  await reopened.goto(`/${await page.evaluate(() => location.search)}`)
  await expect(reopened.locator("html")).toHaveAttribute("data-density", "compact")
  await expect(reopened.getByTestId("density-select")).toHaveValue("compact")

  // Compare: every frame takes the density, at load and when it changes.
  await page.getByTestId("compare-toggle").click()
  const frames = page.getByTestId("compare-frame")
  await expect(frames).toHaveCount(2)
  await expect(frames.nth(0)).toHaveAttribute("src", /&density=compact&/)
  await expect(page.getByRole("status").filter({ hasText: "Loading frame" })).toHaveCount(0, { timeout: 60_000 })
  for (const index of [0, 1]) await expect(frames.nth(index).contentFrame().locator("html")).toHaveAttribute("data-density", "compact")
  await density.selectOption("default")
  await expect(root).not.toHaveAttribute("data-density", /.+/)
  for (const index of [0, 1]) await expect(frames.nth(index).contentFrame().locator("html")).not.toHaveAttribute("data-density", /.+/)
  await expect.poll(() => page.evaluate(() => location.search)).not.toContain("density=")
})

test("the Tokens picker lists the frozen v3.10.0 and loads its file", async ({ page }) => {
  await page.goto("/?page=ops-queue&design=operations")
  const picker = page.getByTestId("tokens-select")
  await expect(picker.locator("option")).not.toHaveCount(1)
  const versions = (await page.evaluate(() => (window as unknown as { UD_VERSIONS?: string[] }).UD_VERSIONS ?? [])) as string[]
  test.skip(versions.includes(FROZEN), `${FROZEN} has its history snapshot now: drop the frozen file`)
  await expect(picker.locator(`option[value="${FROZEN}"]`)).toHaveText(`${FROZEN} (frozen)`)
  // Today's operations corner is 6px (D-69); v3.10.0's was 0.
  const radius = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--radius").trim())
  await expect.poll(radius).toBe("6px")
  await picker.selectOption(FROZEN)
  await expect(page.locator("#tokens-link")).toHaveAttribute("href", FROZEN_HREF)
  await expect.poll(radius).toBe("0px")
  await expect.poll(() => page.evaluate(() => location.search)).toContain(`&tokens=${FROZEN}`)
  const response = await page.request.get(`/${FROZEN_HREF}`)
  expect(response.status()).toBe(200)
  expect(await response.text()).toContain('--radius: 0px;')
})

// The Appearance settings section products copy (examples/appearance-settings.tsx, W1-14, D-70), on
// examples.html?screen=appearance: its choices write data-theme and data-density on <html> and keep them.
// Presentation reads no density, so there the section offers the theme only (Δ-100).
for (const design of ["operations", "presentation"] as const) {
  const density = design === "operations" ? "compact" : "none"
  test(`the Appearance settings example in ${design} sets the theme${design === "operations" ? " and density" : ""} on <html>`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto(`/examples.html?screen=appearance&design=${design}`)
    await expect(page.getByRole("heading", { name: "Apparence" })).toBeVisible()
    const root = () =>
      page.evaluate(() => [document.documentElement.dataset.theme, document.documentElement.dataset.density ?? "none"])
    // Nothing chosen yet: no data-density, so the product's own density applies (Δ-106).
    await expect.poll(root).toEqual(["light", "none"])
    expect(await page.evaluate(() => document.documentElement.dataset.design)).toBe(design)
    const results = await new AxeBuilder({ page }).analyze()
    expect(results.violations.map((violation) => violation.id)).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
    await page.getByRole("radio", { name: "Sombre" }).click()
    if (design === "operations") await page.getByRole("radio", { name: /Compacte/ }).click()
    else await expect(page.getByRole("radio", { name: /Compacte/ })).toHaveCount(0)
    await expect.poll(root).toEqual(["dark", density])
    await page.reload()
    await expect(page.getByRole("heading", { name: "Apparence" })).toBeVisible()
    await expect.poll(root).toEqual(["dark", density])
    await expect(page.getByRole("radio", { name: "Sombre" })).toBeChecked()
  })
}
