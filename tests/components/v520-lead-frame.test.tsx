import { vi } from "vitest"

// A workbench frame draws one example alone (FramedExample reads the frame's name when its module
// loads), so the name is set before the imports run.
vi.hoisted(() => {
  window.name = "wbframe:presence:In a record header"
})

import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import presence from "../../showcase/src/workbench/specs/presence"

// v5.2.0, the lead's work where two slices met (ECH-527). P-17 (slice 2): in a record's header the
// status is the one box, after the title, and a category is words in the line under it (D-75). The
// presence page's record header, which no slice owned, still put a "Brodé" tag after the title.
describe("P-17 on the presence page: the record header's category is words, not a tag", () => {
  it("draws no Brodé tag after the title; the line under it starts with the category", () => {
    render(<>{presence.render({ values: { example: "In a record header" }, state: "rest" } as Parameters<typeof presence.render>[0])}</>)
    const stage = document.querySelector('[data-wbx-stage="presence:In a record header"]') as HTMLElement
    expect(stage).not.toBeNull()
    const header = stage.querySelector('[data-slot="app-shell-header"]') as HTMLElement
    expect(header.querySelector('[data-slot="app-shell-header-title"]')).toHaveTextContent("48 casquettes brodées")
    expect(header.querySelector('[data-slot="app-shell-header-badge"]')?.textContent ?? "").not.toMatch(/Brodé/)
    expect([...header.querySelectorAll('[data-slot="badge"]')].map((badge) => badge.textContent)).not.toContain("Brodé")
    expect(header.querySelector('[data-slot="app-shell-header-description"]')?.textContent).toMatch(/^Brodé · Club de soccer Les Faucons/)
  })
})
