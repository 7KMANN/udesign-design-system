import { test } from "@playwright/test"
import { defineForcedColours } from "./forced-colours"

// The forced colours checks in Firefox; the checks themselves are in forced-colours.ts. Firefox emulates forced colours and repaints with the system palette (wave 2 open issue 3).
test.use({ browserName: "firefox" })
defineForcedColours("firefox")
