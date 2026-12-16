# codemod-v5 fixtures

Placeholder code shaped like GlobalVision (`globalvision/`, Next.js, the `@/components/ui` alias, its
own shadcn copies) and Boutique (`boutique/`, plain React). `tests/components/codemod-v5.test.ts`
copies this folder, runs `scripts/codemod-v5.mjs` on the copy and compares it with `../expected/`.
No real client, no real code from either product.

`globalvision/components/nav/phone-nav.tsx` holds a phone nav's links inside a Dialog or Sheet trigger
or close: a `Link`, an `<a href>`, a `NavItem` with `href`, and a `Button` that hands a `Link` on. Each
of those `asChild` stays as it was in `expected/` and is reported, because `render` would give the link
`role="button"` (Δ-239). The `SheetClose` around a plain `Button` is the control and is rewritten. The
`DialogClose` around a `Link` in `globalvision/components/jobs/job-actions.tsx` is left the same way.
