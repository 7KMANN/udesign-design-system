# Research: what makes an operations tool feel fast, responsive and intuitive

Scope: read-only research. I changed no files. I also took a quick look at GlobalVision to see where it stands.

**Where GlobalVision stands today** (`C:/Users/Kaleb/WEBDEV/globalvision/package.json`, `next.config.ts`)
- **Stack:** Next ^16.3.1, React ^19.2.8, Tailwind 4, swr, cmdk, @tanstack/react-table, motion, Radix dialog.
- **Already in place:** 36 `loading.tsx` files and a `perf/` test harness.
- **Optimistic updates:** `useOptimistic` appears only in 3 ECHELON files (`components/echelon/item-header.tsx`, `item-view.tsx`, `review-stepper.tsx`). No SWR call uses `optimisticData` or `rollbackOnError`.
- **Not in use:** `useLinkStatus`, `useVirtualizer`, and `cacheComponents` or `partialPrefetching` in `next.config.ts`.

## 1. Hard budgets

| Budget | Value | Source |
|---|---|---|
| Visible reaction to input | 100 ms or less (the user feels they caused it) | [NN/g 3 limits](https://www.nngroup.com/articles/response-times-3-important-limits/), [web.dev RAIL](https://web.dev/articles/rail) |
| Work in an input handler / any main-thread task | 50 ms or less (a task over 50 ms counts as "long") | [web.dev RAIL](https://web.dev/articles/rail) |
| INP (tap, click or key to next paint) | 200 ms or less at the 75th percentile; over 500 ms is poor | [web.dev INP](https://web.dev/articles/inp), [thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds) |
| LCP / CLS | LCP 2.5 s or less; CLS 0.1 or less (75th percentile) | [web.dev vitals](https://web.dev/articles/vitals) |
| Flow limit | 1 s keeps the train of thought; at 10 s attention is lost | [NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/) |
| Loading indicators | under 1 s: none; up to 10 s: skeleton (full-page) or spinner (single module); over 10 s: progress bar with an estimate | [NN/g skeletons](https://www.nngroup.com/articles/skeleton-screens/) |
| Animation | animate only `transform`/`opacity`. Web.dev's top/left example drops about 50% of frames, the transform version about 1% | [web.dev animations](https://web.dev/articles/animations-guide) |
| Touch targets | 24 px (WCAG AA 2.5.8); 44 px (AAA 2.5.5). The design system already uses 44 | [W3C 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) |

**Beyond the current design-system rules:**
- The 50 ms handler budget.
- INP of 200 ms or less at p75, measured in the field, not just "a visible change".
- The under-1-second "show nothing" rule, which `--motion-delay-indicator` implements.
- The over-10-second progress-bar rule.

## 2. Practices ranked by impact for an operations tool

1. **Optimistic writes by default.** Apply the change locally first, sync in the background, and roll back with an error if the server refuses.
   - Figma: changes are "always applied immediately instead of waiting for acknowledgement from the server", and the server stays the authority ([Figma](https://www.figma.com/blog/how-figmas-multiplayer-technology-works/)). Linear: each client keeps a local database, so actions like changing an issue's status don't wait on a network round trip ([Linear](https://linear.app/now/rebuilding-delta-sync-read-path)).
   - Next/React: `useOptimistic` plus `startTransition(async () => { setOptimistic(x); await serverFn() })`, then `updateTag`/`refresh()` ([Next interactive-apps guide](https://unpkg.com/next@16.4.0/dist/docs/01-app/02-guides/interactive-apps.md), [React](https://react.dev/reference/react/useOptimistic)).
   - SWR: `mutate(key, fn, { optimisticData, rollbackOnError: true })` ([SWR](https://swr.vercel.app/docs/mutation)).
   - Static HTML: update the DOM first, `fetch` after, revert on failure.
   - Exceptions: irreversible, financial or outbound actions (sending an invoice, NocoDB deletes) stay confirm-then-pending.

2. **Instant navigation: persistent shell, prefetch, Suspense pushed down.**
   - The sidebar and toolbar never unmount; only the pane re-renders.
   - Next 16: `cacheComponents: true` + `partialPrefetching: true`, `'use cache'` on stable reads, `<Suspense>` placed as close to the data as possible, `prefetch` on high-traffic links, and `useLinkStatus` for a pending link.
   - The guide's point: "A product page that keeps the header, image, and description visible ... feels faster than a full-page skeleton" ([Next instant navigation](https://nextjs.org/docs/app/guides/instant-navigation), [useLinkStatus](https://nextjs.org/docs/app/api-reference/functions/use-link-status)).
   - Static tools:
     - `<script type="speculationrules">` with `moderate` prerender, which fires on about 200 ms hover or on pointerdown ([Chrome](https://developer.chrome.com/docs/web-platform/prerender-pages)).
     - `@view-transition { navigation: auto }` ([Chrome](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document)).
     - Keep the back/forward cache working: no `unload` listeners (use `pagehide`), and avoid `Cache-Control: no-store` ([bfcache](https://web.dev/articles/bfcache)).

3. **Show cached data instantly, revalidate behind it.** SWR already does this in memory. Persisting the SWR cache to localStorage or IndexedDB makes even a cold open instant. A full Linear-style sync engine (local database plus a replayed change log, [Linear](https://linear.app/now/rebuilding-delta-sync-read-path)) is the ceiling; a persisted stale-while-revalidate cache gets most of the feel at a fraction of the cost.

4. **Keep the main thread free (INP).**
   - The handler does only the next-frame update and defers the rest ([optimize INP](https://web.dev/articles/optimize-inp)).
   - Use `await scheduler.yield()` with a `setTimeout` fallback, since Safari lacks it ([Chrome](https://developer.chrome.com/blog/use-scheduler-yield)).
   - `useTransition` for heavy state changes; `useDeferredValue` plus a memoized list for filter-as-you-type ([React](https://react.dev/reference/react/useDeferredValue)).
   - React Compiler 1.0 (stable) to cut re-renders ([React](https://react.dev/learn/react-compiler/introduction)).
   - Never write styles and then read layout in the same task.

5. **Command palette plus keyboard model** (see section 4). This is the main "intuitive" lever in Linear and GitHub.

6. **Loading-state discipline.** No indicator under 1 s. A skeleton shaped like the content for pane loads, a spinner for a single card, a progress bar over 10 s. NN/g rejects "frame-only" skeletons (chrome with an empty body) ([NN/g](https://www.nngroup.com/articles/skeleton-screens/)). The design system already covers part of this (D-58 skeleton sizing, the delay token).

7. **Long lists.**
   - Virtualize long lists with TanStack Virtual (`useVirtualizer`, `estimateSize`, `overscan` 3 to 5). It pairs directly with the installed @tanstack/react-table ([docs](https://tanstack.com/virtual/latest/docs/api/virtualizer)).
   - For medium lists, static HTML and off-screen panels: `content-visibility: auto` with `contain-intrinsic-size`. Web.dev measured rendering going from 232 ms to 30 ms. Never apply it above the fold ([web.dev](https://web.dev/articles/content-visibility)).

8. **Responsive list-detail.**
   - Two panes at wide widths, one pane below. Android's canonical layout puts the breakpoints at 600 and 840 ([Android](https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts)).
   - Make the detail its own URL, so the phone back button and Esc return to the list with its scroll position and selection kept.
   - Use container queries (`container-type: inline-size`) so a pane adapts to its own width rather than the viewport's ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries)).

9. **Undo instead of confirm** for reversible actions: apply the action, then show a toast with Undo (and Ctrl+Z). Keep confirmation for irreversible actions only. NN/g: don't confirm routine actions, and undo is the better design ([NN/g](https://www.nngroup.com/articles/confirmation-dialog/)).

10. **Tables on phones.** Use cards only when people work record by record. For comparison, keep the table with priority columns, a sticky header and first column, and horizontal scroll ([NN/g mobile tables](https://www.nngroup.com/articles/mobile-tables/)).

11. **Phone surfaces: bottom sheets and sticky action bars.**
    - Sheets for filters and quick edits.
    - A sticky bar with `padding-bottom: env(safe-area-inset-bottom)` and `viewport-fit=cover`; size layouts with `dvh`, not `vh`.
    - Test on a real iOS device: there are WebKit bugs in standalone mode and with the keyboard open ([Chrome edge-to-edge](https://developer.chrome.com/docs/css-ui/edge-to-edge), [MDN env()](https://developer.mozilla.org/en-US/docs/Web/CSS/env)).
    - Vaul is now marked unmaintained ([repo](https://github.com/emilkowalski/vaul)). Build on the existing Radix-based Sheet with `side="bottom"` instead.

12. **Pointer-adaptive density.** Compact on a fine pointer, 44 px on `any-pointer: coarse`. The design system already does this (D-33). Smashing warns not to use pointer queries as a way around WCAG ([Smashing](https://smashingmagazine.com/2024/07/getting-bottom-minimum-wcag-conformant-interactive-element-size/)).

13. **Measure it as a gate.**
    - `web-vitals/attribution` `onINP`, or Next `useReportWebVitals`, for field data.
    - `@next/playwright` `instant()` tests that lock in what shows on navigation ([Next](https://nextjs.org/docs/app/guides/instant-navigation)).
    - Plug both into GlobalVision's `perf/` harness.

**Design note for the reskin, which points the same way as your instinct:**
- Linear's 2026 refresh:
  - made the sidebar "a few notches dimmer";
  - cut and softened its dividers ("rounding out their edges and softening the contrast");
  - shrank icons;
  - moved to a "warmer gray", while "preserving that rich density of information" ([Linear](https://linear.app/now/behind-the-latest-design-refresh)).
- Its 2024 redesign generates each theme from 3 variables (base, accent, contrast) in LCH ([Linear](https://linear.app/now/how-we-redesigned-the-linear-ui)).
- Today's operations profile defaults to the strong border. That is the opposite of where Linear went.

## 3. Design system or each app

**Design system** (tokens, components, rules, plus the static `css/components.css` twin):
- **Rules:** the budgets in section 1; optimistic by default with a list of exceptions; undo over confirm; animate only `transform`/`opacity`; `content-visibility` for long static lists; no `unload` handlers in static tools; a reserved keyboard map; single-key shortcuts can be turned off.
- **Tokens:** list-detail breakpoints and pane widths; row heights per density; safe-area padding for sticky bars; key-hint (Kbd) styling.
- **Components:**
  - AppShell with a persistent shell and a list-detail pane that collapses through a container query.
  - CommandPalette (on cmdk), Kbd and shortcut hints inside Tooltip and menu items, a `?` ShortcutsHelp dialog.
  - Toast with an Undo action.
  - DataTable with optional virtualization, sticky header, priority columns and a card fallback.
  - Bottom Sheet and StickyActionBar.
  - A pending indicator for links.
- **Static snippets:** speculation rules, `@view-transition`, and the safe-area bar.
- **Possible checker bans:** `window.confirm` for reversible actions; a spinner without the delay token; animating layout properties.

**Each app:**
- Data layer: optimistic mutations, rollback messages, `updateTag` invalidation, SWR cache persistence.
- Where Suspense boundaries go and which links prefetch.
- Adopting `cacheComponents`.
- Virtualization thresholds per list.
- The palette's content: its commands and records.
- Mapping the reserved keys to the app's own actions.
- Performance budgets in CI.

## 4. Keyboard and command-palette conventions

**Global keys**
- **Ctrl+K / Cmd+K:** opens and closes the palette (Linear, GitHub).
- **`/` or `S`:** focus search (GitHub).
- **`?`:** shortcuts help for the current page (GitHub, Linear).
- **Chords:** `G` then a letter navigates. Linear uses `G I` (inbox) and `G M` (my issues); GitHub uses `G N` (notifications) ([Linear](https://linear.app/enablement/guide/navigating-linear), [GitHub](https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts)).

**List and table keys (GitHub's verified set)**
- Arrow keys move focus; `O` or `Enter` opens; `Esc` cancels or goes back.
- `Shift+Space` selects; `Shift+Up/Down` extends the selection; `Space` opens the selected item.
- `Enter` edits the focused cell; `e` archives.
- `C` creates; `A` assignee; `L` labels; `M` milestone.
- `Ctrl+Shift+\` opens the row actions menu.

`j`/`k` were not confirmed in GitHub's docs, so I'd treat them as optional aliases.

**Palette structure**
- **One surface:** a single palette with sections (Top result, Recent, Navigate, Actions on the current selection, Create, Records). Retool tried separate modes and dropped them as mental overhead ([Retool](https://retool.com/blog/designing-the-command-palette)).
- **Context-scoped:** it opens scoped to the current page or record. Commands act on that record, and Backspace removes the scope.
- **Prefixes (GitHub):** `>` commands, `#` records, `@` people, `/` files ([GitHub palette](https://docs.github.com/en/get-started/accessibility/github-command-palette)).
- **Keys inside the palette:** Enter runs; Ctrl+Enter opens in a new tab.
- **Nested pages** (cmdk) for steps like "Change status > ...".
- **Teaches shortcuts:** every row shows its shortcut, so the palette teaches the keys ([Superhuman](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/)).
- **Speed:** navigation and commands filter locally with no network; record search is a debounced async section.

**Accessibility and polish**
- WCAG 2.1.4: global single-key shortcuts need an off switch or a remap; focus-scoped ones are fine. GitHub has a setting to disable character-key shortcuts ([W3C](https://www.w3.org/WAI/WCAG21/Understanding/character-key-shortcuts)).
- Never fire shortcuts while focus is in an input, textarea or contenteditable.
- Expose shortcuts with `aria-keyshortcuts`.
- Show "Ctrl" on Windows, not the Mac symbol.
- Linear's tooltips highlight the modifier keys already pressed ([note](https://unsung.aresluna.org/linears-visual-key-feedback)). Worth copying, including in the palette and help, where Linear leaves it out.

**Caveat:** the claim that Linear's speed comes from a client-side store (IndexedDB plus an in-memory object graph) rests on third-party reverse-engineering. Linear's own posts confirm only "a local database" and the replayed change log.