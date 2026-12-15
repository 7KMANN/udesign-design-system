import * as React from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"
import axe from "axe-core"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Disclosure } from "@/components/ui/disclosure"
import { RecordHeader, RecordLayout, RecordMain, RecordSidebar } from "@/components/ui/record-layout"
import { Steps } from "@/components/ui/steps"

// W4-24 and W4-25 (D-97, Δ-207, Δ-208 proposed): RecordLayout, and the React Steps and Disclosure,
// whose markup equals their static twins' (css/components.css, examples/static-catalog.html).

async function noViolations(container: HTMLElement) {
  const result = await axe.run(container, { rules: { region: { enabled: false } } })
  expect(result.violations.map((violation) => violation.id)).toEqual([])
}

/** The node with its data-slot attributes off, the one thing the React twin adds. */
function withoutSlots(node: Element): Element {
  const copy = node.cloneNode(true) as Element
  for (const element of [copy, ...copy.querySelectorAll("[data-slot]")]) element.removeAttribute("data-slot")
  return copy
}

const parse = (html: string) => {
  const box = document.createElement("div")
  box.innerHTML = html
  return box.firstElementChild!
}

beforeEach(() => {
  document.documentElement.lang = "fr-CA"
})

describe("Steps (W4-25)", () => {
  it("renders the static twin's markup: an <ol class=ud-steps>, the current step aria-current", async () => {
    const { container } = render(<Steps aria-label="Étapes de la commande" steps={["Articles", "Tailles", "Soumission"]} current={1} />)
    const ol = container.firstElementChild!
    expect(ol).toHaveAttribute("data-slot", "steps")
    const twin = parse('<ol class="ud-steps" aria-label="Étapes de la commande"><li>Articles</li><li aria-current="step">Tailles</li><li>Soumission</li></ol>')
    expect(withoutSlots(ol).isEqualNode(twin)).toBe(true)
    await noViolations(container)
  })

  it("makes a step one may go back to a link inside its <li>", () => {
    const { container } = render(<Steps aria-label="Étapes" steps={[{ label: "Articles", href: "#articles" }, "Tailles"]} current={1} />)
    const twin = parse('<ol class="ud-steps" aria-label="Étapes"><li><a href="#articles">Articles</a></li><li aria-current="step">Tailles</li></ol>')
    expect(withoutSlots(container.firstElementChild!).isEqualNode(twin)).toBe(true)
    expect(screen.getByRole("link", { name: "Articles" })).toHaveAttribute("href", "#articles")
  })

  it("keeps a class a page adds beside ud-steps", () => {
    const { container } = render(<Steps steps={["Un"]} current={0} className="mt-4" />)
    expect(container.firstElementChild).toHaveClass("ud-steps", "mt-4")
  })
})

describe("Disclosure (W4-25)", () => {
  it("renders the static twin's markup: a native <details class=ud-disclosure> and its <summary>", async () => {
    const { container } = render(
      <Disclosure summary="Comment choisir sa taille">
        <p>Comparez avec un vêtement que vous portez déjà.</p>
      </Disclosure>,
    )
    const details = container.firstElementChild!
    expect(details).toHaveAttribute("data-slot", "disclosure")
    const twin = parse('<details class="ud-disclosure"><summary>Comment choisir sa taille</summary><p>Comparez avec un vêtement que vous portez déjà.</p></details>')
    expect(withoutSlots(details).isEqualNode(twin)).toBe(true)
    await noViolations(container)
  })

  it("defaultOpen opens it, and a toggle reports onOpenChange", () => {
    const onOpenChange = vi.fn()
    const { container } = render(
      <Disclosure summary="Détails" defaultOpen onOpenChange={onOpenChange}>
        <p>Texte</p>
      </Disclosure>,
    )
    const details = container.querySelector("details")!
    expect(details.open).toBe(true)
    // The toggle a browser fires once an open <details> mounts is no change.
    fireEvent(details, new Event("toggle"))
    expect(onOpenChange).not.toHaveBeenCalled()
    details.open = false
    fireEvent(details, new Event("toggle"))
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    details.open = true
    fireEvent(details, new Event("toggle"))
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    expect(onOpenChange).toHaveBeenCalledTimes(2)
  })

  it("controlled, it follows open and puts the state back when the page keeps it", () => {
    function Kept({ lock }: { lock: boolean }) {
      const [open, setOpen] = React.useState(false)
      return (
        <>
          <Disclosure summary="Détails" open={open} onOpenChange={(next) => !lock && setOpen(next)}>
            <p>Texte</p>
          </Disclosure>
          <button type="button" onClick={() => setOpen((value) => !value)}>
            Basculer
          </button>
        </>
      )
    }
    const { container, rerender } = render(<Kept lock={false} />)
    const details = container.querySelector("details")!
    expect(details.open).toBe(false)
    fireEvent.click(screen.getByRole("button", { name: "Basculer" }))
    expect(details.open).toBe(true)
    details.open = false
    fireEvent(details, new Event("toggle"))
    expect(details.open).toBe(false)
    rerender(<Kept lock />)
    fireEvent.click(screen.getByRole("button", { name: "Basculer" }))
    expect(details.open).toBe(true)
    // The page refuses the change: the open state stays the page's.
    act(() => {
      details.open = false
      fireEvent(details, new Event("toggle"))
    })
    expect(details.open).toBe(true)
  })

  it("keeps the summary's own classes beside the browser's marker rules", () => {
    const { container } = render(
      <Disclosure summary="Groupe" summaryClassName="text-sm">
        <p>Texte</p>
      </Disclosure>,
    )
    expect(container.querySelector("summary")).toHaveClass("text-sm")
  })
})

