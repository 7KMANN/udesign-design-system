import { test } from "@playwright/test"
import { defineBoard } from "./board"

// W5-18 (Δ-S3c proposed): the job board in Firefox. The checks are in board.ts.
test.use({ browserName: "firefox" })
defineBoard("firefox")
