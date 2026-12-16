import * as React from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { asChildToRender } from "@/components/ui/as-child-shim"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { LinkTab } from "@/components/ui/link-tabs"
import { NavItem } from "@/components/ui/nav-item"
import { Pressable } from "@/components/ui/pressable"
import { Skeleton } from "@/components/ui/skeleton"
import { TooltipProvider } from "@/components/ui/tooltip"

// Wave 5 slice 1 (W5-04, D-109, Δ-220): the six parts that took asChild in v4 compose through Base
// UI's useRender and mergeProps. With render as an element, the part's own props go under the
// element's: the classes join, both handlers run, both refs land. With render as a function, the
// function gets the merged props. Without render, each draws its v4 element. The temporary shim turns
// asChild and one element child into exactly what render gives.

type Part = {
  name: string
  slot: string
  tag: string
  draw: (props: Record<string, unknown>) => React.ReactElement
}

const PARTS: Part[] = [
  { name: "Button", slot: "button", tag: "BUTTON", draw: (props) => <Button {...props} /> },
  { name: "Badge", slot: "badge", tag: "SPAN", draw: (props) => <Badge {...props} /> },
  { name: "Pressable", slot: "pressable", tag: "BUTTON", draw: (props) => <Pressable {...props} /> },
  { name: "Skeleton", slot: "skeleton", tag: "DIV", draw: (props) => <Skeleton {...props} /> },
  { name: "LinkTab", slot: "link-tab", tag: "A", draw: (props) => <LinkTab {...props} /> },
  { name: "NavItem", slot: "nav-item", tag: "BUTTON", draw: (props) => <NavItem {...props} /> },
]

const host = (node: React.ReactNode) => render(<TooltipProvider>{node}</TooltipProvider>)
const slotted = (container: HTMLElement, slot: string) => container.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!

describe.each(PARTS)("$name renders through render (W5-04)", ({ slot, tag, draw }) => {
  it("draws its v4 element without render, its children inside", () => {
    const { container } = host(draw({ children: "Commande 1042" }))
    const element = slotted(container, slot)
    expect(element.tagName).toBe(tag)
    if (slot !== "skeleton") expect(element).toHaveTextContent("Commande 1042")
  })

  it("renders an element given in render, with its own props and the part's", () => {
    const { container } = host(draw({ render: <a href="/commandes/1042" title="Ouvrir" />, children: "Commande 1042" }))
    const element = slotted(container, slot)
    expect(element.tagName).toBe("A")
    expect(element).toHaveAttribute("href", "/commandes/1042")
    expect(element).toHaveAttribute("title", "Ouvrir")
    if (slot !== "skeleton") expect(element).toHaveTextContent("Commande 1042")
  })

  it("renders through a function given in render", () => {
    const seen = vi.fn()
    const { container } = host(
      draw({
        render: (props: Record<string, unknown>) => {
          seen(props["data-slot"])
          return <a href="/fonction" {...props} />
        },
        children: "Fonction",
      }),
    )
    const element = slotted(container, slot)
    expect(element.tagName).toBe("A")
    expect(element).toHaveAttribute("href", "/fonction")
    expect(seen).toHaveBeenCalledWith(slot)
  })

  it("joins the classes and lands both refs", () => {
    const partRef = React.createRef<HTMLElement>()
    const elementRef = React.createRef<HTMLAnchorElement>()
    const { container } = host(draw({ ref: partRef, className: "from-part", render: <a href="/r" ref={elementRef} className="from-element" />, children: "R" }))
    const element = slotted(container, slot)
    expect(element).toHaveClass("from-part")
    expect(element).toHaveClass("from-element")
    expect(partRef.current).toBe(element)
    expect(elementRef.current).toBe(element)
  })

  it("gives asChild, through the shim, the element render gives", () => {
    const viaRender = host(draw({ render: <a href="/meme" className="lien" />, children: "Même" })).container.innerHTML
    const viaAsChild = host(
      draw({
        asChild: true,
        children: (
          <a href="/meme" className="lien">
            Même
          </a>
        ),
      }),
    ).container.innerHTML
    // Base UI's generated ids (a NavItem's Tooltip trigger) differ between two renders.
    const noIds = (html: string) => html.replace(/ id="base-ui-[^"]*"/g, "")
    expect(noIds(viaAsChild)).toBe(noIds(viaRender))
  })
})

