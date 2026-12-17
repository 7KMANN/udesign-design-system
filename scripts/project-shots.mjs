#!/usr/bin/env node
// Writes or refreshes a project's manifest for the showcase's projects gallery (ECH-580,
// projects/README.md) from its screenshot folders, so the next project is one command.
//
//   node scripts/project-shots.mjs <id>                    refresh projects/<id>.json from its looks' folders
//   node scripts/project-shots.mjs --all                   refresh every manifest
//   node scripts/project-shots.mjs <id> --name "Name" --before <dir> --after <dir> [options]
//                                                          write a new manifest with two looks, then fill it
//
// Options for a new manifest: --what "One sentence." --version v5.0.0 --repo <folder>
//   --profile operations|presentation --before-prefix before- --after-prefix after-
//   --before-label Before --after-label v5.0.0 --drop en (a name part to drop, repeatable)
// Always: --root <screenshots folder> (UD_PROJECTS_SHOTS_DIR, else C:/Users/Kaleb/WEBDEV/_review),
//   --projects <manifests folder> (default projects/), --dry-run (print, write nothing).
//
// A screenshot's name gives its screen, width and theme: "after-detail-dark-1280.png" with the prefix
// "after-" is the screen "detail" at 1280 in dark. The width is the last part of 3 or 4 digits; "light"
// or "dark" is the theme (light when neither); the rest, minus the look's `drop` parts and renamed by its
// `rename`, is the screen. A refresh keeps the manifest's own words: names, notes, screen titles and
// their order; new screens come after, titled from their names.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DEFAULT_SHOTS_DIR = 'C:/Users/Kaleb/WEBDEV/_review';
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The screen, width and theme a file's name gives, or why it is skipped. */
export function parseShotName(file, source = {}) {
  const match = /^(.*)\.png$/i.exec(file);
  if (!match) return { skip: 'not a png' };
  let base = match[1];
  if (source.prefix) {
    if (!base.startsWith(source.prefix)) return { skip: 'another prefix' };
    base = base.slice(source.prefix.length);
  }
  const parts = base.split('-');
  let widthAt = -1;
  parts.forEach((part, index) => {
    if (/^\d{3,4}$/.test(part) && Number(part) >= 200 && Number(part) <= 4000) widthAt = index;
  });
  if (widthAt < 0) return { skip: 'no width in the name' };
  const width = Number(parts[widthAt]);
  let theme = 'light';
  const kept = parts.filter((part, index) => {
    if (index === widthAt) return false;
    if (part === 'light' || part === 'dark') {
      theme = part;
      return false;
    }
    return !(source.drop ?? []).includes(part);
  });
  const name = kept.join('-').toLowerCase();
  const screen = source.rename?.[name] ?? name;
  if (!ID.test(screen)) return { skip: `"${screen}" is not a screen id` };
  return { screen, width, theme };
}

