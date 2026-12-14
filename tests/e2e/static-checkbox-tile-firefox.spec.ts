import { test } from "@playwright/test"
import { defineStaticCheckboxTile } from "./static-checkbox-tile"

// ud-checkbox-tile in the static catalog in Firefox: the checks are in static-checkbox-tile.ts;
// Chromium runs them from static-checkbox-tile.spec.ts.
test.use({ browserName: "firefox" })
defineStaticCheckboxTile("firefox")
