import { test } from "@playwright/test"
import { defineWave4Engines } from "./wave4-engines"

// W4-32 (Δ-213 proposed): the peek, its drawer, the DatePicker and the TimeField in WebKit. The checks are in wave4-engines.ts.
test.use({ browserName: "webkit" })
defineWave4Engines("webkit")
