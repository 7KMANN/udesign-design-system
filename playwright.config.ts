import { defineConfig } from "@playwright/test"

// The suite runs against the showcase built once and served by `vite preview`, not the dev server:
// see scripts/e2e-server.mjs for why and for what the build keeps. E2E_PORT moves it off 4173, so two
// runs on one machine do not clash.
const port = Number(process.env.E2E_PORT || 4173)

export default defineConfig({
  testDir: "./tests/e2e",
  // Each viewport test runs 16 full axe scans and 16 full-page screenshots, and
  // three of them run in parallel. That does not fit Playwright's 30s default on
  // an ordinary workstation - measured at ~3 minutes for one viewport, alone.
  // This raises the clock only; no assertion is relaxed.
  timeout: 300_000,
  fullyParallel: true,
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
})
