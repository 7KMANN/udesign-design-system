import { test } from "@playwright/test"
import { defineTaskToolPhone } from "./task-tool-phone"

// Wave 2 open issue 7 in Firefox (Firefox for Android's engine): the checks are in task-tool-phone.ts;
// Chromium runs them from task-tool-phone.spec.ts.
test.use({ browserName: "firefox" })
defineTaskToolPhone("firefox")
