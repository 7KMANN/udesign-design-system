import { test } from "@playwright/test"
import { defineRestyleEngine } from "./restyle-trace-engines"

// W5-28 (Δ-245 proposed): the WebKit leg of the restyle trace. The checks are in restyle-trace-engines.ts.
test.use({ browserName: "webkit" })
defineRestyleEngine("webkit")
