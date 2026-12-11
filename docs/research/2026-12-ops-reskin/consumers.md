# UDesign tools: which use (or should use) the operations profile

The design system is at v3.9.0. Every tool sits on a different copy of it. GlobalVision is on v3.8.0, Boutique on v3.7.1, UDesign Pages copies v3.6.0, and Shop Floor inlines v3.9.0. The status page admin, the Parquet workbench, the Invoice Ninja portal and the FMHY reader are on v1.x "functional" copies, and `functional` was removed in v3.

One fact matters for "round the corners a bit": the v1 functional radii were **2px / 3px / 4px**. They are still live in those v1 copies, for example `udesign-downpage/node_modules/udesign-design-system/dist/tokens-functional.css`. v3 operations is 0px (`udesign-design-system/dist/tokens.css:270-272`), and the task scenario is 6px (`dist/tokens.css:601`, `--task-radius`).

## Map

| Tool | Path | Stack | Profile today | DS pin | Divergence | Screens / size | Notes |
|---|---|---|---|---|---|---|---|
| GlobalVision | `globalvision/` | Next 16, React 19, Tailwind 4, shadcn new-york | `operations` on `<html>` (`app/[lang]/layout.tsx:82`, plus `data-game="on"`); ECHELON is `data-scenario="task"` | `#v3.8.0` (`package.json:124`, `components.json` @udesign registry) | Low on tokens, medium on density | 55 `page.tsx`; about 30k TSX lines in `app/`, about 70k in `components/` | `globals.css` sends every `rounded-*` to the DS radius roles, so a token change reaches all of it. Hardcoded density is spread across the screens. |
| Boutique, organizer + staff | `udesign-boutique/operations.html`, `src/app/operations/` | Vite 8, React 19.3, Tailwind 4, Cloudflare Worker | `operations` (`operations.html`), `AppShell` (`operations/Shell.tsx`) | `#v3.7.1` (`package.json:45`) | Low | 34 TSX (organizer 18 files / 4.3k lines, staff 16 / 2.4k); 166 hardcoded size values | Styles import only `tokens.css`. |
| Boutique, participant | `udesign-boutique/participant.html`, `src/app/participant/` | same | `presentation`, `PageCanvas` | `#v3.7.1` | Low | 25 TSX / 3.6k lines | Client-facing. Stays presentation. |
| UDesign Pages Admin Console (incl. Selection hub tab) | `udesignpages/public/f613d8ca-2383-47e6-9458-ff3ce0453840/index.html` | Static HTML | `operations` | copy `public/design-system/v3.6.0/tokens.css` | **High** | 1 page, 1,116 lines, 647 of them local CSS | Hardcoded radii 4/6/8/10/16px, 5 box-shadows, its own sidebar (not `ud-app-shell`), Google Fonts Montserrat |
| Selection Runner | `udesignpages/public/4b9e2a1c-7d5f-4a8e-9b3c-1e2f4a5b6c7d/index.html` | Static HTML + `public/selection/engine.js` | `operations` | copy v3.6.0 | **High** | 1 page, 1,520 lines, 791 local CSS | 27 hardcoded radii (5 to 16px, pills), 8 shadows, Montserrat headings. Has a "Client Mode" (see note 3). |
| Font catalog admin | `udesignpages/public/f613d8ca-.../admin/019d0d36-801e-77a9-b192-0bdee8e94a10.html` | Static HTML | `operations` | copy v3.6.0 | Medium | 1 page, 1,583 lines, 586 local CSS | Uses `ud-btn`, `ud-input`, `ud-badge` and `var(--radius*)`. |
| Order forms "Bon de Commande" (Lights On, Moonless Drop 5) | `udesignpages/public/5417491f-.../`, `621534a5-.../` | Static HTML | `data-design="functional"` (dead value) | copy `v3.6.0/tokens-functional.css` | Medium | 2 pages | Client-facing order forms. New group shops are now Boutiques (`udesignpages/agents.md` §5), so these are candidates to retire. |
| Shop Floor | Claude artifact `65108b3e-7731-4163-b53c-a82364d3a667`, https://claude.ai/artifact/DUqMSQHVTCCjubcou8qQb8 | Single HTML artifact (+ `AGENTS.md`) | **`presentation`**, set by script on the root | DS v3.9.0 `tokens.css` inlined | High (wrong profile) | 3,009 lines | Kaleb's other account owns it; this account is an invited editor. Its description: jobs, supplies to order, replies, and the press operator screen. Google Fonts. |
| Parquet Intelligence Workbench | `C:/Users/Kaleb/UDesign/UDesign Files - MAIN FILES/ARCHIVES/SLOW_ARCHIVES/CODE/OUTILS/ParquetManagement/` | Python (Rich terminal wizard) that writes one offline HTML report (ECharts 6.1, fflate) | `data-design="functional"` (`parquet_tool/workbench.py:191`) | embedded "UDesign Functional v1.5.0" (`parquet_tool/assets/tokens-functional.css`, radius 2/3/4px) | Medium | 1 report template; about 72 lines CSS (`workbench_css.py`), 173 lines JS | **Not in git.** Still in use: newest report `report/as_colour_2026-12-10_to_2026-12-11_…html`. Snapshot source `U:\XKEYLOCAL`. |
| Status page admin | `udesign-downpage/admin.html`, `src/components/AdminDashboard.tsx` | Vite 5, React 18, Tailwind 3, CF Worker | none set; the v1 functional sheet applies at `:root` | `v1.3.1` tarball (`package.json:20`) | **High** | Admin 1,039 lines; `src/index.css` 964 lines | `tailwind.config.js` has its own palette (`text #1f2733`, `ok #2f9d66`, …) and its own shadows. |
| Status page, public | `udesign-downpage/index.html`, `src/pages/StatusPage.tsx` | same | none | v1.3.1 | High | 362 lines | Public: belongs in presentation. |
| XKEYSCORE local UI | `XKEYLOCAL/ui/` | Next 16.2, Tailwind 4 | none | none | **Total** (create-next-app defaults, gray/slate, Arial) | 5 pages, about 700 lines (analyser, settings, writer-prompt, writer-test) | GlobalVision already has `app/[lang]/xkeyscore/` (4 pages). |
| Gatts viewer | `TOOLS/gatts-viewer/` | Static HTML + Tailwind CDN | none (`bg-slate-900` dark) | none | Total | 1 page, about 1.1k lines | Internal wholesale stock and price viewer. |
| Invoice Ninja client portal | `udesign-customizations/invoiceninja/Portal Customisation/custom.css` | CSS pasted into Invoice Ninja + blade templates | functional v1 values (`--ud-radius` 2/3/4) | reference copy v1.3.1 under `reference/udesign-design-system/` | Medium | 581 lines CSS | A client portal, which the rule assigns to `presentation`. Wrong profile today. Not part of the operations migration. |
| UDesign website | `udesign-website/` | Next 15, Tailwind 4 | none | none | Total (shadcn slate oklch, radius 0.625rem) | marketing | Presentation only. Out of scope here. |
| ud-scope | `ud-scope/` | Python FastAPI + CLI/TUI | n/a | n/a | n/a | no web UI | Its UI is GlobalVision `maintenance/udscope-sync`. |
| udesign-docs | `udesign-docs/` | docs; plugin desk panel is terminal-drawn | n/a | n/a | n/a | n/a | Has a canonical doc to update: `standards/design/globalvision-functional-profile.md` |
| Personal, out of scope | `PILOTHOUSE/frontend` (Vite, its own green palette), `UDESIGNxFMHY` (v1 functional tokens copy), `threadnet-viewer` (PyQt6, hardcoded QSS), `TOOLS/claude-usage`, `ebl_viewer`, `embroiderydownloader`, `telegram_media_downloader` (NiceGUI), `spicetify-lucid`, `maptoposter/ui`, `couchetot` (client demo, Next 16), `SANDBOX`, `auth` (state files only) | various | none | none | n/a | n/a | No DS consumer. FMHY only copied the old tokens. |

