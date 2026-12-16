# Approvals

The approval tool: how the owner approves what a design system release changes, in the browser, one
item at a time, in live frames of the showcase. Every tap saves at once into this folder. Design:
[`docs/superpowers/specs/2026-12-15-approval-tool-design.md`](../docs/superpowers/specs/2026-12-15-approval-tool-design.md)
(ECH-527, approved by Kaleb on 2026-12-15).

## Open it

- Start the showcase: `npm run dev` (port 3000).
- On the PC: `http://localhost:3000/?approve=<id>`, for example `http://localhost:3000/?approve=wave-4`.
  `http://localhost:3000/?approve` alone lists every set with how far its answers have gone.
- From a phone on the same network: `http://<pc address>:3000/?approve=<id>`. The dev server must
  listen on the network (start it with `npm run dev -- --host` if the phone cannot reach it); the PC's
  address is the IPv4 address `ipconfig` prints.
- To try the tool without touching a real release: `?approve=fixture-demo`. It saves
  `approvals/fixture-demo.answers.json`; delete that file after, it is not a record.

## How it works

- One item at a time: its title, one plain sentence on what changed, what to try, and the page itself
  in live frames (light, dark and phone side by side on a desk; one at a time with a Light / Dark /
  Phone switch on a phone).
- Three answers: **Approve**, **Needs a change** (opens a note box for his words) and **Later**. After
  a tap the answer saves, "Saved" shows in the bar, and the next item with no answer opens.
- A question shows its options with the Recommended one first and already chosen, so one tap on
  **Approve recommended** takes it. Choosing another option turns the button into **Approve choice**.
- **Approve this group**, on a group's first screen while two or more of its items have no answer,
  approves every item of the group with no answer yet, each question with its recommended option,
  after one check that says how many.
- On a desk: A approves, N needs a change, L later, Left and Right move. A key never fires while
  typing in the note or in the group picker, with Ctrl, Alt or Cmd held, or while the focus is inside a
  frame (the page in the frame owns its own keys: click outside the frame first).
- **Summary** (in the header, and after the last item): the counts, the items that need a change with
  their notes, the items for later, and what is left.
- A save that fails says what failed, in the bar and in a toast with Retry, and keeps the answer and
  the note on screen.

## The rules

1. Every design system release that changes what people see ships one approvals file,
   `approvals/<release-id>.json`, written by whoever builds the release. The wave scripts' verify step
   writes it beside the release's markdown list. Pictures for it go in `approvals/<release-id>/`.
2. Every question has exactly one recommended option, listed first. The tool preselects it.
3. Plain language, short labels, no em dashes (use a colon or a hyphen). The owner reads English.
4. The tool only records what the owner clicked and typed, in `approvals/<release-id>.answers.json`.
   It never writes `docs/v2/DECISIONS.md`. The lead reads the answers file and applies each answer to
   `docs/v2/DECISIONS.md` with the owner's own words (his notes, quoted), then commits both.
5. The answers file is the record of what he said: never edit it by hand, except to repair it.
6. `npm test` holds every approvals file here to these rules
   (`tests/components/approvals-validate.test.ts`). A file that breaks one does not open: the tool
   lists what to fix instead, and the server refuses answers to it.

## The approvals file: `<id>.json`

