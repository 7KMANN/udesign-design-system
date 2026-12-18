import * as React from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { Code, CodeBlock } from "@/components/ui/code-block"
import { markup as codeBlockMarkup } from "../../js/static/code-block"

// v5.1.0 slice F (code-block, Δ-283 proposed): a block of code that keeps every space, scrolls in its
// own box that a keyboard reaches, and copies itself; and Code, the inline code. The static twin,
// udStatic.markup.codeBlock, writes the same classes (tests/static-build.test.mjs runs it).

const withClipboard = (writeText: (text: string) => Promise<void>) => {
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
}

afterEach(() => {
  Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true })
})

describe("CodeBlock (code-block, Δ-283)", () => {
  it("keeps the code exactly as written and copies it", async () => {
    const code = "  npm i\n\tnpm run build\n"
    const writeText = vi.fn().mockResolvedValue(undefined)
    withClipboard(writeText)
    render(<CodeBlock code={code} label="Script d'installation" />)
    const region = screen.getByRole("region", { name: "Script d'installation" })
    expect(region).toHaveAttribute("data-slot", "code-block")
    expect(region).toHaveClass("ud-code-block")
    const shown = region.querySelector("pre > code")!
    expect(shown.textContent).toBe(code)
    const button = screen.getByRole("button", { name: "Copier" })
    expect(region).toContainElement(button)
    expect(button).toHaveAttribute("data-variant", "ghost")
    await act(async () => {
      fireEvent.click(button)
    })
    expect(writeText).toHaveBeenCalledWith(code)
    expect(button).toHaveTextContent("Copié")
  })

  it("selects the code where it shows when the clipboard refuses", async () => {
    withClipboard(vi.fn().mockRejectedValue(new Error("denied")))
    render(<CodeBlock code="ABC-123" label="Code" />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copier" }))
    })
    expect(screen.getByRole("button", { name: "Copie impossible" })).toBeInTheDocument()
    expect(window.getSelection()?.toString()).toBe("ABC-123")
  })

  it("its scroll box is in the Tab order, and wrap wraps", () => {
    const { rerender } = render(<CodeBlock code="npm run build" label="Construire" />)
    const region = screen.getByRole("region", { name: "Construire" })
    const scroll = region.querySelector("pre")!
    expect(scroll).toHaveAttribute("tabindex", "0")
    expect(scroll).toHaveAttribute("data-slot", "code-block-scroll")
    expect(region).not.toHaveAttribute("data-wrap")
    rerender(<CodeBlock code="npm run build" label="Construire" wrap />)
    expect(screen.getByRole("region", { name: "Construire" })).toHaveAttribute("data-wrap", "")
  })

  it("names no region without a label, copies in English, and can leave the copy out", () => {
    const { container, rerender } = render(<CodeBlock code="x" lang="en" />)
    expect(screen.queryByRole("region")).toBeNull()
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument()
    rerender(<CodeBlock code="x" copy={false} />)
    expect(screen.queryByRole("button")).toBeNull()
    expect(container.querySelector(".ud-code-block pre > code")?.textContent).toBe("x")
  })

  it("passes its props and ref to the block", () => {
    const ref = React.createRef<HTMLDivElement>()
    render(<CodeBlock ref={ref} code="x" label="Code" className="mt-4" id="bloc" />)
    expect(ref.current).toBe(screen.getByRole("region", { name: "Code" }))
    expect(ref.current).toHaveClass("ud-code-block", "mt-4")
    expect(ref.current).toHaveAttribute("id", "bloc")
  })

  it("draws as its static twin: the same classes in the same places", () => {
    const { container } = render(<CodeBlock code={"a\n  b"} label="Exemple" wrap />)
    const html = codeBlockMarkup({ code: "a\n  b", label: "Exemple", wrap: true, id: "exemple" })
    const host = document.createElement("div")
    host.innerHTML = html
    const outline = (root: Element) =>
      [...root.querySelectorAll(".ud-code-block, .ud-code-block > pre, .ud-code-block > pre > code")].map((node) => `${node.tagName}.${[...node.classList].filter((name) => name.startsWith("ud-")).join(".")}`)
    expect(outline(host)).toEqual(outline(container))
    expect(host.querySelector(".ud-code-block")).toHaveAttribute("data-wrap", "")
    expect(host.querySelector(".ud-code-block")).toHaveAttribute("aria-label", "Exemple")
  })
})

describe("Code (code-block, Δ-283)", () => {
  it("is an inline <code class=\"ud-code\"> with its props and ref", () => {
    const ref = React.createRef<HTMLElement>()
    render(
      <p>
        Lancez <Code ref={ref} title="commande">npm run build</Code>.
      </p>,
    )
    expect(ref.current?.tagName).toBe("CODE")
    expect(ref.current).toHaveClass("ud-code")
    expect(ref.current).toHaveAttribute("data-slot", "code")
    expect(ref.current).toHaveAttribute("title", "commande")
    expect(ref.current).toHaveTextContent("npm run build")
  })
})
