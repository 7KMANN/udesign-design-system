# The approval tool: design (short)

Date: 2026-12-15. Item: ECH-527. Approved by Kaleb 2026-12-15 ("yes build it this way").

## Intent

Kaleb approves design system changes in the browser. Until now each release came with a long
markdown list (`docs/research/2026-12-components/wave-N-approval.md`) full of links. He asked for
"a simple tool for this type of stuff", "the default for the design system updates", "live on the
showcase", that "visually show[s] whatever needs approval using frames", with "a very easy to
understand workflow", "for the design system as a whole not just this reskin". Then: "always use
recommended for easy clicking usually thats the one we pick so save time and make it mobile friendly
for on the go".

## Goals

- One item at a time, shown live in frames (light, dark, phone), one plain sentence on what changed.
- Approve, Needs a change (with a note), Later. Questions: options with the Recommended one
  preselected and first, so one tap accepts it.
- Fast paths: "Approve with recommended" on a question is one tap; a group of items can be approved
  in one tap ("Approve this group"); keyboard A, N, L, arrows on a desk.
- Works on a phone (375 px, touch, thumb reach): the primary buttons sit at the bottom of the screen,
  frames show one at a time with a Light / Dark / Phone switch, nothing scrolls sideways.
- Every click saves at once into the repo, so the lead (Claude) can apply it to the records.
- The default for every future design system release: one approvals file per release.

## Non-goals and anti-goals

- No accounts, no server beyond the showcase's dev server. No database.
- It never writes DECISIONS.md itself: the lead reads the answers and writes APPROVED with Kaleb's
  words. The tool only records what he clicked and typed.
- It must not change any existing page, chrome or screenshot baseline of the showcase.

## Approaches considered

1. A page inside the showcase, data in a JSON file per release, answers saved by a dev server
   endpoint into the repo. **Chosen**: it reuses the showcase's frames (`DeviceFrame`, `?embed=1`),
   works from the phone over the network, and leaves a durable record in git.
2. A static HTML page that exports answers as text to paste back: no live saving, more steps.
3. ECHELON questions (echelon_ask): good for single decisions, but no frames and slow for 150 items.

## The design

### Files

