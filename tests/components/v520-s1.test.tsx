import fs from "node:fs"
import path from "node:path"
import * as React from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Checkbox } from "@/components/ui/checkbox"

// v5.2.0 slice s1, selection and tables (ECH-527; docs/research/2026-12-components/v5.2.0-review).
// The class and stylesheet rules here; what the browser paints is tests/e2e/v520-s1.spec.ts.

const root = path.resolve(__dirname, "../..")
const css = fs.readFileSync(path.join(root, "css/components.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim(), body: m[2] }))
/** Every declaration of the rules whose selector list holds this selector exactly. */
const body = (selector: string) =>
  rules
    .filter((r) => r.selector.split(",").map((s) => s.trim()).includes(selector))
    .map((r) => r.body)
    .join(";")

// P-01 and Q-05 (amends D-84): a ticked box is ink, not the accent. A tick is a state, repeated down a
// column or a list, and a repeated element never carries the accent (D-09).
describe("P-01: a ticked checkbox fills with ink", () => {
  it("draws the ticked and the mixed box in --foreground, the tick in --background, never the accent", () => {
    render(
      <>
        <Checkbox aria-label="Facturable" defaultChecked />
        <Checkbox aria-label="Tout sélectionner" checked="indeterminate" />
      </>,
    )
    for (const name of ["Facturable", "Tout sélectionner"]) {
      const box = screen.getByRole("checkbox", { name }).querySelector('[data-slot="checkbox-box"]')!
      expect(box.className).toContain("group-data-[checked]:bg-[var(--foreground)]")
      expect(box.className).toContain("group-data-[checked]:border-[var(--foreground)]")
      expect(box.className).toContain("group-data-[indeterminate]:bg-[var(--foreground)]")
      expect(box.className).toContain("text-[var(--background)]")
      expect(box.className).not.toMatch(/--primary/)
    }
  })

  it("steps its hover and its press on ink, not on the accent's steps", () => {
    render(<Checkbox aria-label="Facturable" defaultChecked />)
    const button = screen.getByRole("checkbox", { name: "Facturable" })
    expect(button.className).not.toMatch(/--primary/)
    expect(button.className).toContain("[--checkbox-ink-hover:color-mix(in_oklab,var(--foreground)_88%,var(--background))]")
    expect(button.className).toContain("[--checkbox-ink-pressed:color-mix(in_oklab,var(--foreground)_80%,var(--background))]")
    expect(button.className).toContain("hover:[&:enabled:not(:active)[data-checked]>span]:bg-[var(--checkbox-ink-hover)]")
    expect(button.className).toContain("[&[data-checked]:enabled:active>span]:bg-[var(--checkbox-ink-pressed)]")
  })

  it("the static ud-checkbox is ink too, its steps the same mixes", () => {
    const base = body(".ud-checkbox")
    expect(base).toMatch(/--checkbox-ink-hover:\s*color-mix\(in oklab, var\(--foreground\) 88%, var\(--background\)\)/)
    expect(base).toMatch(/--checkbox-ink-pressed:\s*color-mix\(in oklab, var\(--foreground\) 80%, var\(--background\)\)/)
    expect(base).toMatch(/(^|;|\s)color:\s*var\(--background\)/)
    const ticked = body(".ud-checkbox:checked")
    expect(ticked).toMatch(/--checkbox-fill:\s*var\(--foreground\)/)
    expect(ticked).toMatch(/--checkbox-edge:\s*var\(--foreground\)/)
    expect(ticked).toMatch(/--checkbox-hover:\s*var\(--checkbox-ink-hover\)/)
    expect(ticked).toMatch(/--checkbox-press:\s*var\(--checkbox-ink-pressed\)/)
    expect(body(".ud-checkbox:indeterminate")).toBe(ticked)
    for (const rule of rules.filter((r) => /\.ud-checkbox(?![-\w])/.test(r.selector))) expect(rule.body, rule.selector).not.toMatch(/--primary/)
  })
})
