import { defineConfig } from "@playwright/test"

// The suite runs against the showcase built once and served by `vite preview`, not the dev server:
// see scripts/e2e-server.mjs for why and for what the build keeps. E2E_PORT moves it off 4173, so two
// runs on one machine do not clash. E2E_WORKERS sets the number of workers (unset: Playwright's own
// default, half the cores): a machine that runs out of sockets with many workers (Windows
// ERR_NO_BUFFER_SPACE) runs `npm run validate` with E2E_WORKERS=4. The --workers flag still wins.
const port = Number(process.env.E2E_PORT || 4173)
const workers = process.env.E2E_WORKERS ? Number(process.env.E2E_WORKERS) : undefined
const ENGINE_LEGS = /-(firefox|webkit)\.spec\.ts$/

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
  // Two projects so a run can leave the Firefox and WebKit legs out (`npm run test:e2e:quick`);
  // `npm run test:e2e` and `npm run validate` run both, the same 1,786 tests as one project did.
  // A leg is its own spec file named <name>-firefox.spec.ts or <name>-webkit.spec.ts with a
  // top-level test.use({ browserName }); keep that name for a new leg or it runs in chromium.
  projects: [
    { name: "chromium", testIgnore: ENGINE_LEGS },
    { name: "engines", testMatch: ENGINE_LEGS },
  ],
  // The baselines were taken with no project, so their names carry none (board-matrix-win32.png):
  // this is Playwright's default path without {-projectName}.
  snapshotPathTemplate: "{snapshotDir}/{testFileDir}/{testFileName}-snapshots/{arg}{-snapshotSuffix}{ext}",
})