- `approvals/<release-id>.json`: what needs approval (written by whoever builds the release; the wave
  scripts' verify step writes it from now on). Images for it in `approvals/<release-id>/`.
- `approvals/<release-id>.answers.json`: what Kaleb answered. Written only by the tool.
- `approvals/README.md`: the format and the workflow, for any future agent.
- `approvals/index.json` is not needed: the server lists `approvals/*.json` (not `*.answers.json`).

### The approvals file (TypeScript type `ApprovalSet` in `showcase/src/approvals/types.ts`)

```json
{
  "id": "wave-4",
  "title": "Wave 4: Records",
  "version": "v4.3.0",
  "created": "2026-12-15",
  "source": "docs/research/2026-12-components/wave-4-approval.md",
  "intro": "One or two plain sentences: what this release is.",
  "groups": [{ "id": "peek", "title": "The side panel and the lists" }],
  "items": [
    {
      "id": "w4-peek-open",
      "group": "peek",
      "kind": "change",
      "title": "The side panel opens beside the job queue",
      "what": "Click a row: its details open on the right. J and K move, Escape closes.",
      "try": "Click a row, then press J.",
      "records": ["D-96", "Δ-192"],
      "page": "?page=ops-queue&design=operations",
      "views": ["light", "dark", "phone"],
      "images": [{ "src": "wave-4/peek-before.png", "label": "Before" }]
    },
    {
      "id": "w4-q116",
      "group": "questions",
      "kind": "question",
      "title": "A clock beside \"Bientôt\" and \"Aujourd'hui\"?",
      "what": "Plain sentence of the choice.",
      "page": "?component=due-date&quadrants=1",
      "views": ["light"],
      "options": [
        { "value": "a", "label": "Words alone", "description": "As built.", "recommended": true, "asBuilt": true },
        { "value": "b", "label": "A clock icon beside both", "description": "..." }
      ],
      "records": ["D-75"]
    },
    {
      "id": "w4-batch-invisible",
      "group": "batch",
      "kind": "batch",
      "title": "Changes with nothing to see",
      "what": "Tests, records and code tidying with no visible effect.",
      "lines": ["One line per change, plain."],
      "records": ["Δ-201"]
    }
  ]
}
```

Rules: `id` unique; `kind` is change, question or batch; a change has `page` (a showcase query
string starting with `?`) unless it has `images`; a question has 2 to 5 `options` and exactly one
`recommended` (listed first); a batch has `lines`; `views` defaults to light, dark, phone;
`records` optional. Plain language, no em dashes.

### The answers file

```json
{
  "id": "wave-4",
  "updated": "2026-12-15T21:10:00-05:00",
  "answers": {
    "w4-peek-open": { "verdict": "approved", "at": "..." },
    "w4-q116": { "verdict": "approved", "option": "a", "at": "..." },
    "w4-xyz": { "verdict": "change", "note": "his words", "at": "..." },
    "w4-abc": { "verdict": "later", "at": "..." }
  }
}
```

### Server (vite.config.ts, the existing `serve-tokens` plugin's middleware)

- `GET /approvals/` lists the sets: `[{ id, title, version, created, total, answered }]`.
- `GET /approvals/<id>.json`, `GET /approvals/<id>.answers.json` (empty object when missing), and
  images under `/approvals/<id>/`.
- `POST /approvals/<id>/answer` with `{ itemId, verdict, option?, note? }`: validates against the set,
  merges into the answers file, writes it atomically (temp file then rename), returns the file.
  `POST /approvals/<id>/answer-many` for a group approve.
- In `vite preview` (the browser tests), writes go to `process.env.UD_APPROVALS_DIR` when set and are
  refused otherwise, so tests never touch the repo's answers.

### The page (`?approve=<id>`; `?approve` alone lists the sets)

- A route checked before the page router in `showcase/src/App.tsx`; `approve` added to
  `SHOWCASE_PARAMS`. Not in `PAGES`, so no existing test or baseline changes.
- Built from the registry's own components (operations profile, the current look): AppShell-free,
  a simple column. Top: the set's title, a progress bar ("48 of 160"), a group picker.
- The item: title, what, try; the frames; for a question, the options as large tappable rows with
  Recommended first and preselected, its badge reading "Recommended"; for a batch, its lines.
- Bottom bar (sticky, thumb reach on a phone): Approve (primary; on a question reads "Approve
  recommended" while the recommended option is chosen), Needs a change (opens a note box), Later,
  previous and next. Keyboard on a desk: A, N, L, Left, Right. Shortcuts never fire while typing.
- After a click it saves, shows "Saved" quietly, and moves to the next unanswered item.
- "Approve this group" on a group's first screen approves every unanswered item in it (questions take
  their recommended option). A confirm dialog lists how many.
- Frames: desk shows light, dark and phone side by side (`DeviceFrame` or the same `?embed=1`
  mechanism); under 768 px one frame at a time with a Light / Dark / Phone switch, and an "Open
  page" link to the full page.
- Summary at the end: counts, the "needs a change" list with notes, items left.
- Failure to save: an error toast that says what failed and keeps the answer on screen to retry.

### The default from now on

- `approvals/README.md` says every design system release that changes what people see ships an
  approvals file, and Kaleb approves in the tool. AGENTS.md gets one line pointing at it (the lead
  adds it after the merge, with a PROPOSED record quoting Kaleb).
- The wave scripts' verify step writes `approvals/wave-N.json` beside its markdown list.

## Work split

- Agent "tool": server, types, page, README, tests (unit for the validator and the merge, a
  Playwright spec on its own port). Worktree `feat/approval-tool`.
- Agent "data": `approvals/wave-4.json` from `wave-4-approval.md`, with a recommended option on
  every question, groups that make one-tap batches sensible, and before/after images copied in only
  where the look changed. Same worktree, disjoint files.
- The lead merges after wave 4 is committed, adds the AGENTS.md line and the entry link.