## Notes per tool

**1. GlobalVision**
- **Operations surfaces** (pages / TSX files / lines):
  - communications (leads, leads settings, leads stats, SMS, SMS devtools): 6 / 17 / 5.9k, plus `components/leads` 39 files, 9.6k
  - echelon: 12 / 27 / 0.3k, plus `components/echelon` 61 files, 7.5k
  - finance (accounting x4, production cost calculator + extra): 7 / 36 / 15.2k, plus `components/production-cost` 18 files, 4.9k, and `components/finance` 1.7k
  - shop (SHOP OS: projects, clients, research, exceptions, merges, settings): 9 / 18 / 0.9k, plus `components/shop` 59 files, 13.5k
  - maintenance: 5 / 10 / 4.7k
  - relation: 2 / 4 / 1.4k, plus `components/relation` 14 files, 5.8k
  - tools (parcels, chromafind, metadata cleaner, android app): 5 / 11 / 1.1k, plus `components/parcels` 4.1k
  - xkeyscore: 4 pages, plus `components/ss-activewear` 1.5k
  - ressources/notes: 2 pages
  - home, changelog, login, `[section]`
  - Shell: `components/app-sidebar.tsx`, `app-toolbar.tsx`, `section-page.tsx`, and `components/ui/` (55 files, 5.9k lines)
- **Already scenario-marked:** `app/[lang]/echelon/layout.tsx:26` (`data-scenario="task"`). Also `components/echelon/panel/detail-panel.tsx:170,486`, `shell/echelon-phone-bar.tsx:33`, `undo-toast.tsx:96`, and `components/ui/task-check.tsx`. ECHELON also hardcodes `rounded-[2px]`, `rounded-[3px]` and `rounded-[4px]` (`capture-line.tsx:156`, `progress-bar.tsx:24`, `status-cell.tsx:30,86`, `ask-card.tsx:97`).
- **Hardcoded density** (`text-[…]`, `h-[…]`, `px-[…]` and similar; then `text-xs` or sub-12px text):

  | Area | Hardcoded sizes | Small text |
  |---|---|---|
  | `app/` | 479 | 511 |
  | echelon | 478 | 62 |
  | leads | 287 | 177 |
  | shop | 241 | 96 |
  | `ui` | 191 | 25 |
  | production-cost | 97 | 96 |
  | relation | 82 | 41 |
  | parcels | 64 | 50 |

  A token change will not reach these.

