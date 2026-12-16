# codemod-v5 fixtures

Placeholder code shaped like GlobalVision (`globalvision/`, Next.js, the `@/components/ui` alias, its
own shadcn copies) and Boutique (`boutique/`, plain React). `tests/components/codemod-v5.test.ts`
copies this folder, runs `scripts/codemod-v5.mjs` on the copy and compares it with `../expected/`.
No real client, no real code from either product.