/** "writer-test-bulk" reads "Writer test bulk". */
export function titleOf(screen) {
  const words = screen.replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** A PNG's size from its header. */
export function pngSize(file) {
  const head = Buffer.alloc(24);
  const fd = fs.openSync(file, 'r');
  try {
    fs.readSync(fd, head, 0, 24, 0);
  } finally {
    fs.closeSync(fd);
  }
  if (head.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { w: head.readUInt32BE(16), h: head.readUInt32BE(20) };
}

/**
 * The project's screens from its looks' folders, merged into the manifest it had: its screens' titles
 * and order stay, new screens follow in name order, screens with no shot left go.
 */
export function buildScreens(project, root) {
  const found = new Map();
  const report = { looks: {}, skipped: [], duplicates: [] };
  for (const look of project.looks) {
    if (!look.source) continue;
    const dir = path.resolve(root, look.source.dir);
    if (!fs.existsSync(dir)) throw new Error(`The look "${look.id}" reads ${dir}, which is not there.`);
    let count = 0;
    for (const file of fs.readdirSync(dir).sort()) {
      const full = path.join(dir, file);
      if (!fs.statSync(full).isFile()) continue;
      const parsed = parseShotName(file, look.source);
      if (parsed.skip) {
        if (parsed.skip !== 'another prefix' && parsed.skip !== 'not a png') report.skipped.push(`${look.source.dir}/${file}: ${parsed.skip}`);
        continue;
      }
      const size = pngSize(full);
      if (!size) {
        report.skipped.push(`${look.source.dir}/${file}: not a readable png`);
        continue;
      }
      const shots = found.get(parsed.screen) ?? [];
      if (shots.some((shot) => shot.look === look.id && shot.width === parsed.width && shot.theme === parsed.theme)) {
        report.duplicates.push(`${look.source.dir}/${file}`);
        continue;
      }
      shots.push({ look: look.id, width: parsed.width, theme: parsed.theme, src: `${look.source.dir}/${file}`, ...size });
      found.set(parsed.screen, shots);
      count++;
    }
    report.looks[look.id] = count;
  }
  const lookOrder = project.looks.map((look) => look.id);
  const sortShots = (shots) =>
    shots.sort((a, b) => lookOrder.indexOf(a.look) - lookOrder.indexOf(b.look) || b.width - a.width || (a.theme === b.theme ? 0 : a.theme === 'light' ? -1 : 1));
  const before = project.screens ?? [];
  const screens = [];
  for (const screen of before) {
    if (!found.has(screen.id)) continue;
    screens.push({ id: screen.id, title: screen.title, shots: sortShots(found.get(screen.id)) });
    found.delete(screen.id);
  }
  for (const id of [...found.keys()].sort()) screens.push({ id, title: titleOf(id), shots: sortShots(found.get(id)) });
  report.removed = before.filter((screen) => !screens.some((entry) => entry.id === screen.id)).map((screen) => screen.id);
  report.added = screens.filter((screen) => !before.some((entry) => entry.id === screen.id)).map((screen) => screen.id);
  return { screens, report };
}

/** The manifest as written: two spaces, one shot per line, so a refresh reads as a short diff. */
export function formatManifest(project) {
  const text = JSON.stringify(project, null, 2).replace(/\{\n\s+("look":[^{}]*?)\n\s+\}/g, (_, body) => `{ ${body.replace(/,\n\s+/g, ', ')} }`);
  // Short lists of words on one line too: "drop": ["en"], "records": ["ECH-573"].
  return `${text.replace(/\[\n\s+("[^"\n]*"(?:,\n\s+"[^"\n]*")*)\n\s+\]/g, (_, body) => `[${body.replace(/,\n\s+/g, ', ')}]`)}\n`;
}

const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

/** The manifest with its screens refreshed; `updated` moves only when the screens changed. */
export function refresh(project, root) {
  const { screens, report } = buildScreens(project, root);
  const changed = JSON.stringify(screens) !== JSON.stringify(project.screens ?? []);
  const cover = project.cover && screens.some((screen) => screen.id === project.cover) ? project.cover : undefined;
  const next = { ...project, cover, updated: changed || !project.updated ? today() : project.updated, screens };
  if (next.cover === undefined) delete next.cover;
  return { project: next, report, changed };
}

function parseArgs(argv) {
  const args = { drop: [] };
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index];
    if (arg === '--all') args.all = true;
    else if (arg === '--dry-run') args.dryRun = true;
    else if (arg.startsWith('--')) {
      const key = arg.slice(2).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
      const value = argv[++index];
      if (value === undefined) throw new Error(`${arg} needs a value.`);
      if (key === 'drop') args.drop.push(value);
      else args[key] = value;
    } else if (!args.id) args.id = arg;
    else throw new Error(`One project id at a time: "${arg}".`);
  }
  return args;
}

function newManifest(args) {
  if (!args.name || !args.before || !args.after) throw new Error('A new manifest needs --name, --before and --after.');
  const source = (dir, prefix) => ({ dir: dir.replace(/\\/g, '/').replace(/\/$/, ''), ...(prefix ? { prefix } : {}), ...(args.drop.length ? { drop: args.drop } : {}) });
  const version = args.version ?? 'v5.0.0';
  return {
    id: args.id,
    name: args.name,
    what: args.what ?? `${args.name}, on the design system ${version}.`,
    ...(args.repo ? { repo: args.repo } : {}),
    profile: args.profile ?? 'operations',
    version,
    updated: today(),
    compare: 'before-after',
    looks: [
      { id: 'before', label: args.beforeLabel ?? 'Before', source: source(args.before, args.beforePrefix) },
      { id: 'after', label: args.afterLabel ?? version, version, source: source(args.after, args.afterPrefix) },
    ],
    screens: [],
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const root = path.resolve(args.root ?? process.env.UD_PROJECTS_SHOTS_DIR ?? DEFAULT_SHOTS_DIR);
  const dir = path.resolve(args.projects ?? path.join(repoRoot, 'projects'));
  let ids;
  if (args.all) ids = fs.readdirSync(dir).filter((name) => name.endsWith('.json')).map((name) => name.slice(0, -5));
  else if (args.id && ID.test(args.id)) ids = [args.id];
  else throw new Error('Name a project id (lowercase letters, digits and hyphens), or pass --all.');

  for (const id of ids) {
    const file = path.join(dir, `${id}.json`);
    let project;
    if (args.before || args.after) project = newManifest(args);
    else if (fs.existsSync(file)) project = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
    else throw new Error(`No ${file}: pass --name, --before and --after to write a new one.`);
    const { project: next, report, changed } = refresh(project, root);
    const looks = Object.entries(report.looks).map(([look, count]) => `${look} ${count}`).join(', ');
    console.log(`${id}: ${next.screens.length} screens (${looks})${changed ? '' : ', unchanged'}`);
    if (report.added.length && project.screens?.length) console.log(`  new screens: ${report.added.join(', ')}`);
    if (report.removed.length) console.log(`  gone: ${report.removed.join(', ')}`);
    for (const line of report.skipped) console.log(`  skipped ${line}`);
    for (const line of report.duplicates) console.log(`  second shot of the same screen, width and theme, skipped: ${line}`);
    if (!next.screens.length) throw new Error(`${id}: no screenshot found; check the looks' folders and prefixes.`);
    if (!args.dryRun) {
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(file, formatManifest(next));
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