**2. Boutique.** The spec splits the app in two (`docs/superpowers/specs/2026-10-20-boutique-design.md` §5.2; `vite.config.ts:8-20`):
- **Participant** (`participant.html`, `src/app/participant/`): presentation.
- **Organizer** (`src/app/operations/organizer/`, the client's own group coordinator) and **staff console** (`src/app/operations/staff/`, UDesign): operations.

The organizer is an outside user working on an operations screen, so a softer operations profile helps there most. `components/ui/` holds 32 registry copies; they need a refresh when the pin moves.

**3. UDesign Pages.**
- The Admin Console's Selection System tab and the Runner are both set to `operations`, but they are pre-v3 layouts with the v3.6.0 tokens laid underneath.
- The Runner has a "Client Mode" toggle (`udesignpages/agents.md`, Selection System section). Showing it to clients on the operations profile breaks "one profile per document". That is a question for Kaleb.
- 10 more pages are client-facing presentation catalogues on v3.6.0. The older pages and the root `index.html` still link the v1.5 `design-system/udesign-tokens.css`.

**4. Shop Floor.** It is not in any repo: it is a Claude artifact, found by title. The code comment in it says presentation was "the owner's call". By the profile question ("operated by someone") it is an operations screen, and possibly needs a shop-floor or kiosk scenario: large touch targets at the press, like ECHELON's task scenario. Editing it goes through the artifact tools, as invited editor, or from Kaleb's other account.

**5. Parquet tool.** This is the "Parquet Intelligence Workbench", ECHELON ECH-030. LOOP-074 already flags that it overlaps XKEYSCORE and is not in git (`udesign-docs/research/echelon/2026-10-21-code-inventory.csv`). Its look: a Rich terminal UI (theme `udesign`, set in `parquet_tool.toml`) plus a self-contained HTML report on v1.5 functional tokens with a little local CSS. It already uses `--touch-target-min`, `--interactive-*` and `--font-data`.

**6. Status page.** It is the only tool still on the v1 npm tarball and Tailwind 3 with its own palette. It already has two HTML entries, so the public page can go presentation and the admin can go operations.

## Migration effort

| Tool | Size | Why |
|---|---|---|
| GlobalVision | **L** | Corners, colours and surface padding follow automatically from a token change, because `globals.css` sends radius and colour through the DS. The work is density: about 1,900 hardcoded sizes and about 1,060 small-text spots across 55 pages, plus deciding whether ECHELON's task scenario becomes the new operations default or is retired. Order: shell and `components/ui`, then SHOP OS and finance, then leads, relation, parcels, maintenance. |
| Boutique (organizer + staff) | **S-M** | Tokens only, AppShell already in use. Move the pin from v3.7.1, refresh 32 registry copies, review 166 hardcoded sizes in 34 files. Participant does not change. |
| UDesign Pages admin (console, runner, font admin) | **M** | About 2,000 lines of local CSS across 3 static pages. Hardcoded radii and shadows; the console does not use `ud-app-shell`. Needs a new `public/design-system/vX/` copy and the matching `_headers` rule. Check the Runner's Client Mode first (`engine.js` has broken consumers twice before). |
| Order forms (2 pages) | **S** | Retire them, or move them to presentation. The value `functional` selects nothing in v3. |
| Shop Floor artifact | **M-L** | 3,009 lines in one file. Change the profile, then decide on a floor scenario. That scenario needs a showcase page and Kaleb's visual approval (a D-nn decision) before it can be used. |
| Parquet workbench | **S** (+ moving it into git) | Swap one embedded tokens file, change `data-design`, adjust about 72 lines of CSS, regenerate. Not in git: do that first. |
| Status page admin | **M** | Move from v1.3.1 to the current tag. Drop the Tailwind 3 palette and the 964-line `index.css`, rework the 1,039-line dashboard, give each HTML entry its own profile. |
| XKEYSCORE local UI | **S** (or fold into GlobalVision) | 5 small pages with no DS. Rebuilding them in AppShell is quick, or GlobalVision `/xkeyscore` can absorb them. |
| Gatts viewer | **S** (optional) | One static page on the Tailwind CDN. Re-skin with `tokens.css` and `ud-` classes, or fold into XKEYSCORE. |
| Invoice Ninja portal | n/a for operations | Flagged only: a client portal styled with operations v1 values. A separate presentation task. |
| udesign-docs | **S** | Update `standards/design/globalvision-functional-profile.md` and any profile wording once the new operations profile is ratified. |
| Website, personal tools, ud-scope | none | Not operations consumers. |