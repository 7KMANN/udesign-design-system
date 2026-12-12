import { afterEach, describe, expect, it } from "vitest"
import {
  FORCE_ALL_ATTR,
  forcedForm,
  installForcedStates,
  rewriteDocument,
  rewriteSelector,
  rewriteSelectorList,
  splitSelectorList,
} from "../../showcase/src/workbench/force-states"

// The forced-state engine (showcase/src/workbench/force-states.ts), on the selector shapes the
// workbench plan lists (docs/research/2026-12-components/workbench.md, 3.5): our registry's
// Tailwind variants, the static classes in dist/tokens.css and the proposal overlays. The browser
// side, that a forced cell computes as the real state, is tests/e2e/workbench.spec.ts.

const hover = forcedForm("hover")
const active = forcedForm("active")
const focusVisible = forcedForm("focus-visible")

describe("rewriteSelector", () => {
  it("replaces the pseudo-class with an attribute test of the same specificity", () => {
    expect(hover).toBe(`:is([data-ud-force~="hover"], [data-ud-force-all~="hover"] *)`)
    expect(rewriteSelector(".ud-btn-primary:hover")).toBe(`.ud-btn-primary${hover}`)
    expect(rewriteSelector(".ud-btn:active")).toBe(`.ud-btn${active}`)
    expect(rewriteSelector(".ud-btn:focus-visible")).toBe(`.ud-btn${focusVisible}`)
  })

  it("leaves a selector with no forced state alone", () => {
    expect(rewriteSelector(".ud-btn")).toBeNull()
    expect(rewriteSelector(".ud-btn:disabled")).toBeNull()
    expect(rewriteSelector('.ud-btn[aria-disabled="true"]')).toBeNull()
    expect(rewriteSelector("a:visited")).toBeNull()
  })

  it("reads Tailwind's escaped class names: an escaped colon is part of the name", () => {
    // hover:bg-[var(--primary-hover)]
    expect(rewriteSelector(".hover\\:bg-\\[var\\(--primary-hover\\)\\]:hover")).toBe(
      `.hover\\:bg-\\[var\\(--primary-hover\\)\\]${hover}`,
    )
    // focus-visible:outline-[color:var(--interactive-focus)]
    expect(rewriteSelector(".focus-visible\\:outline-\\[color\\:var\\(--interactive-focus\\)\\]:focus-visible")).toBe(
      `.focus-visible\\:outline-\\[color\\:var\\(--interactive-focus\\)\\]${focusVisible}`,
    )
    // A class whose escaped name holds the word: nothing outside it is a state.
    expect(rewriteSelector(".group-hover\\:underline")).toBeNull()
    // A hex escape that ends in a space is not a combinator.
    expect(rewriteSelector(".\\31 0px:hover")).toBe(`.\\31 0px${hover}`)
  })

  it("tells :focus from :focus-visible and :focus-within", () => {
    expect(rewriteSelector(".a:focus")).toBe(`.a${forcedForm("focus")}`)
    expect(rewriteSelector(".a:focus-within")).toBe(`.a${forcedForm("focus-within")}`)
    expect(rewriteSelector(".a:focus-visible")).toBe(`.a${focusVisible}`)
  })

  it("rewrites group-hover and group-active, where the state is on an ancestor", () => {
    expect(rewriteSelector(".group:hover .group-hover\\:opacity-100")).toBe(`.group${hover} .group-hover\\:opacity-100`)
    expect(rewriteSelector(".group:active .group-active\\:scale-95")).toBe(`.group${active} .group-active\\:scale-95`)
  })

  it("rewrites has-[select:active] (NativeSelect), inside :has()", () => {
    expect(rewriteSelector(".has-\\[select\\:active\\]\\:bg-\\[var\\(--interactive-pressed\\)\\]:has(select:active)")).toBe(
      `.has-\\[select\\:active\\]\\:bg-\\[var\\(--interactive-pressed\\)\\]:has(select${active})`,
    )
  })

  it("rewrites [&:active>span], an arbitrary variant with a child combinator", () => {
    expect(rewriteSelector(".\\[\\&\\:active\\>span\\]\\:opacity-80:active>span")).toBe(
      `.\\[\\&\\:active\\>span\\]\\:opacity-80${active}>span`,
    )
  })

  it("keeps a profile prefix on the root, as the proposal overlays write it", () => {
    expect(rewriteSelector(':root[data-design="operations"] [data-slot="button"]:focus-visible')).toBe(
      `:root[data-design="operations"] [data-slot="button"]${focusVisible}`,
    )
    expect(rewriteSelector('.design-operations [data-slot="button"]:focus-visible')).toBe(
      `.design-operations [data-slot="button"]${focusVisible}`,
    )
  })

  it("rewrites inside :is() and :where(), and leaves :not() alone", () => {
    expect(rewriteSelector(".toggle:is(:hover, :active) span")).toBe(`.toggle:is(${hover}, ${active}) span`)
    expect(rewriteSelector(":where(.a:hover)")).toBe(`:where(.a${hover})`)
    expect(rewriteSelector(".a:not(:hover)")).toBeNull()
    expect(rewriteSelector('.seg button:not([aria-pressed="true"]):hover')).toBe(`.seg button:not([aria-pressed="true"])${hover}`)
    expect(rewriteSelector(".a:not(:focus-visible):hover")).toBe(`.a:not(:focus-visible)${hover}`)
  })

  it("never reads a state inside a string or an attribute selector", () => {
    expect(rewriteSelector('[data-label=":hover"]')).toBeNull()
    expect(rewriteSelector("[data-label=':active'] .a:hover")).toBe(`[data-label=':active'] .a${hover}`)
  })

  it("moves a state after a pseudo-element in front of it, the only place it can be tested", () => {
    expect(rewriteSelector(".slider::-webkit-slider-thumb:hover")).toBe(`.slider${hover}::-webkit-slider-thumb`)
    expect(rewriteSelector(".a:hover::before")).toBe(`.a${hover}::before`)
  })
})