describe("the parts' own behaviour under render (W5-04)", () => {
  it("runs the element's handler and the part's", async () => {
    const user = userEvent.setup()
    const order: string[] = []
    render(<Pressable onClick={() => order.push("part")} render={<button type="button" onClick={() => order.push("element")} />}>Ouvrir</Pressable>)
    await user.click(screen.getByRole("button", { name: "Ouvrir" }))
    expect(order).toEqual(["element", "part"])
  })

  it("keeps the v4 defaults: Button writes no type, NavItem writes type=button, Skeleton hides itself", () => {
    const { container } = host(
      <>
        <Button>Envoyer</Button>
        <NavItem>Travaux</NavItem>
        <Skeleton className="h-4 w-16" />
      </>,
    )
    expect(screen.getByRole("button", { name: "Envoyer" })).not.toHaveAttribute("type")
    expect(screen.getByRole("button", { name: "Travaux" })).toHaveAttribute("type", "button")
    expect(slotted(container, "skeleton")).toHaveAttribute("aria-hidden", "true")
  })

  it("keeps a pending Button busy under render, and a press does nothing", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button pending onClick={onClick} render={<a href="#envoi" />}>Envoyer</Button>)
    const link = screen.getByRole("link", { name: "Envoyer" })
    expect(link).toHaveAttribute("aria-busy", "true")
    expect(link).toHaveAttribute("aria-disabled", "true")
    await user.click(link)
    expect(onClick).not.toHaveBeenCalled()
  })

  it("marks the current LinkTab and blocks a disabled one's press", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <>
        <LinkTab current render={<a href="?tab=apercu" />}>Aperçu</LinkTab>
        <LinkTab disabled onClick={onClick} href="?tab=fichiers">Fichiers</LinkTab>
      </>,
    )
    expect(screen.getByRole("link", { name: "Aperçu" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("link", { name: "Aperçu" })).toHaveAttribute("data-text", "Aperçu")
    await user.click(screen.getByRole("link", { name: "Fichiers" }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it("puts the Badge's mark before its children inside the element it renders", () => {
    const { container } = render(<Badge variant="icon" tone="warning" render={<time dateTime="2026-12-09" />}>En retard</Badge>)
    const element = slotted(container, "badge")
    expect(element.tagName).toBe("TIME")
    expect(element).toHaveAttribute("datetime", "2026-12-09")
    expect(element.firstElementChild?.tagName.toLowerCase()).toBe("svg")
    expect(element).toHaveTextContent("En retard")
  })
})

describe("asChildToRender (the shim, W5-04)", () => {
  it("passes props through, without asChild, when there is no asChild", () => {
    expect(asChildToRender({ children: "x", title: "t" })).toEqual({ children: "x", title: "t" })
    expect(asChildToRender({ asChild: false, children: "x" })).toEqual({ children: "x" })
  })

  it("turns asChild and one element child into render and that child's children, its key kept", () => {
    const child = <a key="k" href="/a" className="c">Texte</a>
    const out = asChildToRender({ asChild: true, children: child, title: "t" }) as { render: React.ReactElement<{ href: string; className: string; children?: unknown }>; children: unknown; title: string }
    expect(out.title).toBe("t")
    expect(out.children).toBe("Texte")
    expect(out.render.type).toBe("a")
    expect(out.render.key).toBe("k")
    expect(out.render.props.href).toBe("/a")
    expect(out.render.props.className).toBe("c")
    expect(out.render.props.children).toBeUndefined()
    expect("asChild" in out).toBe(false)
  })

  it("leaves a text child alone under asChild", () => {
    expect(asChildToRender({ asChild: true, children: "seul" })).toEqual({ children: "seul" })
  })
})
