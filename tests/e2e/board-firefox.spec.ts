import { test } from "@playwright/test"
import { defineBoard } from "./board"

// W5-18 (Δ-233 proposed): the job board in Firefox. The checks are in board.ts.
test.use({ browserName: "firefox" })
defineBoard("firefox")