The TypeScript type is `ApprovalSet` in `showcase/src/approvals/types.ts`; the rules are checked by
`checkSet` in `showcase/src/approvals/validate.ts`.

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
      "records": ["D-96"],
      "page": "?page=ops-queue&design=operations",
      "views": ["light", "dark", "phone"],
      "images": [{ "src": "wave-4/peek-before.png", "label": "Before" }]
    }
  ]
}
```

| Field | Rule |
|---|---|
| `id` | Lowercase letters, digits and hyphens; the file name without `.json`. |
| `title`, `created` | Required. `created` is `YYYY-MM-DD`. The list shows the newest first. |
| `version`, `source`, `intro` | Optional text. |
| `groups` | `{ id, title }` each; every item's `group` must be one of them. A group is what "Approve this group" approves. |
| `items[].id` | Unique in the file. |
| `items[].kind` | `change`, `question` or `batch`. |
| `items[].title`, `what` | Required. `what` is one or two plain sentences. |
| `items[].try` | Optional: what to do in the frame to see it. |
| `items[].records` | Optional: the records it touches, such as `D-96`. |
| `items[].page` | A showcase address starting with `?`, naming `page=` or `component=`, without `embed=` or `approve=`. A page's own params (such as `&status=ready`) go into the frames. |
| `items[].views` | `light`, `dark`, `phone`, each once; light, dark and phone by default. A workbench page with `quadrants=1` already shows both themes: give it `["light"]` or `["light", "phone"]`. |
| `items[].images` | `{ src, label }`; `src` is a png, jpg, webp, gif or svg under `approvals/<id>/`, written from this folder (`wave-4/peek-before.png`). |
| change | Needs a `page`, or `images`. |
| question | `options`: 2 to 5 of `{ value, label, description?, recommended?, asBuilt? }`, values unique, exactly one `recommended: true`, and it comes first. `asBuilt` marks what the pages show today. |
| batch | `lines`: one plain line per change with nothing to see. |

## The answers file: `<id>.answers.json`

Written only by the tool, never by hand.

```json
{
  "id": "wave-4",
  "updated": "2026-12-15T21:10:00-05:00",
  "answers": {
    "w4-peek-open": { "verdict": "approved", "at": "2026-12-15T21:08:12-05:00" },
    "w4-q116": { "verdict": "approved", "option": "a", "at": "2026-12-15T21:09:02-05:00" },
    "w4-xyz": { "verdict": "change", "note": "his words", "at": "2026-12-15T21:09:40-05:00" },
    "w4-abc": { "verdict": "later", "at": "2026-12-15T21:10:00-05:00" }
  }
}
```

`verdict` is `approved`, `change` (needs a change) or `later`. A question's answer carries the chosen
`option`. A later answer replaces an earlier one for the same item. The answers are kept in the set's
order, so a diff reads as the set does.

## The server

Routes the showcase's dev server and `vite preview` serve (`vite.config.ts`, the `serve-tokens`
plugin; the code is `showcase/src/approvals/server.ts`):

| Route | Does |
|---|---|
| `GET /approvals/` | The sets: `[{ id, title, version, created, total, answered, problems? }]`. |
| `GET /approvals/<id>.json` | The set. |
| `GET /approvals/<id>.answers.json` | Its answers; `{ "id": "<id>", "answers": {} }` before the first. |
| `GET /approvals/<id>/<picture>` | A picture of the set. |
| `POST /approvals/<id>/answer` | `{ itemId, verdict, option?, note? }`: checked against the set, merged, saved; returns the answers file. |
| `POST /approvals/<id>/answer-many` | `{ answers: [...] }`: every answer checked first; one refused, none saved. |

- Where answers go: the dev server writes them here, in `approvals/`, or in the folder
  `UD_APPROVALS_DIR` names when it is set. `vite preview` writes only when `UD_APPROVALS_DIR` is set and
  refuses (403) otherwise, so the browser tests never touch this folder.
- A write goes to a temporary file beside the answers file, then is renamed over it, so a reader never
  sees half a file; two writes to one file wait for each other.
- A refusal says what is wrong in one sentence: `No item "x" in wave-4.`,
  `"z" is not an option of w4-q116 (a, b).`, or what the set itself must fix first.

## Tests

- `npm run test:components` runs `tests/components/approvals-validate.test.ts` (the rules, the merge,
  and every approvals file here), `approvals-server.test.ts` (the routes, over temporary folders) and
  `approvals-page.test.tsx` (the page against a fake server).
- `tests/e2e/approvals.spec.ts` drives the demo set at 1440 and at 375 by touch. It starts its own
  `vite preview` of the suite's build on the first free port from `APPROVALS_E2E_PORT` (3262 by
  default) and points `UD_APPROVALS_DIR` at a new temporary folder for each test.

## Deviations

- `DS-GAP: option rows with a second line` (`OptionRows` in `showcase/src/approvals/ApprovalsPage.tsx`):
  `ChoiceGroup`'s rows hold a label and a short figure, not the sentence each option is chosen by. The
  rows are the registry's `Pressable` with `ChoiceGroup`'s keys (`choiceKeyTarget`) and its rows'
  tokens. It goes when `ChoiceGroup` rows take a description.
- The page is a simple column, not `AppShell` (ban 27), as the approved design says ("AppShell-free, a
  simple column"): it is a review surface of the showcase, not a product screen.
