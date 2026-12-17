# Projects

The showcase's projects gallery: the products the design system applies to, with their screens before
and after, in frames, phone first (ECH-580). One manifest per project in this folder; the screenshots
stay out of the repository.

## Open it

- Start the showcase: `npm run dev` (port 3000), `npm run dev -- --host` for a phone on the network.
- `http://localhost:3000/?projects` lists the projects; the **Projects** link under the showcase's name
  opens it too. `?projects=<id>` opens one, for example `?projects=globalvision`.
- A project's view is in the address, so a link opens the same screens: `&width=1280`, `&theme=dark`,
  and, for a project with more than two looks, `&before=<look>&after=<look>`. Defaults stay out.

## The page

- A screen shows two looks of the project: side by side from 768px, one above the other on a phone.
- **Width** and **Theme** stay at the top while the screens scroll. The page itself turns dark with the
  dark shots. A look with no dark shot of a screen shows its light one and says so.
- A frame shows the screen's first window (a phone's 375 by 812, a computer's 16 by 10), cut on the
  server, so a 97,000-pixel tall shot does not reach the phone whole. **Whole page** shows all of it.
- With more than two looks (a release in between, or several looks to choose from), **Before** and
  **After** pick any two. Picking the look already on the other side swaps them.
- A frame is never wider than the window that took the shot: a phone shot stays phone-sized on a desk.

## Add or refresh a project: one command

```sh
# A new project with two looks, then every screenshot of those folders:
node scripts/project-shots.mjs <id> --name "Name" --what "One sentence." \
  --before ech527/migrate-1/<project>/before --after ech527/migrate-2/<project>
# Options: --version v5.0.0 --repo <folder> --profile operations|presentation
#   --before-prefix before- --after-prefix after- --before-label Before --after-label v5.0.0
#   --drop en (a name part to drop, repeatable)

# New screenshots in the same folders:
node scripts/project-shots.mjs <id>
node scripts/project-shots.mjs --all
```

Folders are under the screenshots folder, with forward slashes. `--root <folder>` reads another
screenshots folder, `--dry-run` prints what it found and writes nothing. A refresh keeps the manifest's
own words (its name, notes, looks, screen titles and their order), adds new screens after the others,
titled from their names, and drops screens with no shot left. Retitle a screen in the manifest by hand:
the next refresh keeps it.

A screenshot's file name gives its screen, width and theme: `after-detail-dark-1280.png` read with the
prefix `after-` is the screen `detail`, 1280 wide, dark. The width is the last part of 3 or 4 digits;
`light` or `dark` is the theme, light when neither is there; the rest is the screen, after the look's
`drop` and `rename`. A name the script cannot read is listed as skipped.

## The manifest: `<id>.json`

The TypeScript type is `Project` in `showcase/src/projects/types.ts`; the rules are checked by
`checkProject` in `showcase/src/projects/manifest.ts`, and `npm test` holds every file here to them.

| Field | Rule |
|---|---|
| `id` | Lowercase letters, digits and hyphens; the file name without `.json`. |
| `name`, `what` | Required. `what` is one plain sentence: what the product is. No em dash anywhere. |
| `version` | Required: the design system release the project is on now. |
| `updated` | `YYYY-MM-DD`, the day its screens last changed. The script sets it. |
| `compare` | `before-after` (the first look is before, the last is now) or `looks` (several looks to choose between). |
| `repo`, `profile`, `records`, `order` | Optional: its folder under WEBDEV, `operations` or `presentation`, its ECHELON items, its place in the list. |
| `pair` | Optional: the two looks compared first. The first and the last look when absent. |
| `cover` | Optional: the screen the list's card shows. The first screen when absent. |
| `looks[]` | At least two: `{ id, label, version?, note?, source? }`. `source` is where the script reads it: `{ dir, prefix?, drop?, rename? }`. |
| `screens[]` | `{ id, title, shots }`, ids unique. |
| `screens[].shots[]` | `{ look, width, theme, src, w, h }`: the window's width (375, 1280, 1440), `light` or `dark`, the picture's path under the screenshots folder, its size in pixels. One shot per look, width and theme. |

## The server

Routes the showcase's dev server and `vite preview` serve (`vite.config.ts`; the code is
`showcase/src/projects/server.ts`):

| Route | Does |
|---|---|
| `GET /projects/` | `{ root, rootFound, projects: [{ id, name, what, version, screens, looks, cover, problems? }] }`, in the list's order. |
| `GET /projects/<id>.json` | The manifest, as written. The page checks it. |
| `GET /projects/shots/<path>` | A screenshot under the screenshots folder. |
| `GET /projects/shots/<path>?top=<rows>` | A PNG's first rows only (the frame's first window), cut in Node with no image library. |

- The manifests: this folder, or `UD_PROJECTS_DIR`. The screenshots: `UD_PROJECTS_SHOTS_DIR`,
  `C:/Users/Kaleb/WEBDEV/_review` by default. Both are read on every request.
- A picture's path must stay inside the screenshots folder: no `..`, no drive, no backslash, no empty
  part, an image extension, and its real path (through any link) inside the folder. Anything else is
  refused (400, or 404 when no such picture is there).
- A picture answers with a tag (`ETag`), so the browser asks again and gets 304 while it is the same.

## Tests

- `npm run test:components` runs `tests/components/projects-manifest.test.ts` (the rules, the page's
  helpers, every manifest here, and the script over generated PNGs) and `projects-server.test.ts` (the
  routes and the refusals, over temporary folders, and the PNG cut row by row).
- `tests/e2e/projects.spec.ts` drives a fixture project at 1440 and at 375 by touch, with axe. It starts
  its own `vite preview` of the suite's build on the first free port from `PROJECTS_E2E_PORT` (3481 by
  default) and points `UD_PROJECTS_DIR` and `UD_PROJECTS_SHOTS_DIR` at a new temporary folder.

## Deviations

- The page is a simple column, not `AppShell` (ban 27), as the approval tool's is: a review surface of
  the showcase, not a product screen.
