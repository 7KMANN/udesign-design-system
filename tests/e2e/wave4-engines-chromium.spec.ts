import { test } from "@playwright/test"
import { defineWave4Engines } from "./wave4-engines"

// W4-32 (Δ-213 proposed): the peek, its drawer, the DatePicker and the TimeField in Chromium. The checks are in wave4-engines.ts.
test.use({ browserName: "chromium" })
defineWave4Engines("chromium")
