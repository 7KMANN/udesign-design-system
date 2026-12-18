import { defineConfig } from "@playwright/test"

// The suite runs against the showcase built once and served by `vite preview`, not the dev server:
// see scripts/e2e-server.mjs for why and for what the build keeps. E2E_PORT moves it off 4173, so two
// runs on one machine do not clash. E2E_WORKERS sets the number of workers (unset: Playwright's own
// default, half the cores): a machine that runs out of sockets with many workers (Windows
// ERR_NO_BUFFER_SPACE) runs `npm run validate` with E2E_WORKERS=4. The --workers flag still wins.
const port = Number(process.env.E2E_PORT || 4173)
const workers = process.env.E2E_WORKERS ? Number(process.env.E2E_WORKERS) : undefined
const ENGINE_LEGS = /-(firefox|webkit)\.spec\.ts$/
// The speed-limit tests: a measured time or a traced count against a ceiling (W3-14's first render,
// the restyle traces). They carry the @timing tag and run in their own project, alone and after the
// rest (Kaleb, 2026-12-17: "Run them alone, after the rest"), because two tests side by side slow
// each other past the limits. Their limits are unchanged.
const TIMING = /@timing/

export default defineConfig({
  testDir: "./tests/e2e",
  // Each viewport test runs 16 full axe scans and 16 full-page screenshots, and
  // three of them run in parallel. That does not fit Playwright's 30s default on
  // an ordinary workstation - measured at ~3 minutes for one viewport, alone.
  // This raises the clock only; no assertion is relaxed.
  timeout: 300_000,
  fullyParallel: true,
  workers,
  reporter: "list",
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    browserName: "chromium",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node scripts/e2e-server.mjs",
    url: `http://127.0.0.1:${port}`,
    env: { E2E_PORT: String(port) },
    reuseExistingServer: false,
    // The build takes a few seconds; a cold machine gets two minutes.
    timeout: 120_000,
  },
  // Three projects. `chromium` and `engines` (the Firefox and WebKit legs, left out by
  // `npm run test:e2e:quick`) are the main run, `npm run test:e2e`. `timing` holds the @timing tests,
  // one at a time: `npm run test:e2e:timing` (--workers=1), which `npm run validate` runs right after
  // `npm run test:e2e`. A plain `npx playwright test` runs all three at once, so a timing test then
  // runs beside the others: for its verdict, run it with `npm run test:e2e:timing`.
  // Retries: none by default. `npm run validate` passes --retries=1 to the main run only (Kaleb,
  // 2026-12-18: "Retry once"), so a test that fails under load and passes on its retry shows in the
  // summary as flaky instead of failing a 1.6 h run. The timing project never retries: its limits
  // must hold the first time, and validate runs it in its own command, with no flag.
  // A leg is its own spec file named <name>-firefox.spec.ts or <name>-webkit.spec.ts with a
  // top-level test.use({ browserName }); keep that name for a new leg or it runs in chromium. A new
  // speed-limit test takes { tag: "@timing" }; the timing tests are Chromium's.
  projects: [
    { name: "chromium", testIgnore: ENGINE_LEGS, grepInvert: TIMING },
    { name: "engines", testMatch: ENGINE_LEGS, grepInvert: TIMING },
    { name: "timing", testIgnore: ENGINE_LEGS, grep: TIMING, workers: 1, retries: 0 },
  ],
  // The baselines were taken with no project, so their names carry none (board-matrix-win32.png):
  // this is Playwright's default path without {-projectName}.
  snapshotPathTemplate: "{snapshotDir}/{testFileDir}/{testFileName}-snapshots/{arg}{-snapshotSuffix}{ext}",
})
