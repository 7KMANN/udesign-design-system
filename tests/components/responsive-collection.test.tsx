import { act, render, screen } from "@testing-library/react"
import { renderToString } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ResponsiveCollection } from "@/components/ui/responsive-collection"

// ResponsiveCollection mount="one" (W3-11, D-89 proposed): only the layout that fits mounts after
// hydration, so a long table is not built twice. The server and the first hydrating render write
// both, so the markup matches. "one" is the default from v5.0.0 (W5-27, Δ-241); "both" keeps v4's
// behaviour, and the codemod writes it on v4 call sites.

let wide = true
let listeners: Array<() => void> = []

beforeEach(() => {
  wide = true
  listeners = []
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      get matches() {
        return query.includes("min-width: 768px") && wide
      },
      media: query,
      addEventListener: (_: string, listener: () => void) => listeners.push(listener),
      removeEventListener: (_: string, listener: () => void) => (listeners = listeners.filter((l) => l !== listener)),
    })),
  )
})

afterEach(() => vi.unstubAllGlobals())

const collection = (mount?: "both" | "one") => <ResponsiveCollection mount={mount} desktop={<p>Bureau</p>} mobile={<p>Téléphone</p>} />

describe("ResponsiveCollection", () => {
  it('mounts only the layout that fits by default from v5.0.0 (W5-27, Δ-241)', () => {
    const { container } = render(collection())
    expect(container.firstElementChild).toHaveAttribute("data-mount", "one")
    expect(screen.getByText("Bureau")).toBeInTheDocument()
    expect(screen.queryByText("Téléphone")).toBeNull()
  })

  it('writes both layouts on the server by default too, so hydration matches', () => {
    const html = renderToString(collection())
    expect(html).toContain("Bureau")
    expect(html).toContain("Téléphone")
    expect(html).toContain('data-mount="one"')
  })

  it('mount="both" renders both layouts and hides one with CSS, as v4 did', () => {
    const { container } = render(collection("both"))
    expect(container.firstElementChild).toHaveAttribute("data-mount", "both")
    expect(screen.getByText("Bureau").parentElement).toHaveClass("hidden", "md:block")
    expect(screen.getByText("Téléphone").parentElement).toHaveClass("md:hidden")
  })

  it('mount="one" mounts only the desk from 768px, only the phone under it, and follows the window', () => {
    render(collection("one"))
    expect(screen.getByText("Bureau")).toBeInTheDocument()
    expect(screen.queryByText("Téléphone")).toBeNull()
    act(() => {
      wide = false
      listeners.forEach((listener) => listener())
    })
    expect(screen.getByText("Téléphone")).toBeInTheDocument()
    expect(screen.queryByText("Bureau")).toBeNull()
  })

  it('mount="one" writes both on the server, so hydration matches', () => {
    const html = renderToString(collection("one"))
    expect(html).toContain("Bureau")
    expect(html).toContain("Téléphone")
    expect(html).toContain('data-mount="one"')
  })

  it("renders both where the window cannot be read", () => {
    vi.stubGlobal("matchMedia", undefined)
    render(collection("one"))
    expect(screen.getByText("Bureau")).toBeInTheDocument()
    expect(screen.getByText("Téléphone")).toBeInTheDocument()
  })
})
