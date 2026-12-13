# GlobalVision to udesign-design-system v4: migration plan (ECH-527)

Plan only. Written 2026-12-12 by `globalvision-plan`, read only: nothing in GlobalVision was edited,
installed, served or committed. The one thing run against GlobalVision was the v4 checker, read only
(`node <ds-v4.0>/bin/udesign-check.mjs app components lib hooks` from the GlobalVision root:
`0 finding(s) in 908 file(s)`).

- GlobalVision: `C:/Users/Kaleb/WEBDEV/globalvision`, branch `main` at `80571863` (release 4.7.0),
  pinned to `udesign-design-system#v3.8.0` (`package.json`, `components.json`).
- Design system: `feat/v4-waves` at `9989495`, read from the snapshot
  `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/migrate-1/ds-v4.0`. v4.0.0 (wave 1,
  "the look") is built and **not released; the tag `v4.0.0` does not exist yet**. v4.1.0 (overlays) is
  being built and is not in the snapshot. v4.2.0, v4.3.0 and v5.0.0 come later.
- Sources read: the snapshot's `DESIGN.md`, `CHANGELOG.md` ("Unreleased: v4.0.0" and "Unreleased:
  v3.10.0", both "For GlobalVision" notes), `README.md`, `docs/research/2026-12-components/consumers-globalvision.md`
  (the audit, cited below as [gv]), `roadmap.md`, `wave-1-plan.md` sections 3 and 7,
  `wave-1-approval.md` open issues, `docs/research/2026-12-ops-reskin/consumers.md`; GlobalVision's
  `AGENTS.md`, `app/[lang]/layout.tsx`, `app/globals.css`, `components/ui/*`, `components/settings-dialog.tsx`,
  `playwright.config.ts`, `vitest.config.ts`, `e2e/helpers.ts`, `e2e/authed/*`, `docs/platform/design.md`;
  `_coord/README.md`, `_coord/main-account.md`, `_coord/design-system.md`; the `shop-os-wave-4` branch
  (read with `git --no-optional-locks`, nothing switched or written).
- Every owner answer below is Kaleb's, **proposed**: built in the design system but not yet approved in
  a browser, so it can still change.

### Review, 2026-12-12 (`globalvision-plan-review`, read only)

Checked against the GlobalVision main checkout (`80571863`), the `shop-os-wave-4` and
`shop-os-wave-4-screens` branches (read with `git --no-optional-locks`), the snapshot and its pack.
Changed in this file:

1. **Wave 4 moved on** (section 1): its merge of `main` is committed (`a75058cf`); a second worktree
   `.worktrees/sow4-screens` (branch `shop-os-wave-4-screens`) builds the screens and has committed
   `PLAYWRIGHT_PORT` (`d3e61b8f`) and a leads fix. The wrapper config this plan cited
   (`.superpowers/sdd/wave-4-b26/playwright.config.ts`, port 3107) does not exist; `B-26` is an older
   notes brief. Playwright now runs through `PLAYWRIGHT_PORT` once wave 4 merges (section 2).
2. **Servers:** one `next dev` per worktree at a time (Next's `.next/dev/lock`), the whole process tree
   stopped, the build after the browser suite (section 2).
3. **Tests the plan missed** (section 4, 7.2): 15 specs call `setTheme` (not 14); 5 more write
   `localStorage["theme"]` directly and `shop-sign-in.spec.ts:300-322` drives the old theme menu;
   `tests/design-system-alerts.test.ts:16` passes `size: 'sm'`.
4. **`components/ui` mapping** (section 5): `button` and `card` are merges, not pulls (v4's Button has
   no icon sizing; GlobalVision's `card.tsx:52-53` already records block children in
   `CardDescription`); v4's `buttonVariants` holds colours only, so `alert-dialog` and `calendar` need
   more than the plan's one-line fix; a fifth `StatusBadge icon` site
   (`ss-activewear/stock-status-badge.tsx:20-22`); `showCloseButton` has 2 callers; the keeps
   `suggest-combobox` and `time-picker` hold old sizes the S3 codemod skipped.
5. **Waves** (sections 5 and 9): TanStack Table 9 comes with DataTable in v4.2 and react-day-picker 10
   with DatePicker in v4.3, not v5.0; the roadmap names no TimePicker.
6. **Slices split** (section 7): S0, S1, S2, S4, S7 and S8 were each more than one agent can do in
   90 minutes; each is now two (`a` then `b`, same ports).
7. **Counts fixed:** `figure` 262 lines in 73 files; leads literal sizes 139 (69 of them text);
   `CardDescription` importers 40. **Verified:** all 226 lucide icons GlobalVision imports exist in
   lucide-react 1.91.0; the v4 checker still gives `0 finding(s) in 908 file(s)`.
8. **Three conflicts named** (section 2): `_coord/README.md` rule 2 and DESIGN.md "Changing the system"
   both forbid adopting the unreleased, unapproved v4 in a product (the branch may, `main` may not);
   GlobalVision design iron rule 2 bans the native select that D-43 allows.
9. **Questions 7 to 9 added** (section 11): the time picker, the Button and Card fixes upstream,
   `NativeSelect`.

---

## 0. The plan on one screen

1. **Wait for `shop-os-wave-4` to merge into `main`** (Kaleb's word), then cut `feat/ds-v4-reskin` from
   `main` in its own worktree `C:/Users/Kaleb/WEBDEV/globalvision/.worktrees/ds-v4` (section 3).
2. **S0, ground**: tooling only, no visible change. S0a: the screenshot spec and the "before" set of
   every route. S0b: a registry pull script, the codemod, a ratchet in `lint:design`.
3. **S1, the tag bump, the shell and the Appearance setting**: S1a moves the pin to the future tag
   `#v4.0.0` (installed locally from the pack), re-pulls the 10 unchanged registry files and fixes the
   tests that measured the old look; S1b swaps `next-themes` for `use-appearance` (section 4).
4. **S2, the hybrids in `components/ui`**: S2a Button, IconButton, Badge, StatusBadge, Card,
   MetricCard, Table (with `alert-dialog` and `calendar`, which import `buttonVariants`); S2b the fields,
   Select, NativeSelect, Checkbox, Switch, Dialog, Sheet, Tabs, Tooltip, Field. Two temporary aliases
   so no feature file changes yet.
5. **S3, the call-site codemod**: Button sizes, Badge `outline`, StatusBadge `icon`, control-height
   pairs, across about 140 feature files and the `components/ui` keeps, then the aliases go.
6. **S4 to S8, the areas in the roadmap's order**: SHOP OS (two slices), then finance (accounting, then
   the calculator), then leads, SMS, relation with XKEYSCORE and S&S, parcels and tools, then
   maintenance, then home and the rest. Each applies the card, list and size rules by hand where the
   codemod only flagged, and drives its folders to zero in the ratchet.
7. **ECHELON at the end** (Kaleb): in this pass it only takes the tokens and the codemod's API edits.
   Its rebuild on the new operations profile runs after v4.3.0, when menus, toasts, list rows, the
   peek and the rail exist (section 8). Its task scenario stays, thinner (Question 3).
8. **Later passes** adopt v4.1 to v5.0 area by area, guided by the `DS-GAP` marks (section 9).

Numbers that size it (single-line ripgrep over `app/` and `components/`, `.tsx`, today; multi-line
JSX is missed, so read each as "at least"):

| Thing | Count |
|---|---|
| Files in `components/ui` | 56: 11 registry as shipped, 4 registry lightly changed, 12 hand-merged hybrids, 20 stock shadcn, 9 local [gv] |
| Files importing `components/ui` | 296 [gv] |
| Routes (`page.tsx` under `app/[lang]`) | 56 |
| `size="sm"` | 327 lines in 138 files; 172 are single-line `<Button size="sm">` |
| `size="icon-sm"` / `"lg"` / `"icon-lg"` | 34 lines in 19 files / 3 / 0 |
| `variant="outline"` | 288 lines in 124 files (Button and Badge); `<Badge ... variant="outline">` on one line: 71 in 46 files |
| `<StatusBadge ... icon=` | 4 lines in 2 files on one line, plus 1 multi-line (`ss-activewear/stock-status-badge.tsx:20-22`): 5 sites in 3 files |
| Sub-12px text (`text-[9px]` to `text-[11px]`) | 210 lines in 56 files |
| `text-[0.8125rem]` (13px) | 38 lines in 19 files, all ECHELON |
| Other literal sizes (`h-[30px]`, `max-w-[62ch]`, ...) | 231 lines in 99 files (non-text); [gv] counts 560 with text included |
| `text-xs` / `text-sm` | 990 lines in 193 files / 941 lines in 239 files |
| `<Card>` | 149 in 66 files, 71 with a className override; about 103 hand-built bordered boxes in about 60 files [gv] |
| `divide-y` | 29 lines in 23 files |
| `var(--touch-target-min)` / `var(--control-height-compact)` | 193 lines in 96 files / 33 lines in 17 files |
| `figure` (the numeric pair, whole word) / `font-mono` | 262 lines in 73 files / 57 lines in 23 files |
| Literal radii `rounded-[2px..4px]` / `rounded-none` | 7 in 5 files (all ECHELON) / 16 in 12 files |
| v4 checker findings today | 0 in 908 files |

"About 1,900 sizes" (`consumers.md`) counted token values such as `h-[var(--control-height)]` too. The
sizes a token change will **not** reach are the literal ones: about 560 with text, 231 without [gv,
section 4]. The small-text column (about 1,060) holds, but most of it is `text-xs` and `text-sm`, which
now read design system tokens (section 6.2), so only the 210 sub-12px spots and the 38 13px spots need
an edit.

---

## 1. Where GlobalVision stands

- Next 16.3, React 19.2, Tailwind 4, shadcn new-york, `components.json` `@udesign` at the v3.8.0 raw
  `public/r/{name}.json`. React 19 and Tailwind 4 are what v4.0.0 requires: no toolchain move.
- `data-design="operations"` and `data-game="on"` pinned on `<html>` (`app/[lang]/layout.tsx:81-87`).
  Geist and JetBrains Mono through `next/font`; `--font-display` is Geist, so there is no Montserrat to
  remove ("No Montserrat titles in tools" already holds).
- `app/globals.css` maps every `rounded-*` to the design system's radius roles and every colour to a
  role (`@theme inline`, `--color-*: initial`). Corners and colours follow the tokens on the bump.
- Theme: `next-themes` (`components/theme-provider.tsx`, `attribute="data-theme"`, `defaultTheme="system"`,
  `disableTransitionOnChange`), switched by `components/mode-toggle.tsx` (a DropdownMenu) inside the
  settings dialog's "Appearance" tab (`components/settings-dialog.tsx:431-437`), read by
  `components/ui/sonner.tsx`. Stored under `localStorage["theme"]`. No density setting.
- ECHELON: `data-scenario="task"` on `app/[lang]/echelon/layout.tsx`, re-declared on 7 portalled roots;
  92 files, about 7,800 lines [gv section 3].
- Tests: `npm run test:unit` (vitest, project "unit", `maxWorkers: 4`); `npm run test:browser`
  (Playwright, `e2e/`, projects `mobile-375` (Pixel 5, touch) and `desktop-chrome`, `workers: 1`,
  web server `npm run dev` on **port 3000, hard-coded** in `playwright.config.ts:175,191`). 44 authed
  specs plus `smoke.spec.ts`. Screenshots exist only as `echelon-shots.spec.ts` (gated by
  `ECHELON_SHOTS=1`, never a gate). Gates (AGENTS.md iron rule 5): `npm run check:udesign`,
  `npm run lint:design <paths>`, `npm run build`.
- Other branches (re-read 2026-12-12 at review): `shop-os-wave-4` (main account, worktree
  `.worktrees/shop-os-wave-4`, 21 commits ahead of `main`, its merge of `main` committed as
  `a75058cf`) and `shop-os-wave-4-screens` (worktree `.worktrees/sow4-screens`, 23 ahead: wave 4 plus `d3e61b8f`, which adds `PLAYWRIGHT_PORT` to
  `playwright.config.ts` and declares it in `docs/testing.md`, and `f552a291`, which edits
  `components/leads/pipeline-help.tsx` and `public/guide-pipeline-leads.html`; its worktree also has
  uncommitted edits to those two files). Their diff against `main` touches no file in `components/ui`,
  `app/globals.css`, `app/[lang]/layout.tsx`, the sidebar, the toolbar, the settings dialog,
  `e2e/helpers.ts`, `package.json` or `components.json`. It does touch `components/shop` (5 files),
  `app/[lang]/shop/merges/page.tsx`, `lib/shop/types.ts`, `dictionaries/*.json`,
  `e2e/authed/shop-clients.spec.ts`, `e2e/authed/shop-projects.spec.ts`, `e2e/fixtures/shop`,
  `docs/testing.md`, `docs/tools/index.md`, `docs/recon/MAP.md`, `playwright.config.ts` and one leads
  file; its screens still to come (slices 10 to 14) land in `app/[lang]/shop` and `components/shop`
  (`_coord/main-account.md`; "the calculator's lock state" may reach the calculator).
  `feat/interco-backfill` (8 commits ahead) touches only `maven-api` and `docs`. The other worktrees'
  branches are not ahead of `main`.

---

## 2. Rules every slice follows

- **Where:** the worktree `C:/Users/Kaleb/WEBDEV/globalvision/.worktrees/ds-v4`, branch
  `feat/ds-v4-reskin`, slices one after another on that one branch (one branch per account,
  `_coord/README.md` rule 6). Never the main checkout, never `shop-os-wave-4`'s worktree. No commit,
  push, merge, tag, release or deploy: the lead reviews and commits each slice. Commits the lead makes
  are Conventional Commits (`feat(design): ...`); hooks are never skipped.
- **Install before the release:**
  1. `npm ci` in the new worktree while `package.json` still pins `#v3.8.0` (the tag exists).
  2. In S1a only, the npm dependency change happens next, still on the v3.8.0 pin:
     `npm install lucide-react@~1.91.0` (the registry pins it, Δ-84; all 226 icons GlobalVision imports
     exist in 1.91.0, checked at review). `next-themes` stays installed until S1b swaps it out, or the
     build breaks between the two slices: S1b moves the pin back to `#v3.8.0` for one command,
     runs `npm uninstall next-themes`, reinstalls the pack (step 4) and moves the pin forward again.
  3. Then edit the pin by hand to `"udesign-design-system": "github:7KMANN/udesign-design-system#v4.0.0"`
     and `components.json` `@udesign` to `.../v4.0.0/public/r/{name}.json`, without running an install.
     **The tag does not exist yet**: say so in the slice notes.
  4. `npm install --no-save C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/migrate-1/udesign-design-system-3.9.0.tgz`
     (the pack of `9989495`; its `package.json` still says 3.9.0, its `dist/` is v4.0.0). It brings
     `dist/tokens.css` and the v4 `udesign-check`. Never commit a `file:` path or a lockfile entry that
     points at the pack. If npm tries to resolve the missing tag in this step, keep the pin at
     `#v3.8.0` locally and make the pin edit the last change before handover.
  5. Later slices add no npm dependency (none is needed for v4.0.0). Any `npm install` without
     `--no-save <tgz>` fails while the tag is missing.
  6. Release day: `npm install` refreshes `package-lock.json` to the real tag (until then the lock's
     `udesign-design-system` entry stays on v3.8.0 and `npm ci` refuses the branch), then the slice
     tests run once more.
  7. The worktree keeps its own `node_modules`. Never a junction to the main checkout's (the
     `docs/testing.md` shortcut): the `--no-save <tgz>` install would write into the main checkout.
