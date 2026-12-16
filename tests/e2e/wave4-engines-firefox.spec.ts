import { test } from "@playwright/test"
import { defineWave4Engines } from "./wave4-engines"

// W4-32 (Δ-213 proposed): the peek, its drawer, the DatePicker and the TimeField in Firefox. The checks are in wave4-engines.ts.
test.use({ browserName: "firefox" })
defineWave4Engines("firefox")
