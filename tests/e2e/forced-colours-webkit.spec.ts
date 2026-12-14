import { test } from "@playwright/test"
import { defineForcedColours } from "./forced-colours"

// The forced colours checks in WebKit; the checks themselves are in forced-colours.ts. WebKit cannot run them: it matches the media query but never repaints (a named skip, WEBKIT_NO_FORCED_PALETTE).
test.use({ browserName: "webkit" })
defineForcedColours("webkit")