- **Registry files, without the network:** `scripts/ds-v4/pull-registry.mjs <item...>` (written in S0b)
  reads `node_modules/udesign-design-system/public/r/<item>.json` (the pack installed in step 4 carries
  `public/r` and `examples/appearance-settings.tsx` from the same commit `9989495`; the scratchpad
  snapshot can be wiped by a reboot, so it is only the `--from <dir>` fallback) and writes each
  `files[].content` to its `files[].target` (`components/ui/<name>.tsx`). The JSON already imports
  `@/components/ui/...` and `@/lib/utils`, GlobalVision's aliases, so no rewrite is needed. It writes
  only the items named: an item's `registryDependencies` (`@udesign/button`, `@udesign/badge`,
  `@udesign/card`, `@udesign/spinner`, `@udesign/counter`) are printed, never written, so `icon-button`
  or `table` cannot overwrite the merged `button.tsx` behind a slice's back. `--to <dir>` writes into a
  scratch folder for the merges. This is the audit's own method (`git show v3.8.0:public/r/...`).
  Release day: run the script against the released tag's `public/r` and `git diff --exit-code` the
  pulled files. Never `npx shadcn add ... --overwrite` in the worktree: it also writes each item's
  `registryDependencies` and would overwrite the merged `button.tsx` and `card.tsx`. (`shadcn add`
  against the namespace cannot work before the release anyway: the URL points at the missing tag.)
