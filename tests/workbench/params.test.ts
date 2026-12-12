import { describe, expect, it } from "vitest"
import { readWorkbench, SURFACE_LABEL, SURFACES, validWorkbench, workbenchQuery } from "../../showcase/src/workbench/params"

// The workbench's address (showcase/src/workbench/params.ts): the work panel surface (ECH-527) is a
// value of the Surface axis like the others, read from ?surface=panel, written back, and checked
// when a frame receives it.

describe("the Surface axis", () => {
  it("offers the work panel, named in words", () => {
    expect(SURFACES).toEqual(["page", "card", "muted", "sunken", "panel"])
    expect(SURFACE_LABEL.panel).toBe("Work panel")
    for (const surface of SURFACES) expect(SURFACE_LABEL[surface]).toMatch(/^[A-Z][a-z]+( [a-z]+)?$/)
  })

  it("reads surface=panel from the address and writes it back", () => {
    const view = readWorkbench(new URLSearchParams("component=card&surface=panel&holds=tone"))
    expect(view?.surface).toBe("panel")
    expect(workbenchQuery(view)).toEqual(["component=card", "surface=panel", "holds=tone"])
  })

  it("accepts the panel in a view posted to a frame, and falls back to the page for an unknown surface", () => {
    expect(validWorkbench({ component: "button", surface: "panel" })?.surface).toBe("panel")
    expect(validWorkbench({ component: "button", surface: "shelf" })?.surface).toBe("page")
    expect(readWorkbench(new URLSearchParams("component=button&surface=shelf"))?.surface).toBe("page")
  })
})
