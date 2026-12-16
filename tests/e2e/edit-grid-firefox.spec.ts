import { test } from "@playwright/test"
import { defineEditGrid } from "./edit-grid"

// W5-21 to W5-24 (D-112, Δ-S4a to Δ-S4d proposed): the edit grid's keys, commit, refusal, lock, undo
// and redo, and its 375 list and drawer, in Firefox. The checks are in edit-grid.ts.
test.use({ browserName: "firefox" })
defineEditGrid("firefox")
