import { test } from "@playwright/test"
import { defineStaticBatch2 } from "./static-batch2"

// Static batch 2 in the catalog (W2-26 to W2-32) in Firefox: the native dialog, the popover toasts, the
// keys. The checks are in static-batch2.ts; Chromium runs them from static-catalog.spec.ts.
test.use({ browserName: "firefox" })
defineStaticBatch2("firefox")
