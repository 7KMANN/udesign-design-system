import fs from "node:fs"
import path from "node:path"
import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import axe from "axe-core"
import { describe, expect, it, vi } from "vitest"

import { CheckboxField } from "@/components/ui/checkbox-field"

// v5.2.0 Q-06 (ECH-527): CheckboxField, a checkbox and its words on one line, the React twin of the
// static ud-checkbox-field. The box lines up with the text above it (its 44px target pulled out on the
// start side) and the words sit --space-2 after the box; the whole line is the press. What the browser
// paints: tests/e2e/v520-s1.spec.ts.

const root = path.resolve(__dirname, "../..")
const css = fs.readFileSync(path.join(root, "css/components.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim(), body: m[2] }))
const selectors = (list: string) => {
  const out: string[] = []
  let depth = 0
  let current = ""
  for (const char of list) {
    if (char === "(") depth += 1
    if (char === ")") depth -= 1
    if (char === "," && depth === 0) {
      out.push(current.trim())
      current = ""
    } else current += char
  }
  return [...out, current.trim()]
}
const body = (selector: string) =>
  rules
    .filter((r) => selectors(r.selector).includes(selector))
    .map((r) => r.body)
    .join(";")
const registry = JSON.parse(fs.readFileSync(path.join(root, "registry.json"), "utf8")) as { items: { name: string; type: string; registryDependencies?: string[]; files: { path: string; target: string }[] }[] }

describe("CheckboxField (v5.2.0 Q-06)", () => {
  it("is a label around the checkbox and its words, which name it", () => {
    const { container } = render(<CheckboxField name="public">Public</CheckboxField>)
    const line = container.querySelector('[data-slot="checkbox-field"]')!
    expect(line.tagName).toBe("LABEL")
    expect(line).toHaveClass("ud-checkbox-field")
    const box = screen.getByRole("checkbox", { name: "Public" })
    expect(line).toContainElement(box)
    expect(line.getAttribute("for")).toBe(box.id)
    expect(line.querySelector('[data-slot="checkbox-field-label"]')).toHaveTextContent("Public")
  })

  it("ticks from a press anywhere on the line, the words included", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<CheckboxField onCheckedChange={onCheckedChange}>Afficher hors filtre</CheckboxField>)
    const box = screen.getByRole("checkbox", { name: "Afficher hors filtre" })
    await user.click(screen.getByText("Afficher hors filtre"))
    expect(box).toHaveAttribute("aria-checked", "true")
    expect(onCheckedChange).toHaveBeenCalledTimes(1)
    expect(onCheckedChange.mock.calls[0][0]).toBe(true)
    await user.click(box)
    expect(box).toHaveAttribute("aria-checked", "false")
    expect(onCheckedChange).toHaveBeenCalledTimes(2)
  })

  it("passes the checkbox's own props to it, its ref the box; className goes on the line", () => {
    const ref = React.createRef<HTMLButtonElement>()
    const { container } = render(
      <CheckboxField ref={ref} id="paye" checked="indeterminate" onCheckedChange={() => undefined} className="mt-2">
        Payé
      </CheckboxField>,
    )
    const box = screen.getByRole("checkbox", { name: "Payé" })
    expect(ref.current).toBe(box)
    expect(box.id).toBe("paye")
    expect(box).toHaveAttribute("aria-checked", "mixed")
    expect(container.querySelector('[data-slot="checkbox-field"]')).toHaveClass("ud-checkbox-field", "mt-2")
  })

  it("says disabled on the line too, and a press does nothing", async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    const { container } = render(
      <CheckboxField disabled onCheckedChange={onCheckedChange}>
        Facturable
      </CheckboxField>,
    )
    expect(container.querySelector('[data-slot="checkbox-field"]')).toHaveAttribute("data-disabled")
    await user.click(screen.getByText("Facturable"))
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it("posts its value in a form, through the checkbox", () => {
    const { container } = render(
      <form>
        <CheckboxField name="decoration" value="broderie" defaultChecked>
          Broderie
        </CheckboxField>
      </form>,
    )
    expect(new FormData(container.querySelector("form")!).get("decoration")).toBe("broderie")
  })

  it("renders without axe violations", async () => {
    const { container } = render(
      <main>
        <CheckboxField defaultChecked>Inter</CheckboxField>
        <CheckboxField disabled>Roboto</CheckboxField>
      </main>,
    )
    expect((await axe.run(container)).violations).toEqual([])
  })

  it("pulls the target out on the start side, so the box lines up with the text above, the words --space-2 after it", () => {
    expect(body(".ud-checkbox-field")).toMatch(/margin-inline-start:\s*calc\(\(var\(--touch-target-min\) - 1\.25rem\) \/ -2\)/)
    expect(body(".ud-checkbox-field")).toMatch(/gap:\s*0/)
    for (const box of [".ud-checkbox-field > .ud-checkbox", '.ud-checkbox-field > [data-slot="checkbox"]'])
      expect(body(box), box).toMatch(/margin-inline-end:\s*calc\(var\(--space-2\) - \(var\(--touch-target-min\) - 1\.25rem\) \/ 2\)/)
  })

  it("rings the square, not the pulled-out target, React's and the static box's", () => {
    for (const target of [".ud-checkbox-field > .ud-checkbox:focus-visible", '.ud-checkbox-field > [data-slot="checkbox"]:focus-visible']) expect(body(target), target).toMatch(/outline-style:\s*none/)
    for (const square of ['.ud-checkbox-field > [data-slot="checkbox"]:focus-visible > [data-slot="checkbox-box"]', ".ud-checkbox-field > .ud-checkbox:focus-visible::before"]) {
      expect(body(square), square).toMatch(/outline:\s*var\(--focus-ring-width, 2px\) solid var\(--interactive-focus\)/)
      expect(body(square), square).toMatch(/outline-offset:\s*var\(--focus-ring-offset, 2px\)/)
    }
  })

  it("hovers and presses the React box from the whole line, as the static field's does", () => {
    const hoverEmpty = '.ud-checkbox-field:hover > [data-slot="checkbox"]:enabled:not(:active)[data-unchecked] > [data-slot="checkbox-box"]'
    expect(body(hoverEmpty)).toMatch(/background:\s*var\(--canvas-hover\)/)
    for (const state of ["checked", "indeterminate"]) {
      expect(body(`.ud-checkbox-field:hover > [data-slot="checkbox"]:enabled:not(:active)[data-${state}] > [data-slot="checkbox-box"]`)).toMatch(/background:\s*var\(--checkbox-ink-hover\)/)
      expect(body(`.ud-checkbox-field:active > [data-slot="checkbox"]:enabled[data-${state}] > [data-slot="checkbox-box"]`)).toMatch(/background:\s*var\(--checkbox-ink-pressed\)/)
    }
    expect(css).toMatch(/@media \(hover: hover\) \{[^}]*\.ud-checkbox-field:hover > \[data-slot="checkbox"\]/)
    expect(body('.ud-checkbox-field:active > [data-slot="checkbox"]:enabled > [data-slot="checkbox-box"]')).toMatch(/background:\s*var\(--interactive-pressed\)/)
    for (const disabled of [".ud-checkbox-field:has(> .ud-checkbox:disabled)", '.ud-checkbox-field:has(> [data-slot="checkbox"]:disabled)']) expect(body(disabled), disabled).toMatch(/cursor:\s*not-allowed/)
  })

  it("is its own registry item, installing the checkbox", () => {
    const item = registry.items.find((entry) => entry.name === "checkbox-field")!
    expect(item.type).toBe("registry:ui")
    expect(item.registryDependencies).toEqual(["utils", "@udesign/checkbox"])
    expect(item.files).toEqual([{ path: "registry/new-york/ui/checkbox-field.tsx", type: "registry:ui", target: "components/ui/checkbox-field.tsx" }])
  })
})
