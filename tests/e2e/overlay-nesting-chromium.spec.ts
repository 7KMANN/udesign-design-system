import { test } from "@playwright/test"
import { defineOverlayNesting } from "./overlay-nesting"

// The overlay nesting checks (W2-09) in Chromium; the checks themselves are in overlay-nesting.ts.
test.use({ browserName: "chromium" })
defineOverlayNesting("chromium")
