import * as React from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Alert, AlertActions, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { toneIcons } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { IconButton } from "@/components/ui/icon-button"
import { mount as mountAlerts } from "../../js/static/alert"

// Wave 2, slice 5 (W2-33, Δ-115; W2-23's cut line, D-82): Alert's icon, actions, dismiss and flush,
// and IconButton's default tooltip, in jsdom. The look, the 375 fit and axe run in the browser
// (tests/e2e/wave2-finish.spec.ts and the alert matrix in tests/e2e/workbench-controls.spec.ts).

afterEach(() => {
  document.documentElement.lang = "fr-CA"
})

describe("Alert (W2-33)", () => {
  it("draws the tone's fixed icon, Badge B's, only when asked, hidden from assistive technology", () => {
    const { container, rerender } = render(<Alert tone="warning"><AlertTitle>Épreuve en attente</AlertTitle></Alert>)
    expect(container.querySelector('[data-slot="alert-icon"]')).toBeNull()
    rerender(<Alert tone="warning" icon><AlertTitle>Épreuve en attente</AlertTitle></Alert>)
    const icon = container.querySelector('[data-slot="alert-icon"]') as SVGElement
    expect(icon).toHaveAttribute("aria-hidden", "true")
    // lucide writes the icon's name as a class: the warning tone's is TriangleAlert, as in badge.tsx.
    const { container: badgeIcon } = render(React.createElement(toneIcons.warning))
    const name = Array.from((badgeIcon.querySelector("svg") as SVGElement).classList).find((c) => c.startsWith("lucide-") && c !== "lucide-icon")
    expect(icon.classList).toContain(name)
  })

  it("onDismiss shows a ghost close named after the page's language, and runs the caller's dismiss", async () => {
    const onDismiss = vi.fn()
    document.documentElement.lang = "fr-CA"
    const { unmount } = render(<Alert tone="info" onDismiss={onDismiss}><AlertTitle>Six tailles à recevoir</AlertTitle></Alert>)
    const close = await screen.findByRole("button", { name: "Fermer" })
    expect(close).toHaveAttribute("data-slot", "alert-dismiss")
    expect(close).toHaveAttribute("data-variant", "ghost")
    expect(close).toHaveAttribute("type", "button")
    await userEvent.click(close)
    expect(onDismiss).toHaveBeenCalledTimes(1)
    unmount()
    document.documentElement.lang = "en"
    render(<Alert onDismiss={() => {}}>Saved.</Alert>)
    expect(await screen.findByRole("button", { name: "Close" })).toBeInTheDocument()
  })

  it("when the caller removes the alert, the focus moves to the next control, as the static twin's does", async () => {
    // jsdom lays nothing out: every element counts as shown.
    const rects = vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList)
    function Page() {
      const [shown, setShown] = React.useState(true)
      return (
        <>
          <button type="button">Avant</button>
          {shown ? <Alert onDismiss={() => setShown(false)}>Six tailles à recevoir</Alert> : null}
          <a href="#suite">Suite</a>
        </>
      )
    }
    render(<Page />)
    const close = screen.getByRole("button", { name: "Fermer" })
    close.focus()
    await act(async () => {
      fireEvent.click(close)
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
    })
    expect(screen.queryByText("Six tailles à recevoir")).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Suite" }))
    rects.mockRestore()
  })

  it("an alert the caller keeps keeps the focus where it was", async () => {
    render(<Alert onDismiss={() => {}}>Gardée</Alert>)
    const close = screen.getByRole("button", { name: "Fermer" })
    close.focus()
    await act(async () => {
      fireEvent.click(close)
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
    })
    expect(document.activeElement).toBe(close)
  })

  it("dismissLabel and lang win over the page's language", async () => {
    document.documentElement.lang = "en"
    render(
      <>
        <Alert onDismiss={() => {}} lang="fr">A</Alert>
        <Alert onDismiss={() => {}} dismissLabel="Masquer l'avis">B</Alert>
      </>,
    )
    expect(await screen.findByRole("button", { name: "Fermer" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Masquer l'avis" })).toBeInTheDocument()
  })

  it("no dismiss, no close and no room kept for it; with one, the text keeps clear of the corner", () => {
    const { container, rerender } = render(<Alert>Notice</Alert>)
    const alert = container.querySelector('[data-slot="alert"]') as HTMLElement
    expect(alert.querySelector('[data-slot="alert-dismiss"]')).toBeNull()
    expect(alert.className).not.toContain("pr-[calc(var(--control-height")
    rerender(<Alert onDismiss={() => {}}>Notice</Alert>)
    expect(alert.className).toContain("pr-[calc(var(--control-height,2.75rem)_+_var(--space-2,0.5rem))]")
  })

  it("AlertActions holds the actions under the text, and an Alert's own ladder keeps them on the card colour", () => {
    const { container } = render(
      <Alert tone="danger" icon>
        <AlertTitle>Paiement refusé</AlertTitle>
        <AlertDescription>La carte a été refusée.</AlertDescription>
        <AlertActions>
          <Button size="compact" variant="secondary">Réessayer</Button>
          <Button size="compact" variant="ghost">Plus tard</Button>
        </AlertActions>
      </Alert>,
    )
    const actions = container.querySelector('[data-slot="alert-actions"]') as HTMLElement
    expect(actions.className).toContain("flex-wrap")
    expect(actions.querySelectorAll("button")).toHaveLength(2)
    expect(Array.from(actions.querySelectorAll("button")).map((b) => b.getAttribute("data-variant"))).toEqual(["secondary", "ghost"])
    const alert = container.querySelector('[data-slot="alert"]') as HTMLElement
    for (const hook of ["[--secondary:var(--card)]", "[--interactive-hover:var(--card)]", "[--interactive-pressed:var(--secondary-pressed)]"]) {
      expect(alert.className).toContain(hook)
    }
  })

  it("flush is square with no side lines, and the tone stays", () => {
    const { container } = render(<Alert tone="success" flush>Commande envoyée.</Alert>)
    const alert = container.querySelector('[data-slot="alert"]') as HTMLElement
    expect(alert).toHaveAttribute("data-flush", "true")
    expect(alert.className).toContain("rounded-none")
    expect(alert.className).toContain("border-x-0")
    expect(alert.className).toContain("bg-[var(--tone-success-surface)]")
  })
})

describe("IconButton's tooltip (W2-23's cut line, D-82)", () => {
  it("adds nothing to the page at rest: no tooltip, no anchor, the button alone", () => {
    const { container } = render(<IconButton icon={<svg aria-hidden="true" />} label="Modifier" />)
    expect(container.children).toHaveLength(1)
    expect(container.firstElementChild?.tagName).toBe("BUTTON")
    expect(screen.queryByRole("tooltip")).toBeNull()
  })

  it("shows its label on a keyboard focus, and closes on Escape", async () => {
    render(<IconButton icon={<svg aria-hidden="true" />} label="Modifier" />)
    await userEvent.tab()
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Modifier")
    const button = screen.getByRole("button", { name: "Modifier" })
    // The tooltip repeats the name: the button does not point at it, so it is said once.
    expect(button).not.toHaveAttribute("aria-describedby")
    await userEvent.keyboard("{Escape}")
    expect(screen.queryByRole("tooltip")).toBeNull()
  })

  it("tooltip={false} opts out, and shortcut names the keys on the button", async () => {
    render(
      <>
        <IconButton icon={<svg aria-hidden="true" />} label="Fermer" tooltip={false} />
        <IconButton icon={<svg aria-hidden="true" />} label="Chercher" shortcut="mod+k" />
      </>,
    )
    expect(screen.getByRole("button", { name: "Chercher" })).toHaveAttribute("aria-keyshortcuts", "Control+K Meta+K")
    await userEvent.tab()
    expect(screen.getByRole("button", { name: "Fermer" })).toHaveFocus()
    expect(screen.queryByRole("tooltip")).toBeNull()
  })

  it("a disabled one shows no tooltip, even when the pointer rests on it", async () => {
    const { rerender } = render(<IconButton icon={<svg aria-hidden="true" />} label="Enregistrer" disabled />)
    const button = screen.getByRole("button", { name: "Enregistrer" })
    act(() => {
      fireEvent.pointerMove(button, { pointerType: "mouse" })
      fireEvent.focus(button)
    })
    await new Promise((resolve) => setTimeout(resolve, 500))
    expect(screen.queryByRole("tooltip")).toBeNull()
    // The same button, enabled again, keeps its element.
    rerender(<IconButton icon={<svg aria-hidden="true" />} label="Enregistrer" />)
    expect(screen.getByRole("button", { name: "Enregistrer" })).toBe(button)
  })

  it("a focus that is not a keyboard's does not open it", () => {
    render(<IconButton icon={<svg aria-hidden="true" />} label="Menu" />)
    const button = screen.getByRole("button", { name: "Menu" })
    const matches = button.matches.bind(button)
    button.matches = ((selector: string) => (selector === ":focus-visible" ? false : matches(selector))) as typeof button.matches
    act(() => {
      fireEvent.focus(button)
    })
    expect(screen.queryByRole("tooltip")).toBeNull()
  })

  it("keeps the caller's onFocus, ref and Button props", () => {
    const onFocus = vi.fn()
    const ref = React.createRef<HTMLButtonElement>()
    render(<IconButton ref={ref} icon={<svg aria-hidden="true" />} label="Ajouter" variant="secondary" onFocus={onFocus} />)
    const button = screen.getByRole("button", { name: "Ajouter" })
    expect(ref.current).toBe(button)
    expect(button).toHaveAttribute("data-variant", "secondary")
    expect(button).toHaveAttribute("data-size", "icon")
    act(() => {
      button.focus()
    })
    expect(onFocus).toHaveBeenCalled()
  })
})

describe("ud-alert-dismiss in dist/ud-static.js (W2-33, the static twin)", () => {
  // jsdom lays nothing out: every element counts as shown, as in a page where the alert sits in view.
  beforeEach(() => {
    vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList)
  })
  const page = (lang = "fr-CA") => {
    document.documentElement.lang = lang
    document.body.innerHTML = `
      <button id="before" type="button">Avant</button>
      <div class="ud-alert ud-alert-info" id="notice"><p class="ud-alert-title">Six tailles à recevoir</p><button type="button" class="ud-alert-dismiss"></button></div>
      <a id="after" href="#suite">Suite</a>`
    mountAlerts(document)
    return {
      alert: document.getElementById("notice") as HTMLElement,
      close: document.querySelector(".ud-alert-dismiss") as HTMLButtonElement,
    }
  }

  afterEach(() => {
    document.body.innerHTML = ""
    vi.restoreAllMocks()
  })

  it("names the button after the page's language, hides the alert and moves the focus on", () => {
    const { alert, close } = page()
    expect(close).toHaveAttribute("aria-label", "Fermer")
    close.focus()
    close.click()
    expect(alert.hidden).toBe(true)
    expect(document.activeElement?.id).toBe("after")
  })

  it("in English it says Close, and a name the page gave stays", () => {
    document.documentElement.lang = "en"
    document.body.innerHTML = `<div class="ud-alert"><button type="button" class="ud-alert-dismiss"></button></div><div class="ud-alert"><button type="button" class="ud-alert-dismiss" aria-label="Hide the notice"></button></div>`
    mountAlerts(document)
    const [first, second] = Array.from(document.querySelectorAll(".ud-alert-dismiss"))
    expect(first).toHaveAttribute("aria-label", "Close")
    expect(second).toHaveAttribute("aria-label", "Hide the notice")
  })

  it("a page that cancels ud-dismiss keeps the alert; mounting twice binds once", () => {
    const { alert, close } = page()
    mountAlerts(document)
    const seen = vi.fn((event: Event) => event.preventDefault())
    alert.addEventListener("ud-dismiss", seen)
    close.click()
    expect(seen).toHaveBeenCalledTimes(1)
    expect(alert.hidden).toBe(false)
  })

  it("with nothing after it, the focus goes back to what comes before", () => {
    document.documentElement.lang = "fr-CA"
    document.body.innerHTML = `<button id="before" type="button">Avant</button><div class="ud-alert"><button type="button" class="ud-alert-dismiss"></button></div>`
    mountAlerts(document)
    const close = document.querySelector(".ud-alert-dismiss") as HTMLButtonElement
    close.focus()
    close.click()
    expect(document.activeElement?.id).toBe("before")
  })
})