describe("rewriteSelectorList", () => {
  it("splits at top-level commas only", () => {
    expect(splitSelectorList(".a:is(.b, .c), .d[x=\"1,2\"], .e")).toEqual([".a:is(.b, .c)", '.d[x="1,2"]', ".e"])
  })

  it("keeps every original selector and adds the forced form of those with a state", () => {
    expect(rewriteSelectorList(".ud-btn-secondary:hover, .ud-btn-outline:hover, .ud-btn-ghost")).toBe(
      `.ud-btn-secondary:hover, .ud-btn-outline:hover, .ud-btn-ghost, .ud-btn-secondary${hover}, .ud-btn-outline${hover}`,
    )
  })

  it("is idempotent: a rule rewritten once is left alone", () => {
    const once = rewriteSelectorList(".a:hover") as string
    expect(once).toContain(FORCE_ALL_ATTR)
    expect(rewriteSelectorList(once)).toBeNull()
  })
})

describe("rewriteDocument", () => {
  afterEach(() => {
    document.head.innerHTML = ""
  })

  const sheetText = () =>
    Array.from(document.styleSheets)
      .flatMap((sheet) => Array.from(sheet.cssRules))
      .map((rule) => rule.cssText)
      .join("\n")

  it("rewrites style rules in place, @media rules included, and leaves (hover: none) as it is", () => {
    const style = document.createElement("style")
    style.textContent = `
      .ud-btn { color: red; }
      .ud-btn-primary:hover { background: blue; }
      @media (hover: none) { .ud-gallery .swiper-button-next { display: none; } }
      @media (hover: hover) { .toggle:hover { color: green; } }
    `
    document.head.appendChild(style)
    const report = rewriteDocument(document)
    expect(report.rules).toBe(2)
    expect(report.failed).toBe(0)
    const text = sheetText()
    expect(text).toContain(`.ud-btn-primary:hover, .ud-btn-primary${hover}`)
    expect(text).toContain(`.toggle:hover, .toggle${hover}`)
    expect(text).toContain("@media (hover: none)")
    expect(text).toContain(".ud-gallery .swiper-button-next {")
    // A second run finds the same rules and rewrites nothing twice.
    expect(rewriteDocument(document).rules).toBe(2)
    expect(sheetText()).toBe(text)
  })

  it("runs again when a stylesheet is added, as a proposal link or a Vite style tag is", async () => {
    const reports: number[] = []
    const stop = installForcedStates(document, (report) => reports.push(report.rules))
    expect(reports).toEqual([0])
    const style = document.createElement("style")
    style.textContent = ".a:active { color: red; }"
    document.head.appendChild(style)
    await new Promise((resolve) => setTimeout(resolve, 50))
    stop()
    expect(reports.at(-1)).toBe(1)
  })
})