- **Ports** (outside 3000, 3190 to 3240, 3250 to 3280 (the design system's other migration agents),
  3300 to 3310 (the main account), 4210 to 4240 and 4250 to 4270). Each slice has a dev port and an
  e2e port, run in the background, stopped by PID. They must be listed under **Holding** in
  `_coord/design-system.md` by the design system session before first use (this agent cannot write
  there).

  | Slice | Dev | E2E | | Slice | Dev | E2E |
  |---|---:|---:|---|---|---:|---:|
  | S0a, S0b ground | 3320 | 3321 | | S5b calculator | 3332 | 3333 |
  | S1a, S1b bump, shell, Appearance | 3322 | 3323 | | S6a leads | 3334 | 3335 |
  | S2a, S2b `components/ui` | 3324 | 3325 | | S6b SMS | 3336 | 3337 |
  | S3 codemod | 3326 | 3327 | | S7a, S7b relation; parcels and tools | 3338 | 3339 |
  | S4a, S4b SHOP OS | 3328 | 3329 | | S8a, S8b maintenance; home and rest | 3340 | 3341 |
  | S5a accounting | 3330 | 3331 | | E1 to E4 ECHELON (later) | 3342, 3344, 3346, 3348 | +1 each |

  The `a` and `b` halves run one after the other and share their pair.
- **One Next server per worktree at a time.** `next dev` refuses a second instance on the same build
  folder (`.next/dev/lock`, recorded in `playwright.config.ts`'s header and in `docs/testing.md`: "two
  runs at once need two ports and two checkouts"). So a slice never has its dev port and its e2e port
  up together: stop the dev server before a Playwright run. Run `npm run test:unit`, then Playwright,
  then `npm run build`, one after another (`docs/testing.md`: generated validator files must not change
  during `tsc`). Stop a server by its whole process tree (`taskkill /T /F /PID <pid>`): killing the
  Playwright CLI on Windows leaves `next dev` running as an orphan that holds the port
  (`docs/testing.md`, "The trap linking them").
- **Playwright on a slice port:** wave 4 adds `PLAYWRIGHT_PORT` to the root `playwright.config.ts`
  (commit `d3e61b8f` on `shop-os-wave-4-screens`, declared in `docs/testing.md`). Once it is on `main`,
  every slice runs `PLAYWRIGHT_PORT=<e2e port> npm run test:browser -- --workers=2 <specs>`, a declared
  command, and nothing edits the root config. Only if wave 4 has not merged (Question 4 (b)): an
  untracked wrapper `.superpowers/ds-v4/playwright.config.ts` that imports the root config and
  overrides `use.baseURL`, `webServer.command` (`npm run dev -- --port <e2e port>`) and
  `webServer.url`, keeping `NO_LIVE_CONTACT_ENV`; `.superpowers/` is not ignored by Git, so delete it
  before handover or list it as untracked. (The plan earlier cited a wave 4 wrapper at
  `.superpowers/sdd/wave-4-b26/playwright.config.ts` on port 3107: no such file exists.)
- **Screenshots:** `e2e/authed/ds-v4-shots.spec.ts` (written in S0a, modelled on `echelon-shots.spec.ts`,
  gated by `DS_V4_SHOTS=1`, never a gate). Env: `DS_V4_SHOTS_PATHS` (comma list, no leading slash:
  Git Bash rewrites a value that starts with `/`), `DS_V4_SHOTS_DIR` (absolute), optional
  `DS_V4_SHOTS_LANGS` (default `en`), `DS_V4_SHOTS_STEPS` (open a dialog, choose compact). It logs in
  with `loginAs`, sets the shop and ECHELON fixture cookies, sets 1280x800 on `desktop-chrome` and
  375x812 on `mobile-375`, and shoots light and dark by `emulateMedia({ colorScheme })` with the theme
  left on "system", which works the same before (`next-themes`) and after (`use-appearance`).
  Output: `C:/Users/Kaleb/WEBDEV/_review/ech527/globalvision/<slice>/{before,after}/<route>-<theme>-<width>.png`.
  The suite runs with every backend neutralized, so routes without fixtures render their empty or
  fail-closed state; where a spec already mocks a route (`page.route`), the shots spec reuses that
  mock, and a screen shot empty is listed as such in the notes.
- **Tests every slice runs:** `npm run test:unit`; the slice's Playwright specs on both projects
  through `PLAYWRIGHT_PORT` with `--workers=2`; `npm run check:udesign`; `npm run lint:design <owned paths>`;
  `npm run check:i18n` when a dictionary changes; `npm run check:docs-refs` and
  `npm run check:instructions` when `AGENTS.md` or a document moves (GlobalVision AGENTS.md
  "Documentation maintenance"); `npm run build`. The numbers go in the slice notes.
- **GlobalVision's own rules for every slice** (its `AGENTS.md`): run only commands declared in
  `docs/testing.md`, so S0a declares the shots run and S0b the codemod test there; load the
  `interface-responsiveness` skill before changing any interactive element; after an interactive change
  (the Appearance section, a merged control) click it in a browser and say so (iron rule 5).
- **Two conflicts, named** (root `CLAUDE.md`: stop and name it):
  - `_coord/README.md` rule 2 says nobody bumps GlobalVision's pin to an unreleased version; this task
    sets `#v4.0.0` on the branch. Reading: the rule protects `main` and running installs, so the future
    pin lives only on the unmerged `feat/ds-v4-reskin`, and the branch merges after the release
    (Question 5 (a)). The design system session confirms this reading in `_coord/design-system.md`
    before S1a.
  - DESIGN.md "Changing the system": until a change is `APPROVED`, "a product must not adopt it", and
    D-69 to D-74 are `PROPOSED`. Same resolution: the branch is prepared, never merged, before Kaleb
    approves and releases v4.0.0.
  - GlobalVision `AGENTS.md` design iron rule 2 says "No native selects" (browser-drawn controls);
    the design system's `NativeSelect` is a dressed platform `<select>` that D-43 (`APPROVED`) allows
    because it lives in `components/ui`, and this plan adds it in S2b. S2b installs it, but no screen
    uses it until Kaleb answers Question 9; if he says yes, S2b also rewords rule 2 to allow the shared
    `NativeSelect` for the D-43 cases only.
- **DS-GAP marks:** one per local implementation, not one per import:
  `// DS-GAP: v4.1 Menu` in `.ts`, `{/* DS-GAP: v4.1 Menu */}` in JSX. A `components/ui` file that a
  later wave replaces carries one mark in its header; a feature file carries one only where it
  hand-built the part itself (the 9 Popover plus Command comboboxes, ECHELON's undo toast, page-built
  menus). `rg "DS-GAP: v4\.1"` lists the next pass's work.
- **Behaviour stays the same in this pass:** no information leaves a row, no confirm dialog goes, no
  toast changes, no new control appears except the Appearance section's density choice. The owner
  answers that change behaviour (show less, apply now with an 8 s Annuler, phone pagination) wait for
  the parts that carry them (sections 7.10 and 9).
- **Notes per slice:** `C:/Users/Kaleb/WEBDEV/_review/ech527/globalvision/<slice>/NOTES.md`: what moved,
  files, DS-GAPs added, test commands and numbers, screenshot paths, questions.

---

## 3. Branch order and the merge with `shop-os-wave-4`

**Order:**

1. `shop-os-wave-4` finishes tonight's merge of `main`, its slices 10 to 14 and its wave gate, and
   merges into `main` on Kaleb's word. Nothing of the v4 migration exists before then, which matches
   `_coord/design-system.md`: "I write no code there until your SHOP OS wave 4 is done; then we agree
   the order here."
2. The design system session announces this plan under **Releases** or **Log** in
   `_coord/design-system.md` and lists the ports above under **Holding**.
3. `feat/ds-v4-reskin` is cut from the new `main`. S0a to S8b run on it, one after another, the lead
   committing each.
4. The branch merges into `main` once, after S8b, on Kaleb's word, ideally after v4.0.0 is released so
   the lockfile can be refreshed first (Question 5).
5. The ECHELON rebuild (E1 to E4) and the v4.1 to v5.0 passes are later branches, each cut from `main`.

**Why this order avoids conflicts:** S0 to S2 mostly touch files wave 4 never touches
(`components/ui`, `app/globals.css`, the root layout, the theme files, the settings dialog, `e2e/helpers.ts`,
`scripts/`, `package.json`'s pin). Four exceptions: S0a and S0b declare their commands in
`docs/testing.md`, S1a/S1b fix `e2e/authed/shop-clients.spec.ts` (it writes `localStorage["theme"]`)
and `e2e/authed/shop-sign-in.spec.ts` (it drives the old theme menu), and every slice needs wave 4's
`PLAYWRIGHT_PORT`; `docs/testing.md`, `shop-clients.spec.ts` and `playwright.config.ts` are wave 4
files. S3 and S4 touch `components/shop` and `app/[lang]/shop`, which wave 4 is writing tonight, and S6a
touches `components/leads/pipeline-help.tsx`, which `shop-os-wave-4-screens` changed. After the merge
there is nothing left to collide with. If wave 4 runs late and Kaleb wants to start (Question 4,
option b), S0 to S2 can run first with the untracked wrapper, leaving those three wave 4 files and their
test fixes for a short catch-up step right after the merge (the two temporary aliases in S2 keep wave
4's `size="sm"` and `variant="outline"` compiling); S3 waits for the merge.

**Late work from the main account:** the codemod (S3) is idempotent and stays in `scripts/ds-v4/`.
Any SHOP OS screen that lands after S3 is swept by running it again on the merged tree; the ratchet
(section 6.4) fails `lint:design` on new tiny text, literal sizes, card borders or list dividers, so a
new screen cannot slip the old look in unnoticed.

**What the main account should avoid while the migration is open** (for the design system session to
copy into `_coord/design-system.md`; these extend its existing "If you build SHOP OS or GlobalVision
screens now"):

- Do not edit: any file in `components/ui/`; `app/globals.css`; `app/[lang]/layout.tsx`;
  `components/theme-provider.tsx`, `components/mode-toggle.tsx`, `components/settings-dialog.tsx`;
  `components/app-sidebar.tsx`, `components/app-toolbar.tsx`, `components/ui/sidebar.tsx`;
  `e2e/helpers.ts` (put a new helper in a new file under `e2e/`); the root `playwright.config.ts`
  beyond the `PLAYWRIGHT_PORT` change wave 4 already made; `scripts/lint-design.mjs`; the design system
  pin in `package.json` and `components.json`; `docs/platform/design.md`.
- In new specs: set the theme through `setTheme` from `e2e/helpers.ts`, never by writing
  `localStorage["theme"]` (that key goes with `next-themes`).
- In `dictionaries/*.json`, add keys inside the `shop` block only; the migration adds one new
  top-level `appearance` block of its own.
- In new screens: no `text-[9px]` to `text-[11px]` or other `text-[...]`; no literal `h-[..px]`,
  `w-[..px]`, `max-w-[..ch]`; no `rounded-[...]` or `rounded-none`; no `border`, `shadow` or tone
  `bg-*` on a `Card`, and no card inside a card; no `divide-y` or `border-b` between list rows (tables
  draw their own lines); no `Badge variant="outline"` (use the default tag) and no `StatusBadge icon`;
  no `next-themes` or `useTheme` import; no density or theme control; no new local menu, popover,
  picker, toast, date picker, drawer, confirm dialog or command menu (use `components/ui` and mark
  `// DS-GAP: <wave> <component>`); a code (J-number, UDID, ECH-code) in `font-mono`, a figure in
  `figure`. `size="sm"` on a Button is fine: the codemod maps it.

---

## 4. The Appearance setting replaces `next-themes`

Kaleb: "New Appearance setting (Recommended)". One setting, chosen in GlobalVision's settings, applied
to the whole app: theme (Clair, Sombre, Système) and density (Standard 44 px rows, Compacte 36 px rows on
a mouse). Never per page or per table. The floor density is being removed: GlobalVision never sets it.
Done in S1b.

**What changes:**

| File | Change |
|---|---|
| `package.json` | `npm uninstall next-themes` (step 2 of the install recipe) |
| `components/theme-provider.tsx`, `components/mode-toggle.tsx` | deleted (their only users are the layout and the settings dialog) |
| `components/ui/use-appearance.ts` | pulled from the registry (`use-appearance`), unchanged |
| `components/ui/choice-group.tsx` | pulled from the registry (the settings section uses it) |
| `components/appearance-provider.tsx` (new) | a client provider that calls `useAppearance` **once** and shares `{ theme, resolvedTheme, density, setTheme, setDensity }` through context. Needed because the hook keeps its state per call: a second call (the settings section, the Toaster) would not hear a change made in the same tab (its `storage` listener only hears other tabs) and two calls would both write `<html>`. Reads `initial` from the server (below), saves through `onChange`. On a theme change only (not on hydration) it adds a one-frame `*{transition:none}` sheet, as `next-themes`' `disableTransitionOnChange` did, so switching themes looks as it does today. |
| `components/appearance-settings.tsx` (new) | `examples/appearance-settings.tsx` copied, reading the provider's context instead of calling the hook, its copy from the dictionaries (en and fr-CA; the example's French is the fr text). Two `ChoiceGroup`s: Thème, Densité (`variant="rows"`, "44 px" and "36 px" at the row's end). No save button: it applies at once and spends no accent. |
| `components/settings-dialog.tsx` | the "Appearance" tab renders `<AppearanceSettings />` in place of the Theme `ModeToggle`; Design Profile and Language stay. One heading for the tab: the dialog's own `<h2>Appearance</h2>` (`settings-dialog.tsx:433`) and the section's title become one, still named "Appearance" in en (`shop-sign-in.spec.ts:314` finds it by that name). The tab's hard-coded English ("Appearance", "Theme") moves to the dictionaries with the rest. The locked Design Profile sentence ("dense layouts with Geist Sans and hairline borders") is rewritten to match v4 (no hairline borders); the control itself stays (Defaults taken). |
| `app/[lang]/layout.tsx` | `ThemeProvider` goes; `AppearanceProvider` wraps the same subtree. In `<head>`: `<script dangerouslySetInnerHTML={{ __html: LEGACY + appearanceScript("ud-appearance") }} />` (`suppressHydrationWarning` is already on `<html>`). `LEGACY` is a few lines that, when `ud-appearance` is absent and `localStorage["theme"]` holds `light`, `dark` or `system`, writes `{"theme": <that>, "density": "default"}` to `ud-appearance` first, so nobody loses the theme they chose under `next-themes`. Confirm the `<head>` script placement against `node_modules/next/dist/docs/` before writing it (GlobalVision AGENTS.md: "This is NOT the Next.js you know"). |
| `components/ui/sonner.tsx` | `useTheme()` from `next-themes` becomes the provider's `resolvedTheme`. `// DS-GAP: v4.1 Toaster` |
| `dictionaries/en.json`, `fr.json` | one new top-level `appearance` block (title, description, Thème/Theme and its three choices, Densité/Density and its two, the two notes), away from the `shop` block. `npm run check:i18n` |
| `e2e/helpers.ts` | `setTheme(page, theme)` writes `localStorage["ud-appearance"] = {"theme": t, "density": "default"}` instead of `localStorage["theme"]`, clears the `ud-appearance` cookie (under Question 1 (b) the cookie is `initial` and wins over the local copy), reloads and checks `data-theme` as today. New `setDensity(page, "compact")` the same way, checking `data-density`. The 15 specs that call `setTheme` do not change. |
| 5 specs that write the old key themselves | `parcel-multi-pin.spec.ts:285`, `parcel-detection.spec.ts:27`, `sms-send-status.spec.ts:11`, `udscope-sync.spec.ts:8` (`addInitScript` writing `localStorage["theme"]`) and `shop-clients.spec.ts:753,757` (dark, then light). The `LEGACY` copy runs only while `ud-appearance` is absent, so the second write in `shop-clients` would be ignored and the test would stay dark: each moves to an init script that writes `ud-appearance`, or to `setTheme`. `shop-clients.spec.ts` is a wave 4 file: after the merge only. |
| `e2e/authed/shop-sign-in.spec.ts:300-322` | drives the old control ("Toggle theme" button, "Dark" and "Light" menu items): it picks Sombre/Dark and Clair/Light in the new section's theme `ChoiceGroup` and still checks `data-theme` on `<html>`. |
| `e2e/echelon-test.ts:30`, `docs/testing.md:442` | their explanation of `settleHydration` names `next-themes`' transition sheet; reworded for the provider's one-frame sheet (which no longer runs at hydration). Behaviour of the helper unchanged. |
| `docs/platform/design.md`, `AGENTS.md` | the pin text and links move to v4.0.0 (they name `@v3.8.0` today; the links answer 404 until the tag exists, said in the slice notes); a short "Appearance" paragraph says where the setting lives and that no page sets density. `npm run check:docs-refs` and `npm run check:instructions` after. |
| unchanged, checked | `components/parcels/parcel-map.tsx:57,90` reads `data-theme` on `<html>` through a `MutationObserver`; the hook writes the same attribute, so the map follows the theme as before (S1b shots of parcel tracking in dark). |

**Where the choice is kept (Question 1, my pick b):** in `localStorage["ud-appearance"]` (the hook's
default) **and** a cookie `ud-appearance` written by `onChange` (one year, `SameSite=Lax`). The root
layout already reads cookies (`sidebar_state`): it reads this one, passes it to the provider as
`initial`, and renders `data-density` (and `data-theme` when the choice is not "system") on `<html>`
itself, so the first paint is right even before the script runs. Per device, no NocoDB read on every
page. The section's line becomes "S'applique à tout l'outil, sur cet appareil." Account sync through
the NocoDB config store (`lib/config-store.ts`) is option c, if Kaleb wants the choice to follow him
across devices.

**What density reaches in GlobalVision at v4.0.0:** `--row-height` (44 or 36 on a mouse from 768 px),
which the registry `Table`, `--cell-padding-y` and `--table-head-height` read. GlobalVision's own
tables and lists with fixed paddings do not follow it until their area slice moves them onto the
registry `Table` or `--row-height` (S4a to S8b), and ECHELON's task rows never do (D-65 rule 11,
Question 2). The density choice is still worth shipping in S1b: the registry Table users follow from S2a.

---

## 5. `components/ui`, file by file

Origins from [gv] section 1. "Pull" means `scripts/ds-v4/pull-registry.mjs` writes the v4 file as
shipped. "Merge" means pull into a scratch path, then carry over the GlobalVision fix named, by hand.
"Keep" means the file stays, tokens only, with a header `DS-GAP` naming what replaces it.

**The task's "35 plain shadcn files":** the audit's counts are 20 stock shadcn, 12 hybrids (shadcn
structure with registry classes) and 9 local. My reading of 35 is the 20 stock files, the 12 hybrids
and the 3 local files built from shadcn parts (`confirm-dialog`, `suggest-combobox`, `date-picker`).
The table covers all 56, so the count does not matter for the work.

| File | Origin | Importers | v4.0.0 pass (slice) | Replaced later by | Wave |
|---|---|---:|---|---|---|
| `accordion` | shadcn | 1 | Keep (S2b) | Disclosure, the React twin of `ud-disclosure` | v4.2 |
| `alert-dialog` | shadcn | 6 | Keep; v4's `buttonVariants` is a plain object of colour classes only (the base classes, layout, corner, text size, focus outline and cursor, sit in Button's own JSX), so `cn(buttonVariants[v], buttonSizes.default)` would drop them: `AlertDialogAction` and `AlertDialogCancel` render `asChild` around `<Button>` / `<Button variant="outline">` instead (S2a, with `button`) | ConfirmDialog | v4.1 |
| `alert` | UD | 46 | Pull (S1a) | Alert actions and dismiss (additive) | v4.1 |
| `app-shell` | UD | 2 | Pull: the work panel, no toolbar height override. The signed-out shell (`app/[lang]/layout.tsx:124-128`, login) has panes and no toolbar, so v4 draws the panel with a right and bottom inset and no top rim or top corners: give that branch its own top inset, rim and corners, checked in the login shots (S1a) | `AppShellHeader`, the rail | v4.3 |
| `attachment` | Local | 1 | Keep (SMS) | none | |
| `avatar` | shadcn | 3 | Keep; renamed `image-avatar.tsx` in S7b so `@udesign/avatar` can be installed later (Defaults) | `@udesign/avatar`, 24px size | v4.3 |
| `badge` | UD+ | 94 | Pull; temporary alias `variant="outline"` to the tag until S3 (S2a) | | |
| `breadcrumb` | shadcn | 1 | Keep | Breadcrumbs | v4.3 |
| `bubble` | Local | 1 | Keep (SMS) | none | |
| `button` | Hybrid | 203 | Merge, not a plain pull: take v4's classes, sizes and `pending` (D-73, GlobalVision's own behaviour upstreamed), and keep what v4 dropped and GlobalVision relies on: icon sizing (`[&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 [&_svg]:pointer-events-none`; without it every unsized lucide icon in a Button draws at 24 px), `shrink-0`, the inset focus ring of a `role="combobox"` trigger (5 of the 9 comboboxes) and the `aria-invalid` colours. Temporary aliases `sm` to `compact`, `lg` to `default`, `icon-sm` and `icon-lg` to `icon` until S3 (S2a). Ask the design system to take the icon sizing | `render` in place of `asChild` | v5.0 |
| `calendar` | shadcn | 1 | Keep; its nav buttons (`calendar.tsx:61-70`) read `buttonVariants({ variant })`: give them the merged Button's base classes from one exported constant in `button.tsx` plus `buttonVariants[variant]`, so they keep layout and focus; week still starts Monday (S2a, with `button`) | DatePicker on react-day-picker 10 | v4.3 |
| `card` | UD+ | 65 | Merge: take v4's (no border in operations, `CardAction`, `--panel-card`), keep GlobalVision's `<div>` `CardDescription`: `card.tsx:52-53` already records that callers put block children in it (40 importing files), which a `<p>` makes invalid (S2a) | | |
| `chart` | shadcn | 0 | Unused (features import `recharts` directly): leave; a cleanup candidate, not part of this pass | | |
| `checkbox` | Hybrid | 15 | Pull; confirm the 20 px box inside the target (S2b) | Base UI | v5.0 |
| `collapsible` | shadcn | 16 | Keep | Disclosure | v4.2 |
| `command` | shadcn | 10 | Keep (cmdk) | Command menu | v4.2 |
| `committed-input`, `committed-input-state` | Local | 14 | Keep | the edit model; then the edit grid | v4.3; v5.0 |
| `confirm-dialog` | Local | 21 | Keep ("awaits the action before closing", GV-13; check v4.1's does the same) | ConfirmDialog | v4.1 |
| `date-picker` | Local | 4 | Keep | DatePicker | v4.3 |
| `dialog` | Hybrid | 39 | Merge: v4's 32 px close square, `closeLabel`, `container` and panel card fill; keep GlobalVision's modal motion and APIs (`dialog.tsx:106`) until v4.1 brings Dialog motion, including shadcn's `showCloseButton`, which v4 lacks (it has `hideClose`) and 2 callers pass (`intelligent-search-dialog.tsx:216`, `relation/entry-detail-dialog.tsx:270`) (S2b) | Dialog motion; Base UI | v4.1; v5.0 |
| `dropdown-menu` | shadcn | 22 | Keep; hover to `--interactive-hover`, 6 px item corners come from the radius map (S2b) | Menu, ContextMenu | v4.1 |
| `empty-state` | UD | 24 | Pull (S1a) | | |
| `field` | Hybrid | 12 | Merge: v4's focus line and sizes into GlobalVision's 10 exports (the registry has 4: `FieldSet`, `FieldGroup`, `FieldLegend` and the others are used by 6 files) (S2b) | none planned: ask the design system to take the six exports | |
| `icon-button` | UD | 30 | Pull, after `button` (S2a, with button) | | |
| `input-group` | shadcn | 1 | Keep (SMS search) | Search, the React twin of `ud-search` | v4.2 |
| `input-otp` | shadcn | 1 | Keep | none planned | |
| `input` | Hybrid | 58 | Pull; keep the `file:` styles if a file input uses them (S2b) | | |
| `label` | shadcn | 58 | Keep (the registry has `FieldLabel`, no `Label`) | `Field` and `FieldLabel` when forms move to the record page | v4.3 |
| `metric-card` | UD | 3 | Pull (with `card`, S2a); `change` where a tone shows (`rollup-tab.tsx` passes `tone="neutral"` only: no change needed) | | |
| `minimal-tiptap-editor` | Local | 1 | Keep | none | |
| `moment` | UD | 4 | Pull (S1a) | | |
| `popover` | shadcn | 14 | Keep | Popover | v4.1 |
| `pressable` | UD | 15 | Pull (S1a) | | |
| `progress` | shadcn | 3 | Keep | Progress, the React twin of `ud-progress` | v4.2 |
| `responsive-collection` | UD | 6 | Pull (S1a) | | |
| `scroll-area` | shadcn | 16 | Keep | none planned | |
| `select` | Hybrid | 52 | Pull (v4 has the scroll buttons; keep `position="popper"` as GlobalVision's default if v4's differs) (S2b) | Base UI | v5.0 |
| `separator` | shadcn | 20 | Keep (it reads `--border`); separators between list rows go in the area slices | | |
| `sheet` | Hybrid | 6 | Merge as `dialog` (S2b) | the phone Drawer | v4.1 |
| `sidebar` | shadcn | 5 | Keep; `SidebarMenuButton` and `SidebarMenuAction` hover to `--interactive-hover`, `data-active` stays on `--sidebar-accent` (now the white tab, Δ-104); its inline `--sidebar-width: 16rem` against the design system's 15rem is checked in S1 shots (S1a) | NavItem, NavGroup and the rail | v4.3 |
| `skeleton` | UD | 27 | Pull: the 1200 ms pulse (S1a) | | |
| `slider` | UD+ | 4 | Pull: the local focus fix is upstream now (Δ-53) (S1a) | | |
| `sonner` | shadcn | 1 | Keep; theme from the Appearance provider (S1b) | Toaster with Annuler | v4.1 |
| `spinner` | UD | 11 | Pull (S1a) | | |
| `status-badge` | UD | 15 | Pull; the 5 `icon=` call sites (`components/production-cost/dtf/dtf-results.tsx:50`, `components/shared/job-status-badge.tsx:38,46,62`, `components/ss-activewear/stock-status-badge.tsx:20-22`, multi-line) drop the prop in the same slice (S2a) | | |
| `suggest-combobox` | Local | 7 | Keep; it holds a `<Button size="sm">` (`:203`) and two `text-[11px]` (`:199,205`), so the S3 codemod runs over it (section 6.3) | Combobox (the searchable picker) | v4.1 |
| `switch` | Hybrid | 28 | Merge: GlobalVision gives a disabled checked switch the disabled roles (`switch.tsx:15`); keep it unless v4 already does (S2b) | Base UI | v5.0 |
| `table` | Hybrid | 25 | Pull: `TableHead sort`/`onSort` with `aria-sort`, `Table stickyHeader`, `data-row="group"`, row lines on cells (`--row-divider`); keeps `scrollLabel` and `numeric` (S2a) | DataTable (TanStack 9) | v4.2 |
| `tabs` | Hybrid | 16 | Merge: keep the phone sideways scroll of `TabsList` (S2b) | underline Tabs, segmented control | v4.2 |
| `task-check` | UD+ | 5 | Pull; re-add its one `design-ok` comment if the checker asks (S1a) | | |
| `textarea` | Hybrid | 32 | Pull: a one-line note is `rows={1}` (S2b) | | |
| `time-picker` | Local | 2 | Keep; its two `text-[10px]` (`:85,86`) go to `text-xs` in S3 | none named: the roadmap has no TimePicker (v4.3's DatePicker stores a zoned instant); ask the design system | (v4.3?) |
| `toggle-group`, `toggle` | shadcn | 10, 1 | Keep | segmented control, toggle group | v4.2 |
| `tooltip` | Hybrid | 8 | Merge: keep one provider per tooltip and `delayDuration` 0 (S2b) | tooltip shortcut, Kbd | v4.1 |

New in this pass: `nav-item` and `counter` (S1a), `use-appearance` and `choice-group` (S1b; the
consumer note asks for all four), `native-select` (S2b, for the long lists, dense grids and phones of
D-43; used by the area slices where a Select holds a long list). Not installed: `description-list`
(the dense operations variant is v4.3), `lockup`, `page-canvas`, `gallery`. Every npm dependency these
items list is already in `package.json` (`@radix-ui/react-slot`, `-checkbox`, `-dialog`, `-select`,
`-slider`, `-switch`, `-tabs`, `-tooltip`) except the `lucide-react@~1.91.0` pin (install step 2).

Totals: **S1a pulls 10** (`alert`, `app-shell`, `empty-state`, `moment`, `pressable`,
`responsive-collection`, `skeleton`, `spinner`, `slider`, `task-check`) and adds `nav-item` and
`counter`; S1b adds `use-appearance` and `choice-group`. v4's `alert` imports only the `UDesignTone`
type from `badge`, which GlobalVision's v3.8 badge already exports, so it can go before `badge`.
**S2a pulls or merges 7** (`button` and `card` merged, `badge`, `icon-button`, `status-badge`,
`metric-card`, `table` pulled) and fixes `alert-dialog` and `calendar` in the same slice, because they
stop type-checking the moment `button.tsx` changes shape. **S2b pulls or merges 10** (`input`,
`textarea`, `select`, `checkbox`, `switch`, `field`, `dialog`, `sheet`, `tabs`, `tooltip`) and adds
`native-select`. **29 stay** (one of them, `chart`, unused).

---

## 6. Density and literal hot spots

### 6.1 What the tokens do on the bump, with no edit

- Controls: `--control-height` is 32 on a mouse from 768 px, 44 on touch and below 768 px; so are
  `--control-height-compact` and **`--touch-target-min`** (32 on a mouse from md in operations). Every
  GlobalVision control sized by these tokens takes 32 on a desk at once.
- Rows: `--row-height` 44 (36 compact); column header 36; cell padding follows the row.
- Corners: 4, 6 and 10 px through `globals.css`'s radius map. `rounded-none` stays square.
- Text: Tailwind 4's `text-sm` reads `var(--text-sm)`, and the design system's unlayered `--text-sm`
  beats Tailwind's layered theme value. In operations v4 sets it to 13 px (`0.8125rem`, the secondary
  size): **all 941 `text-sm` lines turn 13 px** with no edit, and `text-xs` stays 12 px (`--text-xs`).
  The body is 14/20 (`--text-body`, which `AppShell` sets).
- Figures: `--font-numeric` turns Geist with tabular digits. Codes set with `figure` (J-numbers,
  UDIDs, ECH-codes) turn Geist too: they need `font-mono` (`--font-data`).
- Cards: no border, no shadow, the canvas tone inside the work panel and dialogs (only on registry
  `Card`; the hand-built boxes keep their borders).

### 6.2 What the tokens cannot reach

| Kind | Count | Rule |
|---|---:|---|
| Sub-12px text `text-[9px]`, `text-[10px]`, `text-[11px]`, `text-[0.6875rem]`, half steps | 210 lines, 56 files | `text-xs` (12/16, the labels floor in operations) |
| 13px literal `text-[0.8125rem]`, `text-[13px]` | 38 lines, 19 files (ECHELON) | `text-sm` (13 px in operations now) |
| 15px literal `text-[0.9375rem]` | 8 (ECHELON) | review: a title is `text-[length:var(--text-h3)]` or `ud-h3` |
| Control height pairs `h-[var(--touch-target-min)] md:h-[var(--control-height-compact)]` and the like | 33 lines with `control-height-compact`, 17 files | `h-[var(--control-height)]`, or nothing where the part sizes itself |
| A list row sized by `--touch-target-min` (was 44 everywhere, now 32 on a mouse) | part of the 193 | `min-h-[var(--row-height)]` |
| Literal sizes `h-[30px]`, `w-[240px]`, `max-w-[62ch]`, `ring-[3px]`, `size-[18px]` | 231 lines, 99 files | review: a token (`--control-height`, `--row-height`, `--content-max`, a spacing role) or a `design-ok` |
| Literal radii | 7 (ECHELON) | `rounded-sm` (4) or `rounded-md` (6) |
| `rounded-none` | 16 lines, 12 files | review: square was the old profile; keep only where an edge must meet another |
| Card overrides `border`, `border-border`, `border-dashed`, tone `bg-*`, `shadow-none` on `<Card>` | 71 of 149 | drop; a tone goes into a StatusBadge, an icon or the figure |
| Hand-built bordered boxes (`rounded` + `border` + a fill) | about 103, about 60 files | a block of content becomes a `Card` (borderless, one tone step); a box around one row or field loses the box; sections without a card get a rule between them; never a card in a card |
| List dividers `divide-y`, `border-b` on list items | 29 `divide-y` lines, 23 files, plus `border-b` | drop on lists; tables draw their own lines |
| Codes in `figure` | part of 262 | `font-mono` |

### 6.3 The codemod: `scripts/ds-v4/codemod.mjs`

Written in S0b, run in S3 (tier A) and in every area slice (tier B report). It uses the TypeScript
compiler API (`typescript` is already a devDependency: no new package), so multi-line JSX, conditional
attribute values (`size={dense ? "sm" : "default"}`) and class strings inside `cn()`, `cva()` and
`clsx()` are seen, which a regex misses. It is idempotent: a second run changes nothing. `--dry` prints
a per-file summary, `--apply` writes, `--report <csv>` writes tier B. Its unit tests keep their fixtures as
strings inside `tests/ds-v4-codemod.test.ts`, never as `.tsx` files: `tsconfig.json` includes `**/*.tsx`,
so `next build` would type-check a fixture's `size="sm"` and fail once S3 removes the aliases.

**Tier A, applied automatically (S3, over `app/`, `components/`, `lib/` and `tests/`, skipping only the
`components/ui` files the pull script wrote in S1a to S2b, so the keeps `suggest-combobox`,
`time-picker`, `bubble` and `attachment` are covered):**

| Rule | From | To |
|---|---|---|
| A1 Button size | `sm`, `lg`, `icon-sm`, `icon-lg` on `<Button>` and `<IconButton>`, and as `size` in a props object passed to `Button` (`createElement(Button, { size: 'sm' })`, `tests/design-system-alerts.test.ts:16`). Never on `Toggle`, `ToggleGroup` or `SidebarMenuButton`, whose own `sm` stays (`minimal-tiptap-editor.tsx` has 8 `<Toggle size="sm">`) | `compact`, no prop, `icon`, `icon` |
| A2 Badge look | `variant="outline"` on `<Badge>` | no prop (the default tag); a solid tag stays `solid` |
| A3 StatusBadge | `icon={...}` | removed (none left after S2a; kept for late screens) |
| A4 Small text | `text-[9px]` to `text-[11.5px]`, `text-[0.6875rem]` | `text-xs` |
| A5 13px text | `text-[0.8125rem]`, `text-[13px]` | `text-sm` (skipped under `components/echelon` until E-slices, Kaleb's "at the end") |
| A6 Control pairs | `h-[var(--touch-target-min)] md:h-[var(--control-height-compact)]`, `md:h-[var(--control-height-compact)]`, `size-[var(--control-height-compact)]`, and `max-md:min-h-[var(--touch-target-min)] pointer-coarse:min-h-[var(--touch-target-min)]` beside `h-[var(--control-height)]` | `h-[var(--control-height)]`, `md:h-[var(--control-height)]`, `size-[var(--control-height)]`, removed |
| A7 Cursor | `cursor-pointer` on a registry part (Button, Pressable, TabsTrigger, SelectTrigger, Checkbox, Switch) | removed (Δ-93 gives the hand) |
| A8 Card border | `border`, `border-border`, `border-[...]`, `shadow-none` in a `<Card className>` | removed (dashed cards go to tier B) |

**Tier B, reported per area for the slice to apply by hand** (CSV: file, line, rule, suggestion, into
the slice's review folder): the literal sizes; `rounded-none`; hand-built bordered boxes and nested
cards; dashed cards (an empty placeholder is an `EmptyState`); `divide-y` and `border-b` that may sit
on a list; `figure` on a code (heuristic: its text or prop name looks like `J-1234`, `ECH-123`, `udid`,
`code`, `tracking`, `sku`, `projectNumber`) and `font-mono` on a figure; page-built sortable headers
(a `<Button>` with an arrow icon inside a `TableHead`, TanStack `column.toggleSorting`) and sticky
headers (`sticky top-0` in a `thead`); `Select` holding a long list (D-43: `NativeSelect`); a row sized
by `--touch-target-min`; `text-xs` on a paragraph (body text belongs at the body size).

**Tier C, left alone with their `design-ok`:** map markers, chart colours (`recharts`), chromafind's
computed swatches, the `theme-color` meta, canvas and photo code.

### 6.4 The ratchet: rule-based, so the numbers only go down

S0b adds five rules to `scripts/lint-design.mjs` (GlobalVision's own checker, which already carries the
rules `check:udesign` lacks): `ds-v4-tiny-text`, `ds-v4-literal-size`, `ds-v4-card-border`,
`ds-v4-list-divider`, `ds-v4-badge-outline`. Each reads a baseline of counts per file, split per area so
two slices never edit the same baseline file: `scripts/ds-v4/baseline/<area>.json`. `lint:design` fails
when a file's count goes up, passes when it stays or drops, and a slice lowers its area's baseline to
what is left (zero, or the `design-ok` lines). After S8b the rules turn zero-tolerance outside
`components/echelon` and `app/[lang]/echelon`, whose baseline stays until E4; after E4 the baselines and
the `ds-v4-` prefix go. This also catches screens written by the main account after S3.

---

## 7. Slices for the v4.0.0 pass

Each is one agent, about 45 to 90 minutes of work plus its test runs; past 90 minutes it stops at a cut
line and writes what is left at the top of its notes. Every slice leaves the build and the tests green.
The review split six slices that were more than that (S0, S1, S2, S4, S7, S8, each now `a` then `b`):
a full browser run of 45 specs on two projects is itself long, so a slice that also merges many parts
or reviews more than about 8,000 lines by hand did not fit.

| Slice | Owns | Needs | Specs (beside `test:unit` and the gates) | Ports |
|---|---|---|---|---|
| S0a ground, shots | `e2e/authed/ds-v4-shots.spec.ts` and its route list, the shots run declared in `docs/testing.md` | wave 4 merged, branch cut | `smoke`, `dashboard` through `PLAYWRIGHT_PORT` (proves the port), then the before set | 3320, 3321 |
| S0b ground, tools | `scripts/ds-v4/*`, `scripts/lint-design.mjs`, `tests/ds-v4-codemod.test.ts`, the codemod test declared in `docs/testing.md`, `docs/ds-v4-migration.md` | S0a | `tests/lint-design.test.ts` and the codemod test (vitest); no browser spec (nothing visible changes) | 3320, 3321 |
| S1a bump and shell | `package.json`, `components.json`, the 10 pulled `components/ui` files, `nav-item`, `counter`, `sidebar`, `app/globals.css`, the shell part of `app/[lang]/layout.tsx`, the 6 ECHELON row assertions, `echelon-views.spec.ts:354`, `assert44pxTargets` in `e2e/helpers.ts`, `docs/platform/design.md`, `AGENTS.md` | S0b | all 45 (the tokens move every screen) | 3322, 3323 |
| S1b Appearance | theme files (deleted), `components/appearance-*.tsx`, `use-appearance`, `choice-group`, `sonner`, `settings-dialog`, the provider and `<head>` part of `app/[lang]/layout.tsx`, `dictionaries` (appearance block), `setTheme` and `setDensity` in `e2e/helpers.ts`, the 5 specs that write `localStorage["theme"]`, `shop-sign-in.spec.ts:300-322`, `e2e/echelon-test.ts:30`, `docs/testing.md:442` | S1a | all 45 (the provider wraps every page; 15 specs call `setTheme`) | 3322, 3323 |
| S2a actions, tags, cards, tables | `button` (merge), `icon-button`, `badge`, `status-badge`, `card` (merge), `metric-card`, `table`, `alert-dialog`, `calendar`, the 3 StatusBadge call-site files, the two temporary aliases | S1b | all 45 | 3324, 3325 |
| S2b fields and overlays | `input`, `textarea`, `select`, `native-select`, `checkbox`, `switch`, `field`, `dialog`, `sheet`, `tabs`, `tooltip`, the retokened keeps (`dropdown-menu`, `popover`, `command`), the header `DS-GAP` on every keep | S2a | all 45 | 3324, 3325 |
| S3 codemod | every file tier A changes (about 140 feature files, the keeps `suggest-combobox`, `time-picker`, `bubble`, `attachment`, `tests/design-system-alerts.test.ts`), the two aliases removed | S2b | all 45 | 3326, 3327 |
| S4a SHOP projects | `components/shop/{projects,research,files,commercial,calculator}/**` (about 9,700 lines with the route files), `app/[lang]/shop/projects/**` | S3 | `shop-projects`, `shop-research`, `shop-files`, `shop-quotes`, `shop-calculator` | 3328, 3329 |
| S4b SHOP clients and the rest | `components/shop/{clients,exceptions,board,settings,shared}/**` (about 5,000 lines with the route files), `app/[lang]/shop/page.tsx`, `clients/**`, `merges`, `exceptions`, `settings`, and the folders wave 4's slices 10 to 14 add (supply, DTF, work orders, quality, claims) | S4a | `shop-clients`, `shop-settings`, `shop-sign-in`, plus wave 4's new `shop-*` specs | 3328, 3329 |
| S5a accounting | `app/[lang]/finance/accounting/**`, `app/[lang]/finance/page.tsx`, `components/finance/**` (about 8,900 lines) | S4b | no accounting spec exists: `app-shell`, `feedback-floor`, `smoke`, plus the shots as the evidence (a gap to note) | 3330, 3331 |
| S5b calculator | `app/[lang]/finance/production-cost-calculator/**`, `components/production-cost/**`, `components/shared/job-status-badge.tsx` (about 14,400 lines, much of it `committed-input` grids that stay) | S5a | `production-calculator-*` (4), `production-catalog-identity`, `shop-calculator` | 3332, 3333 |
| S6a leads | `app/[lang]/communications/leads/**`, `app/[lang]/communications/page.tsx`, `components/leads/**` (about 11,300 lines) | S5b | `shop-leads-managed`, `shop-leads-party` (they cross into leads parts), `feedback-floor`; no spec covers the leads table itself (a gap to note) | 3334, 3335 |
| S6b SMS | `app/[lang]/communications/sms/**`, `components/ui/bubble.tsx`, `attachment.tsx` (tokens only) | S6a | `sms-*` (4) | 3336, 3337 |
| S7a relation, XKEYSCORE, S&S | `app/[lang]/relation/**`, `components/relation/**`, `app/[lang]/xkeyscore/**`, `components/xkeyscore/**`, `components/ss-activewear/**` (about 10,100 lines) | S6b | no spec covers relation, XKEYSCORE or S&S: `feedback-floor`, `smoke`, plus the shots (a gap to note) | 3338, 3339 |
| S7b parcels and tools | `app/[lang]/tools/**`, `components/parcels/**`, `components/tools/**`, `components/chromafind/**`, the avatar rename (about 6,100 lines) | S7a | `parcel-detection`, `parcel-multi-pin`, `metadata-cleaner` | 3338, 3339 |
| S8a maintenance | `app/[lang]/maintenance/**`, `components/maintenance/**` (about 4,750 lines) | S7b | `radicale-sync`, `udscope-sync`, `feedback-floor` | 3340, 3341 |
| S8b home and the rest | `app/[lang]/page.tsx`, `page-client.tsx`, root `loading.tsx`, `error`, `not-found`, `components/dashboard/**`, `app/[lang]/ressources/**`, `components/notes/**`, `components/intelligent-search/**`, `app/[lang]/changelog`, `login`, `[section]`, `components/*.tsx` (shell helpers, not the S1 files), `components/tooling/**` | S8a | `dashboard`, `rollup-tab`, `notes`, `app-shell`, `smoke`, `feedback-floor` | 3340, 3341 |

### 7.1 S0a and S0b, ground

- S0a: `e2e/authed/ds-v4-shots.spec.ts` (section 2) and the route list with fixture ids for the
  dynamic routes (`shop/clients/[clientUdid]`, `shop/projects/[projectNumber]` and its `research`,
  `echelon/[code]`, `echelon/list/[track]`, `ressources/notes/[id]`, `[section]`) from
  `e2e/fixtures/shop/*.json` and `e2e/fixtures/echelon`. `echelon/roadmap` and `echelon/work` answer
  307 to their new pages (`echelon-routes.spec.ts`): shoot them once to prove the redirect, not as
  screens, so the set is 54 screens.
- S0a, **the before set, once, at the base commit, before anything else is installed:** all routes,
  light and dark, 1280 and 375, plus the settings dialog's Appearance tab, a confirm dialog, the lead
  detail dialog and the parcel detail dialog: about 230 images in
  `C:/Users/Kaleb/WEBDEV/_review/ech527/globalvision/s0/before/`. Every later slice compares its
  "after" with this set as well as with its own "before".
- S0b: `scripts/ds-v4/pull-registry.mjs`, `scripts/ds-v4/codemod.mjs` (section 6.3, with unit tests
  in `tests/ds-v4-codemod.test.ts` on string fixtures: multi-line JSX, conditional sizes, `cn()`
  strings, a props object, `Toggle size="sm"` left alone, idempotence), the ratchet rules and per-area
  baselines (6.4), including a `components/ui` baseline for the keeps.
- S0b: `docs/ds-v4-migration.md` in the worktree: what v4 changes for GlobalVision (rules, not a log),
  the install recipe before the release, the codemod and ratchet, the DS-GAP list with waves, the
  release-day steps.
- No visible change in S0: the codemod is not applied, the pin does not move.

### 7.2 S1a and S1b, the tag bump, the shell and the Appearance setting

- S1a: install recipe steps 2 to 4 (section 2). Pull the 10 S1a files, `nav-item` and `counter`.
- S1a, `app/globals.css`: it has no `:focus-visible` rule for fields outside a cascade layer today
  (only `.bn-editor:focus-visible`, a third-party root, which stays), so Δ-92 needs no move; re-check
  after the bump. The `.rush-row` rules (`!important` borders on `td`) are checked against the new
  `--row-divider` cells in the leads table shots and kept as they are (a rush highlight is a status, not
  a row line). The local `figure` utility keeps reading `--font-numeric`.
- S1a, root layout: the signed-out branch's panel (section 5, `app-shell`); drop the page-level
  overrides the work panel replaces only where the shots show a doubled inset or a square panel corner
  (`AppShellSidebar className="border-r-0"` stays harmless: the sidebar has no edge now). The phone
  hotbar row (`grid-rows-[minmax(0,1fr)_auto]`) is checked at 375.
- S1a, `components/ui/sidebar.tsx` hovers (section 5). `NavItem` and `Counter` are installed for the
  later rail; the sidebar's own entries stay shadcn until v4.3 (the design system's note).
  `// DS-GAP: v4.3 Sidebar rail`.
- S1a, tests that measured the old look, fixed to the new contract (the rule "fix what you break"):
  - `e2e/authed/echelon-rows.spec.ts:56`, `echelon-projects.spec.ts:197`, `echelon-dev.spec.ts:230`,
    `echelon-lists.spec.ts:317`, `echelon-today.spec.ts:300`, `echelon-translations.spec.ts:536`
    expect 48 px task rows; `--task-row-height` is 44 now (Δ-67). Read the token from the page
    (`getComputedStyle` on an element inside the region) instead of a literal.
  - `e2e/authed/echelon-views.spec.ts:354` expects a 2 px `border-bottom-width` on the current view
    tab: check it against v4's tab underline and keep it if it still holds.
  - `assert44pxTargets` (`e2e/helpers.ts`) runs on `desktop-chrome` too in about 15 calls
    (`dashboard:113`, `metadata-cleaner:40`, `notes:84,117`, `radicale-sync:151`,
    `shop-calculator:328`, `shop-leads-managed:219`, `echelon-capture:31`, `echelon-item:279`,
    `echelon-shell:122,194`, `echelon-projects:381`, `echelon-views:191,195`,
    `production-calculator-job-session:158`, `shop-sign-in:83`); on a mouse the contract is now 32.
    The helper reads the computed `--touch-target-min` of `<html>` (32 on a mouse from 768 px, 44 on
    touch and on the 375 project) and asserts at least that; its name and callers stay. The phone-only
    44 px checks in `parcel-detection` and `parcel-multi-pin` hold as they are.
  - Any test that found a pending button by `disabled` reads `aria-disabled` (GlobalVision's Button
    already did; 16 `toBeDisabled()` lines are checked, none expected to change).
  - `app-shell.spec.ts:129` (toolbar at most 45 px high) still holds: v4's toolbar is 44.
- S1a shots: all routes after (the tokens move every screen), the login page included.
- S1a cut line: the `AGENTS.md` and `design.md` text moves to S1b if the slice runs long.
- S1b: the Appearance swap (section 4), with its test changes (the `setTheme` helper, the 5 specs that
  write the old key, `shop-sign-in.spec.ts:300-322`). Click the section in a browser, both languages,
  and say so (AGENTS.md iron rule 5).
- S1b shots: the Appearance tab in en and fr, light and dark, 1280 and 375; parcel tracking in dark (the
  map's theme); three screens with a registry `Table` in compact (`DS_V4_SHOTS_STEPS=compact`) once
  S2a has pulled `table` (until then, the settings tab only).

### 7.3 S2a and S2b, the hybrids in `components/ui`

- S2a: merge `button` (section 5: keep the icon sizing, `shrink-0`, the combobox focus ring,
  `aria-invalid`), then `badge`, `card` (merge, `<div>` description), `table`, `status-badge`,
  `icon-button`, `metric-card`, in that order (each depends on the one before). In the same slice,
  `alert-dialog.tsx` (Action and Cancel as `asChild` around `Button`) and `calendar.tsx` (the nav
  buttons on the exported base classes plus `buttonVariants[variant]`): both stop type-checking the
  moment `button.tsx` changes shape.
- S2a, temporary aliases, so no feature file changes: Button accepts `sm`, `lg`, `icon-sm`, `icon-lg`
  and maps them; Badge accepts `outline` and draws the default tag. Each alias carries
  `// ds-v4: alias removed by the S3 codemod`. They are local look code by definition and live until S3.
- S2a: the 5 StatusBadge `icon` sites in 3 files drop the prop.
- S2a shots: all routes after (Button, Card and Table appear on nearly every screen); the S1b compact
  table shots now.
- S2b: pull or merge `input`, `textarea`, `select`, `checkbox`, `switch`, `field`, `dialog` (keep
  `showCloseButton`), `sheet`, `tabs`, `tooltip`, then add `native-select` (no screen uses it before
  Question 9 is answered; section 2 names the conflict with GlobalVision design iron rule 2).
- S2b: retoken the keeps' hovers (`dropdown-menu`, `popover`, `command`, `select` list) to the
  interactive roles; header `DS-GAP` on every keep with a later replacement.
- S2b shots: all routes after, plus a dialog and a sheet open.

### 7.4 S3, the call-site codemod

- `node scripts/ds-v4/codemod.mjs --apply app components lib tests --skip-pulled` (tier A; the
  `components/ui` files the pull script wrote are skipped, the keeps are not), then remove the S2a
  aliases; `npm run build` must type-check with no `sm` left on a Button, `tests/` included
  (`tsconfig.json` includes `**/*.ts`).
- Write the tier B report per area into `C:/Users/Kaleb/WEBDEV/_review/ech527/globalvision/s3/report-<area>.csv`
  for S4a to S8b.
- No hand edits except what the build or a test needs after the codemod. ECHELON gets only A1 to A3
  and A6 here (API and type fixes); A4, A5, A8 skip `components/echelon` until E-slices.
- Shots: all routes after.

### 7.5 S4a and S4b, SHOP OS

- Tier B for `components/shop` and `app/[lang]/shop` (36 `<Card>`, 13 `divide-y` today), split by
  folder: S4a projects, research, files, commercial and the calculator panel; S4b clients, merges,
  exceptions, the board, settings, shared and wave 4's new screens.
- S4a: the property lists in `projects/dates-panel.tsx:114`, `projects/lead-section.tsx:324`,
  `research/requirements-panel.tsx:293`, `calculator/stored-version-view.tsx:70` stay as they are
  (`// DS-GAP: v4.3 DescriptionList (dense)`); static tables onto `TableHead sort` only where a sort
  exists today.
- S4b: the board (`shop/board/board-view.tsx`, `// DS-GAP: v5.0 Board`), the exceptions "board" drawn
  as a table (`// DS-GAP: v4.2 DataTable`), the lists in `clients/merge-plan-view.tsx:80` and
  `clients/invoices-table.tsx:175` (`// DS-GAP: v4.3 DescriptionList (dense)`).
- Both: wave 4's own `DS-GAP` marks (main account) are listed in the notes with the wave each waits
  for; the "show less" inventory (7.10) for every SHOP list they own;
  `shop/shared/shop-date-field.tsx` (S4b) and the native `<input type="date">` it reads as against
  rule 2 stay (`// DS-GAP: v4.3 DatePicker`).
- Shots: every `app/[lang]/shop` route each half owns, before and after, with the shop fixture
  scenarios the `shop-*` specs use.

### 7.6 S5a accounting and S5b calculator

- S5a: `finance/accounting/production-costs/page.tsx` has the most literal sizes in the app (30) and
  16 tiny-text spots; `company-costs/page.tsx:460`'s native date input (`// DS-GAP: v4.3 DatePicker`);
  personal costs' `user-selector.tsx` combobox (`// DS-GAP: v4.1 Combobox`).
- S5b: `committed-input` users stay (`// DS-GAP: v4.3 edit model`, then v5.0 edit grid);
  `job-management-card.tsx` and `production-cost/apparel-section.tsx` comboboxes
  (`// DS-GAP: v4.1 Combobox`); `sticky-dock.tsx`'s control-height pairs (tier A did them) and its
  hand-built chips (tier B: a Badge or a Button `secondary`).
- Shots: every finance route before and after.

### 7.7 S6a leads and S6b SMS

- S6a: 68 tiny-text spots and 139 literal values (69 of them text sizes) in `components/leads`
  (`lead-detail-sections.tsx` 17 tiny, `leads-settings-dialog.tsx` 23 literal). The TanStack table
  keeps TanStack; its sort header buttons become `TableHead sort`/`onSort` driven by TanStack's sorting
  state, which gives `aria-sort` (0 in the app today); the header stays sticky through
  `Table stickyHeader`. Pagination stays (`// DS-GAP: v4.2 Pagination`, the phone copy comes then). The
  lead detail dialog (900 px, `motion/react`) stays (`// DS-GAP: v4.3 Peek`). The four comboboxes in
  leads (`categorized-selector`, `address-autocomplete-input`, `map-search`, `searchable-entity-input`):
  `// DS-GAP: v4.1 Combobox`. Map markers' `text-white` (`discovery-map.tsx:628,630`) get a `design-ok`.
  `pipeline-help.tsx` takes wave 4's `f552a291` version first (it changed on `shop-os-wave-4-screens`).
- S6b: the split view (list and thread) stays; `InputGroup` search `// DS-GAP: v4.2 Search`; the
  composer's control-height pairs were tier A.
- Shots: leads, leads settings, leads stats, SMS, SMS devtools, before and after; the leads table in
  compact too.

### 7.8 S7a relation, XKEYSCORE, S&S and S7b parcels and tools

- S7a: `relation/results-table.tsx`'s hand-written sort onto `TableHead sort`;
  `entry-detail-dialog.tsx`, `edit-record-sheet.tsx`, `ss-detail-dialog.tsx`: `// DS-GAP: v4.3 Peek`;
  XKEYSCORE competitors' TanStack table `// DS-GAP: v4.2 DataTable`; `ss-search.tsx` combobox
  `// DS-GAP: v4.1 Combobox`.
- S7b: `parcels/parcel-table.tsx`'s raw `<table>` onto the registry `Table` (it gains row lines and the
  selected row's bar); `parcel-detail-dialog.tsx` (1,521 lines) `// DS-GAP: v4.3 Peek`;
  `add-parcel-dialog.tsx` combobox `// DS-GAP: v4.1 Combobox`. `avatar.tsx` renamed `image-avatar.tsx`
  (3 importers: `app-sidebar.tsx`, `parcel-detail-dialog.tsx`, `parcel-table.tsx`; the sidebar import
  is a one-line edit outside the slice's folders, agreed here).
- Shots: S7a relation, relation search, the four XKEYSCORE routes; S7b tools, parcels, chromafind,
  metadata cleaner, android app.

### 7.9 S8a maintenance and S8b home and the rest

- S8a: `maintenance/notifications-manager/page-client.tsx` (2,346 lines, 11 tiny text, 16 literal, 6
  Selects and 15 Inputs in one file, its own `ConfigRow` property list:
  `// DS-GAP: v4.3 DescriptionList`); radicale sync's tab triggers (control-height pairs, tier A).
- S8b: home `page-client.tsx`'s seven control-height pairs (tier A) and the edit-mode cards;
  `intelligent-search-dialog.tsx` (519 lines, 8 tiny text, `motion/react`,
  `// DS-GAP: v4.2 Command menu`).
- After S8b the ratchet turns zero-tolerance outside ECHELON (6.4).
- Shots: every route each half owns, before and after.

### 7.10 Show less, prepared but not applied in this pass

Kaleb: "E. Show less (Recommended)": a list row shows title, status as the one coloured tag, due or
overdue, owner; other details go to a side panel or detail view; fields people split by daily become
a filter, not tags. Applying it now would remove details from rows with no peek to show them in
(v4.3) and no ListRow or filter chips to build it from (v4.2). So each area slice writes, for every
list it owns, the row's fields today, the four it keeps, where each other field goes (panel, detail
page, filter) and which tags become a filter, into its notes. The v4.2 and v4.3 passes apply it
(Question 6).

---

## 8. ECHELON at the end, and its task scenario

**In this pass:** ECHELON takes the v4 tokens on the bump (stone canvas, 32 px controls, 6 px task
corners, 44 px rows), the S1a test fixes, and the S3 type fixes (A1 to A3, A6). Its 7 literal radii, 38
`text-[0.8125rem]`, 8 `text-[0.9375rem]`, 5 `text-[0.6875rem]`, 9 `size-[18px]` and its 15 `design-ok`
departures wait. Its specs (15 `echelon-*`) pass in every slice.

**The rebuild (Kaleb: "at the end"):** after v4.3.0 is released, since ECHELON needs the parts of
three waves. Four slices on a new branch, each owning a part of `components/echelon` and
`app/[lang]/echelon`, ports 3342 to 3349 (E1 3342 and 3343, E2 3344 and 3345, E3 3346 and 3347, E4
3348 and 3349):

| Slice | After | What | Files (from [gv] section 3) |
|---|---|---|---|
| E1 overlays | v4.1 | the 7 menus (`records-menu`, `horizon-menu`, `horizon-cell`, `status-cell`, `item-controls`, the ask card's More, the panel's More with 3 submenus) onto Menu; the 7 re-declared `data-scenario="task"` on portalled roots removed once v4.1's overlays carry the region's scenario; `undo-toast.tsx` (149 lines) and its modal twin onto the Toaster with Annuler; the capture composer (863 lines) onto Dialog and Combobox; `C` and Ctrl+Z hints onto Kbd | `shell/*menu*`, `projects/*-cell.tsx`, `item-controls`, `today/ask-card`, `panel/detail-panel` (menus only), `undo-toast`, `undo-command`, `capture-*` |
| E2 lists | v4.2 | task row, marks, row groups, all-clear, question card (two versions into one), dev rows, queue rows onto ListRow with the D-65 tick kept; scope switch onto the segmented control; bin sort (a Select in a Dialog) onto display options; filters in the address; show less applied | `rows/*`, `task-tick`, `question-card`, `today/*`, `dev/*`, `lists/*`, `queue-row` |
| E3 records | v4.3 | the detail panel onto Peek (it is the model the design system took); edit title and next step onto the edit model; the panel's `<dl>` onto the dense DescriptionList; activity feed, stream and decision log onto Timeline; `date-picker` users onto DatePicker; the second rail, list switcher, phone bar and records menu onto the rail and `AppShellHeader`; the four Records pages onto the record page | `panel/*`, `item-header`, `activity-*`, `decision-log`, `shell/*`, `records/*` |
| E4 projects and clean-up | v4.2 (v5.0 for a board) | project groups and tables onto DataTable with group rows; status and horizon cells onto cell editors; the literal radii and sizes; the ratchet's ECHELON baseline to zero; `docs/platform/design.md`'s scenario row | `projects/*`, the remaining hot spots |

**What happens to the task scenario (Question 3, my pick a):** D-69 already moved three of D-65's
departures into the base (6 px on what you touch, Geist counts, 44 px rows), and Q2's answer turns its
two-control row into the base ListRow in v4.2. What is left is the scenario's own: the four kinds-of-work
hues (`--task-cat-*`) and their header and tick colours, `TaskCheck`, the brass all-clear tick, the 3 s
hold on a tick (Q3 keeps it for ticks while everything else applies at once with the 8 s Annuler),
the priority channel, the reduced-motion fade, and task rows that the density setting does not reach
(D-65 rule 11, Question 2). So:

- **(a) keep a thin scenario** on the ECHELON layout root, holding only those rules; the rows, menus,
  panel, toast and rail become base v4 parts inside it. Its showcase page and D-65 entry shrink with
  it (the design system's call). My pick: the hues and the tick hold are what make ECHELON fast to
  read and safe to tick; nothing else in GlobalVision needs them.
- (b) retire it: ECHELON becomes plain operations; the hues need a new home (a ratified family) or
  turn into words, and ticks lose the 3 s hold for the 8 s toast.
- (c) widen it to every GlobalVision list: it would fight the base ListRow and the show-less rule.

Under (a), ECHELON's status and horizon cells, today a held change with a 3 s undo, become "apply
now, 8 s Annuler" in E1 (Q3: only ticks keep the hold).

---

## 9. The later passes (v4.1 to v5.0), from the DS-GAP marks

| Wave | Replaces in GlobalVision | Where (counts from [gv]) |
|---|---|---|
| v4.1 overlays | `dropdown-menu` (22 files, 10 More triggers), `popover` (14), `suggest-combobox` (7) and the 9 hand-built comboboxes, `confirm-dialog` (21) and `alert-dialog` (6), `sonner` (42 files, 180 calls) with the 8 s Annuler and "deletes, invoices and money confirm first", the phone Drawer for sheets and pickers, Kbd for the 6 hand-styled `<kbd>`, Dialog and Sheet motion | every area; ECHELON E1 |
| v4.2 lists and tables | `table` users onto DataTable on TanStack Table 9 (roadmap wave 3: the TanStack 8 to 9 move for its 5 files comes here, not in v5.0) (6 implementations: leads, XKEYSCORE, relation, parcels, ECHELON projects, the 21 static), filter bars (8, four ways to remember: one, in the address), chips, saved views, underline Tabs and segmented control (`tabs` 16, `toggle-group` 10), command menu (`command` 10, the Ctrl+K palette), ListRow and show less, Pagination with "Précédent, Page X sur Y, Suivant" on phones (en: "Previous, Page X of Y, Next"), Disclosure (`accordion`, `collapsible`), Progress, Search | leads, SHOP, relation, parcels, XKEYSCORE, SMS search, ECHELON E2 and E4 |
| v4.3 records | Peek for the 9 record containers (lead detail, parcel detail, relation entry and edit, S&S detail, ECHELON panel, sheets), the record page, the dense DescriptionList for the 13 hand-made `<dl>`, the edit model for `committed-input` and the 6 inline-edit models, DatePicker on react-day-picker 10 (roadmap wave 4; `calendar.tsx` and its 2 date pickers that store dates differently, 1 native input; no TimePicker is named, Question 7), Timeline for the 7 feeds, `AppShellHeader` and breadcrumbs, the sidebar rail and NavItem, the 24 px avatar | every area; ECHELON E3 |
| v5.0 consolidate | the remaining Radix items to Base UI (`asChild` to `render` in about 110 files, 185 `data-[state=...]` selectors), Board (SHOP board, ECHELON projects), edit grid (finance cost grids) | everywhere |

Each later pass runs the same way: one slice per area, its `DS-GAP: v4.x` marks as the work list,
before and after shots, the area's specs.

---

## 10. Risks

| Risk | Effect | What to do |
|---|---|---|
| The tag `v4.0.0` does not exist | `package.json` points at a missing tag: `npm ci` fails on the branch, any plain `npm install` fails, the lock stays on v3.8.0 | the install recipe (section 2); merge after the release (Question 5); release-day `npm install`, then the tests again |
| v4.0.0 is not approved | D-69 to D-74 are `PROPOSED`; values can move after Kaleb's browser review | keep every change token-driven; if a value moves, re-pull the registry files and re-run the shots; the codemod's rules are names, not values |
| `text-sm` turns 13 px everywhere | 941 lines get smaller text: tighter, possibly a line where a label wrapped | intended by D-69; the shots at 1280 and 375 are checked for clipped labels |
| Sub-12px text grows to 12 px | 210 spots in dense leads, finance and map screens may overflow | per-area review of the tier A diff with the shots; a `design-ok` only with a reason |
| `--touch-target-min` is 32 on a mouse | rows and targets sized by it (193 lines in 96 files) shrink from 44 to 32 on a desk | tier B rule: a row takes `--row-height` |
| Muted fills vanish in a card in the panel (approval open issue 1) and the dark collisions (roadmap 2.1) | `bg-muted` group rows, table footers and wells inside Cards in panes disappear in operations light; a well in a dark card disappears | a look-out in every area's shots; report each to the design system session, do not patch locally |
| A sticky header on the bare canvas shows a white strip (open issue 3) | leads and relation tables outside a Card | check in S6a and S7a shots; report |
| Hand merges lose a GlobalVision fix | `tabs` phone scroll, `dialog` motion, `tooltip` provider, `field`'s extra exports, `checkbox` box | merge list per file in section 5; each slice's notes name what was kept |
| `CardDescription` becomes a `<p>` | a `<div>` child inside it is invalid HTML and a hydration error | avoided: `card` is merged and keeps the `<div>` (S2a); ask the design system to take it |
| v4 Button drops the icon sizing | every lucide icon without a `size-` class inside a Button draws at 24 px | `button` is merged and keeps `[&_svg:not([class*='size-'])]:size-4` (S2a); ask the design system to take it |
| `buttonVariants` changes shape (an object of colour classes, no base classes) | `calendar.tsx` and `alert-dialog.tsx` fail to type-check, and a one-line fix that only indexes the object draws them with no layout or focus outline | fixed in S2a, same slice as `button` (section 5) |
| Old theme key in tests | the 5 specs that write `localStorage["theme"]` and `shop-sign-in`'s theme menu test break, or pass in the wrong theme | fixed in S1b (section 4); `shop-clients.spec.ts` after the wave 4 merge |
| lucide-react 0.542 to 1.91 | a removed or renamed icon fails the build; a few icons move by a pixel | checked at review: all 226 icon names GlobalVision imports exist in 1.91.0, none is a brand icon; `npm run build` confirms; shots catch the second |
| Next 16's `<head>` and inline script | a wrong placement flashes the other theme or warns at hydration | read `node_modules/next/dist/docs/` first; the cookie also renders the attributes server-side |
| Two `useAppearance` calls | a same-tab change not heard by the Toaster; two writers on `<html>` | one provider (section 4) |
| A long branch beside SHOP OS work | conflicts in `components/shop` and the dictionaries if the main account keeps shipping screens | the order in section 3, the avoid list, the idempotent codemod and the ratchet; rebase checkpoints before S4a, before S6a (`pipeline-help.tsx`) and before the merge |
| Playwright on a second port | `playwright.config.ts`'s comment records loopback to a second port hanging in an older setup | wave 4's `PLAYWRIGHT_PORT` runs on 3301 in `sow4-screens` (`_coord/main-account.md`); if it hangs, stop and report, never fall back to 3000 |
| Two Next servers in one worktree | the second `next dev` exits on `.next/dev/lock`, or an orphan from a killed Playwright run holds the port | one server per worktree at a time, stopped by process tree (section 2) |
| Shots on a neutralized backend | most data screens shoot empty, so the visual evidence is thin there | reuse the specs' mocks and fixtures; list each empty screen; Kaleb's browser pass covers the rest |
| `.rush-row` `!important` borders | rush rows may draw double lines with the new cell lines | checked in S1a and S6a shots |
| The v4 checker grows | 0 findings today; edits may meet `spacing-role` (ban 33) or a new rule | each slice runs it on the whole roots |
| Radix and Base UI together from v4.1, about 40 KB more for six widgets (roadmap 3.3) | later passes | measured by the design system; the GlobalVision Android app (TWA) is the phone to check |

---

## 11. Questions for Kaleb

Each with options and my pick. None blocks S0a to S3.

1. **Where is your Appearance choice kept?**
   (a) This browser only (the design system's default). (b) This browser plus a cookie the server
   reads, so the first paint is right and nothing flickers; per device. (c) Your account, in the
   NocoDB config store, so it follows you to every device (a read on each visit).
   **Pick: (b).** Fast and simple for two owners; (c) can come later without changing the screen.
2. **Should Compacte reach ECHELON's task rows?**
   (a) No: D-65 as written, task rows stay 44 px whatever the setting. (b) Yes: ECHELON follows the
   app-wide setting like every other list.
   **Pick: (a).** A list ticked all day keeps its larger rows; the rest of GlobalVision follows the
   setting. Say (b) if "not per page" should hold for ECHELON too.
3. **What happens to ECHELON's task scenario after its rebuild?** (section 8)
   (a) Keep it thin: the work-kind colours, the tick and its 3 s hold, priority, the reduced-motion
   fade. (b) Retire it. (c) Widen it to every list.
   **Pick: (a).**
4. **When does the GlobalVision migration start?**
   (a) After SHOP OS wave 4 merges into `main`. (b) Start S0a to S2b now, the rest after the merge.
   They still meet wave 4 in three files (`docs/testing.md`, `playwright.config.ts` for
   `PLAYWRIGHT_PORT`, `e2e/authed/shop-clients.spec.ts`), so they run with the untracked wrapper and
   leave those three for a catch-up step after the merge (section 3). (c) On top of `shop-os-wave-4`
   (no: it ties the two together).
   **Pick: (a).** It is what the two sessions agreed in `_coord`; (b) only if wave 4 runs late and
   v4.0.0 is released before it lands.
5. **How does the migration reach `main`?**
   (a) One merge after S8b, once v4.0.0 is approved and released, so `main` never shows half-migrated
   areas and never pins a missing tag (`_coord/README.md` rule 2, DESIGN.md "a product must not adopt
   it" before approval; section 2).
   (b) Merge after S3 (every screen on the new look through the tokens and the API), then one merge
   per area.
   **Pick: (a).** A hand-built bordered box beside a borderless card looks unfinished; (b) if the
   branch has to stay short because SHOP OS keeps shipping screens.
6. **When does "show less" change the list rows?**
   (a) In the v4.2 and v4.3 passes, when the list row, filter chips and the side panel exist; this
   pass only writes each list's inventory. (b) Now, moving details into the detail dialogs and pages
   that exist today.
   **Pick: (a).** Removing details before the panel exists hides them.
7. **Which time picker replaces `components/ui/time-picker.tsx`?** The roadmap names DatePicker
   (v4.3) and no TimePicker. (a) Ask the design system to add a time field to v4.3. (b) Keep the local
   one for good, retokened. (c) A native `<input type="time">`.
   **Pick: (a).** Two screens use it today; the design system decides whether it is a part.
8. **Should the design system take GlobalVision's Button and Card fixes?** v4's Button has no icon
   sizing and its `CardDescription` is a `<p>`; GlobalVision keeps both locally (section 5).
   (a) Yes, in v4.0.0 before the release, so GlobalVision's `button.tsx` and `card.tsx` become plain
   pulls. (b) Later, in v4.1. (c) No, GlobalVision keeps its merges.
   **Pick: (a).** It removes two hand merges every product would otherwise repeat.
9. **May GlobalVision use the design system's `NativeSelect`?** Its `AGENTS.md` rule 2 bans native
   selects; D-43 (approved) allows the dressed `NativeSelect` in `components/ui` for long lists, dense
   grids and phones. (a) Yes: reword rule 2 for the D-43 cases. (b) No: keep the Radix `Select`
   everywhere and skip `native-select`.
   **Pick: (a).** It is the approved design system rule, and on phones the platform picker is easier
   to use for a long list.

---

## 12. Defaults taken in this plan

- Branch `feat/ds-v4-reskin`, worktree `.worktrees/ds-v4`, ports 3320 to 3349 as listed.
- Registry files pulled from the installed pack's `public/r` by a script, not by `shadcn add` (no
  network, no namespace pointing at a missing tag, no dependency overwrite).
- Playwright on a slice port through wave 4's `PLAYWRIGHT_PORT`; the untracked wrapper only before
  the merge.
- `button` and `card` are merges, not pulls; `alert-dialog` uses `asChild` around `Button`.
- `showCloseButton` stays on the merged Dialog until its 2 callers move, in v4.1.
- The six biggest slices are split in two (`a` then `b`), sharing their ports.
- Theme storage key `ud-appearance` (the hook's default) with a one-time copy of the old
  `localStorage["theme"]`; theme switching keeps `next-themes`' no-transition moment.
- The settings dialog keeps its locked Design Profile control; only its outdated sentence changes.
- Badge `outline` becomes the default tag, not `solid`.
- `avatar.tsx` renamed `image-avatar.tsx` in S7b to free the name.
- `chart.tsx` (unused) left in place.
- 10 px and 11 px text become 12 px; 13 px literals become `text-sm`.
- Phone pagination in English reads "Previous, Page X of Y, Next" beside the French "Précédent, Page X
  sur Y, Suivant" (GlobalVision is bilingual), applied in v4.2.

---

## 13. How to check this plan

- The audit and the counts: `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/migrate-1/ds-v4.0/docs/research/2026-12-components/consumers-globalvision.md`;
  re-run any count with ripgrep from `C:/Users/Kaleb/WEBDEV/globalvision`, for example
  `rg -c -t tsx --type-add 'tsx:*.tsx' 'text-\[(9|10|11)(\.5)?px\]' app components`.
- The v4 checker, read only:
  `cd C:/Users/Kaleb/WEBDEV/globalvision && node C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/migrate-1/ds-v4.0/bin/udesign-check.mjs app components lib hooks`
  (today: `0 finding(s) in 908 file(s)`).
- `shop-os-wave-4`'s footprint: `git -C C:/Users/Kaleb/WEBDEV/globalvision --no-optional-locks diff --name-only main...shop-os-wave-4`,
  and the screens branch: `... diff --name-only main...shop-os-wave-4-screens` (adds
  `playwright.config.ts` and `components/leads/pipeline-help.tsx`).
- The lucide check: every name imported from `lucide-react` in `app components lib hooks` against
  the `lucide-react@1.91.0` exports (226 names, 0 missing at review).
- Registry items and their dependencies:
  `C:/Users/Kaleb/AppData/Local/Temp/claude/s/941062289379/scratchpad/migrate-1/ds-v4.0/public/r/<item>.json`.

## 14. Not verified

- Nothing was run in a browser and no GlobalVision test ran (read-only task): the test counts and
  shots in this plan are what the slices will produce, not results.
- Counts are single-line ripgrep; multi-line JSX is missed. The hand-built box count is [gv]'s and the
  roughest.
- Whether `npm install --no-save <tgz>` leaves a missing-tag pin alone was not tried; section 2 gives
  the fallback.
- Whether every `CardDescription` holds only phrasing content was not read; moot now that `card` is
  merged and keeps the `<div>` (`card.tsx:52-53` records block children).
- The `<head>` script placement in Next 16 was not checked against `node_modules/next/dist/docs/`.
- The main account's wave 4 screens (slices 10 to 14) do not exist yet; their file list is from
  `_coord/main-account.md`.
- Review (2026-12-12): the slice line counts in section 7 are `wc -l` over each folder's `.ts` and
  `.tsx`, route files included; the time each slice takes is an estimate. Whether wave 4 merges
  `d3e61b8f` (`PLAYWRIGHT_PORT`) with the rest of `shop-os-wave-4-screens` was not confirmed.
