import { test } from "@playwright/test"
import { defineStaticProduct } from "./static-product"

// W4-21 (Δ-206 proposed): showcase/static-product.html in WebKit. The checks are in static-product.ts.
test.use({ browserName: "webkit" })
defineStaticProduct("webkit")
