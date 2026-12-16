# UDesign design system

1. Every input: a visible change within 100ms, before any network call returns.
2. Every interactive element has a pressed state.
3. An async control shows its own pending: `<Button pending>`.
4. Motion: `--motion-*` roles, never raw values.
5. One accent-filled control per screen. None on a repeated row, card, or item.
6. Presented to someone: `presentation` in `PageCanvas`. Operated by someone: `operations` in `AppShell`.

Build to these. Audit against them. The sections below make each one exact. They bind by default:
the system is a base that grows by scenario, see "Scenarios and changing the system".

## Development work: ECHELON

- **Development work** (code, research, systems, decisions) is tracked in ECHELON through the Ask UDesign tools: `echelon_start` begins a session, one `echelon_log` ends it, and `echelon_ask` puts a question to Kaleb or Jules. Rules: [`udesign-docs/platform/echelon.md@v0.14.0`](https://github.com/7KMANN/udesign-docs/blob/v0.14.0/platform/echelon.md).
- **Code tickets** stay in this repository's GitHub Issues; each issue names its ECHELON item (`ECHELON: ECH-###` in the body) and each pull request cites it (`Refs ECH-###`).

## The rules, exactly

**1. Feedback floor.** There is no opt-out. The full feedback model
(four layers, response-time budget) is owned by `udesign-docs`, linked below.

**2. Press.** A CSS `:active` treatment using `--interactive-pressed` or `--motion-press-scale`,
on an element a keyboard can reach, with a `:focus-visible` ring (never `:focus`). A clickable card
or list item is `Pressable`, never a `div` with `onClick`. A row that holds controls is a `ListRow`:
its title is the one press, stretched over the row; its controls sit on top and work in place (D-86,
proposed). A `TableRow` has no press state.
To put a link or another element into any registry part, or a `Button` into an overlay's trigger,
pass it through `render` (`<Button render={<a href="/devis" />}>Voir</Button>`): every registry part
is on Base UI since v5.0.0 and none takes `asChild` (D-109, proposed; `scripts/codemod-v5.mjs`
converts v4 code). The `render` element stays childless: its own children would replace the part's
icon, spinner or count. The Button keeps its own press (D-76). `Picker` draws its own trigger
(`trigger` prop); `ComboboxInput`'s `render` takes an `Input`.

**3. Pending.** `Button`'s `pending` prop sets `aria-busy` and `aria-disabled="true"`, not
`disabled`, so focus stays on it; it ignores clicks, Enter, Space and form submit until it settles,
and keeps its width (D-73, proposed). The control that was clicked is the one that shows the wait.

**4. Motion.** Select a duration by intent: `instant`, `fast`, `standard`, `emphasis`, `slow`.
`slow` (350ms) is the interaction ceiling. Never `duration-200`, never a literal `cubic-bezier`.
Shipped values: [`docs/motion-contract.md`](docs/motion-contract.md).

**5. Accent.** "Accent-filled" means `Button` with `variant="default"`, which is also what a
`Button` with no variant renders. Count them per screen.
- A modal or side panel gets its own one.
- A control repeated per card or list item is `secondary`; in a dense toolbar or table row it is
  `ghost`. However important it feels in isolation.
- `presentation` may spend one accent-filled control per viewport.
- By default, in `operations` the accent never appears in chrome, navigation, or any repeated
  block. It marks the one action that commits work. An approved scenario may set its own budget for
  its surface.
- Density is a separate axis. A dense, busy `operations` screen is correct, and it still spends one
  accent.
- Call it **the accent** in code, class names, and copy. Never by a colour name.

**6. Profile.** Ask one question: is this screen presented to someone, or operated by someone?
- `presentation`: marketing, proposals, client portals, presentation-led screens.
- `operations`: production, scheduling, accounting, administration, internal operational tools.
- One profile per document, set once on the root (`<html data-design="operations">`), never
  nested, never switched at runtime. Only a review or documentation surface that exists to show
  both profiles may switch.
- Build the page in its shell: a `presentation` screen in `PageCanvas` (sections, centered column),
  an `operations` screen in `AppShell` (sidebar, toolbar, panes). Both are in `core`.
- Static HTML: link `dist/tokens.css` and compose from its component classes, `ud-` plus the
  component's name with a variant appended (`ud-app-shell`, `ud-pressable`, `ud-btn-secondary`).
  The list and usage notes open the component block in that file.
- Mark every figure: `TableCell numeric`, or `--font-numeric` with `--font-numeric-variant`.
  Title and heading sizes come from `--text-*`.
- A screen that is genuinely both: ask the owner. Do not mix profiles. A surface that needs
  different color, density or emphasis inside one profile is a scenario, below.
- `brand` and `functional` were removed in v3 and select nothing; `udesign-check` flags them.

## Scenarios and changing the system

The six rules are not a complete map; the system is a base that grows, and it accepts upgrades for
new scenarios and designs. The profile is the theme and always governs. Below it, a **scenario**
adapts color, density and emphasis for one kind of surface, because a list someone ticks through
fifty times a day needs different things from a settings page or a notification manager. Applying
the nearest rule literally to a kind of surface with no scenario is how a task tracker ends up
styled like a settings panel.

- No approved scenario and no example in `examples/` for what you are building: propose a scenario.
  Do not apply the nearest rule literally and do not improvise a local style.
- A scenario may change color assignment, density, emphasis budget and reaction size, and any
  default rule its decision names as a departure, inside the scenario only. It may not change the
  profile or its shell, accessibility, the `--motion-*` roles and the intensity cap, or the bans,
  and its color is tokens only. A token the scenario lacks is added through the path below.
- Approved scenarios are listed in `DESIGN.md` "Scenarios", each with its rules. Until one is
  listed it lives in the showcase only, and a product must not adopt it. A region opts in with
  `data-scenario="<name>"` on its root; `data-design` stays on `<html>`.
- Ratified: the task tool (D-65), `data-scenario="task"`, with its tick `@udesign/task-check`.
- Ratified: print (D-66), client PDFs drawn by the Python kit `udprint` (`print/`, released in
  `dist/print/udprint/`), not a `data-scenario` region: a PDF has no DOM.
- Any new scenario, token, variant or rule change is built first as a showcase page, shown to
  Kaleb in a browser in both themes and at 375px, and approved by him there. A written description
  is not approval. Only then is it recorded as `APPROVED D-nn` and released. How: `DESIGN.md`
  "Scenarios".
- Every release that changes what people see ships `approvals/<release-id>.json`, and Kaleb
  approves it in the showcase at `?approve=<id>` (D-114, proposed): [`approvals/README.md`](approvals/README.md).

## Auditing ("fix drifted stuff")

Start with the checker, from the consumer's root: `npx udesign-check <paths>` where this package is
installed, `npx --yes github:7KMANN/udesign-design-system#<tag> <paths>` where it is not. Each line
it prints is a finding. It is the floor of the audit: the bans it does not cover are listed in
[`docs/checker-rules.md`](docs/checker-rules.md), and you audit those by reading.

Every finding names its rule: a number from `DESIGN.md` "Banned design patterns", or one of the six
rules above, plus the file and line. A pattern no written rule covers is not a finding.
`dist/tokens.css` is the truth for token names and values; a document that disagrees with it is the
drift, not the code.

## Read next

1. [`DESIGN.md`](DESIGN.md): "Scenarios", "Emphasis and hierarchy", "Interaction states", "Motion",
   "Components", "Banned design patterns". The rest is reference.
2. Building a screen: start from [`examples/`](examples/), one reference screen per profile, one
   static-HTML page, and one per ratified scenario. Copy the part you need; each restraint rule is
   a comment on the control it governs.
3. Any change to an interactive element (a button, form, link, row, tab, dialog, filter, upload, or
   navigation item) loads the `interface-responsiveness` skill first, every time. One button
   counts. Source: [`skills/interface-responsiveness/SKILL.md`](https://github.com/7KMANN/udesign-docs/blob/v0.9.0/skills/interface-responsiveness/SKILL.md).

## Owned by `udesign-docs`, not here

Version-independent canon. Link at a tag; the latest is listed by `git -C udesign-docs tag`.

- The feedback model: [`standards/design/udesign-contract.md`](https://github.com/7KMANN/udesign-docs/blob/v0.9.0/standards/design/udesign-contract.md), section "Feedback".
- Voice in interface copy and the visual tone: [`business/udesign-ground-truth.md`](https://github.com/7KMANN/udesign-docs/blob/v0.9.0/business/udesign-ground-truth.md), §5. Interface copy follows it verbatim.

## Changing this repository

- A change to tokens, a variant, a scenario or a rule starts as a showcase page and needs
  Kaleb's visual approval before it is recorded or released (see above).
- `npm test` stays green. `npm run validate` runs the full pipeline before a release.
- After editing anything under `registry/new-york/ui/`, run `npm run build:registry`; the registry
  test fails on stale `public/r/` output. Never hand-edit `dist/` or `public/r/`.
- A script that fails on formatting rather than logic: [`docs/TOOLING-PITFALLS.md`](docs/TOOLING-PITFALLS.md).
- The design system has more authority than a product's own rules: a product rule that conflicts
  with an approved rule here is revised to match. A tool's own quirk may stay as a contained
  deviation, one file or one class, marked `DS-GAP: <what> (<why>)` at the spot and listed in its
  docs, until the design system covers it (DESIGN.md "Authority", D-106 proposed).