type Listener = (event: { matches: boolean }) => void

/** A window of a given width for matchMedia, that can move. */
function stubWidth(initial: number) {
  let width = initial
  const lists = new Map<string, Set<Listener>>()
  const matches = (query: string) => {
    const min = Number(/min-width:\s*(\d+)px/.exec(query)?.[1] ?? 0)
    return width >= min
  }
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      return matches(query)
    },
    media: query,
    addEventListener: (_: string, listener: Listener) => {
      if (!lists.has(query)) lists.set(query, new Set())
      lists.get(query)!.add(listener)
    },
    removeEventListener: (_: string, listener: Listener) => lists.get(query)?.delete(listener),
  }))
  return (next: number) => {
    width = next
    act(() => {
      for (const [query, listeners] of lists) for (const listener of listeners) listener({ matches: matches(query) })
    })
  }
}

const Record = () => (
  <RecordLayout>
    <RecordHeader>
      <h1>Tuques brodées</h1>
    </RecordHeader>
    <RecordSidebar>
      <p>Statut : En production</p>
    </RecordSidebar>
    <RecordMain>
      <p>24 tuques</p>
    </RecordMain>
  </RecordLayout>
)

describe("RecordLayout (W4-24)", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("wears the ud-record classes: the header, then the properties, then the main column", async () => {
    stubWidth(1440)
    const { container } = render(<Record />)
    const record = container.querySelector(".ud-record")!
    expect(record).toHaveAttribute("data-slot", "record-layout")
    expect([...record.children].map((child) => child.className)).toEqual(["ud-record-header", "ud-record-side", "ud-record-main"])
    const side = screen.getByRole("complementary", { name: "Propriétés" })
    expect(side.tagName).toBe("ASIDE")
    expect(side.querySelector("details")).toHaveClass("ud-disclosure")
    await noViolations(container)
  })

  it("from 1024px the properties are always open; a press on the hidden summary changes nothing", () => {
    stubWidth(1440)
    const { container } = render(<Record />)
    const details = container.querySelector(".ud-record-side details") as HTMLDetailsElement
    expect(details.open).toBe(true)
    act(() => {
      details.open = false
      fireEvent(details, new Event("toggle"))
    })
    expect(details.open).toBe(true)
  })

  it("Détails is open from 768 to 1023px and closed under 768px; a person's fold holds until a breakpoint", () => {
    const resize = stubWidth(375)
    const { container } = render(<Record />)
    const details = container.querySelector(".ud-record-side details") as HTMLDetailsElement
    expect(details.querySelector("summary")).toHaveTextContent("Détails")
    expect(details.open).toBe(false)
    act(() => {
      details.open = true
      fireEvent(details, new Event("toggle"))
    })
    expect(details.open).toBe(true)
    // Still under 768px: the person's choice holds.
    resize(500)
    expect(details.open).toBe(true)
    resize(800)
    expect(details.open).toBe(true)
    act(() => {
      details.open = false
      fireEvent(details, new Event("toggle"))
    })
    expect(details.open).toBe(false)
    resize(1200)
    expect(details.open).toBe(true)
    resize(900)
    expect(details.open).toBe(true)
    resize(375)
    expect(details.open).toBe(false)
  })

  it("speaks English after the nearest lang", () => {
    stubWidth(375)
    render(
      <div lang="en">
        <Record />
      </div>,
    )
    expect(screen.getByRole("complementary", { name: "Properties" })).toBeInTheDocument()
    expect(screen.getByText("Details")).toBeInTheDocument()
  })
})
