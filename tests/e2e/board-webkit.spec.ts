import { test } from "@playwright/test"
import { defineBoard } from "./board"

// W5-18 (Δ-S3c proposed): the job board in WebKit. The checks are in board.ts.
test.use({ browserName: "webkit" })
defineBoard("webkit")
