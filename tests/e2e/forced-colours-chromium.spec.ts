import { test } from "@playwright/test"
import { defineForcedColours } from "./forced-colours"

// The forced colours checks in Chromium; the checks themselves are in forced-colours.ts. Chromium emulates forced colours and repaints with the system palette.
test.use({ browserName: "chromium" })
defineForcedColours("chromium")
