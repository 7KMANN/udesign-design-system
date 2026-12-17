import type { Look, Project, ProjectSummary, Screen, Shot, ShotTheme } from './types';

// The rules of a project manifest (projects/README.md), in one place: the server lists the manifests
// through checkProject, the page reads one through it, and npm test holds every file in projects/ to
// it (tests/components/projects-manifest.test.ts). No Node here: the page imports this file.

export const PROJECT_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const IMAGE_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};
const THEMES: ShotTheme[] = ['light', 'dark'];
const COMPARES: Project['compare'][] = ['before-after', 'looks'];
const PROFILES = ['operations', 'presentation'];
/** The character the repository's words never use (DESIGN.md ban 14), built from its code so this file holds none. */
const EM_DASH = String.fromCharCode(0x2014);
/** The widest phone: a shot at this width or under is a phone's. */
export const PHONE_MAX = 480;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const text = (value: unknown) => typeof value === 'string' && value.trim() !== '';
const extension = (file: string) => {
  const dot = file.lastIndexOf('.');
  return dot < 0 ? '' : file.slice(dot).toLowerCase();
};

/**
 * A path under the screenshots folder, as a manifest writes it: forward slashes, no drive, no leading
 * slash, no "." or ".." part, no empty part. The server checks it again against the disk.
 */
export function safeRelative(value: unknown): value is string {
  if (typeof value !== 'string' || value === '' || value.length > 400) return false;
  if (value.includes('\\') || value.includes('\0') || value.startsWith('/') || /^[a-zA-Z]:/.test(value)) return false;
  return value.split('/').every((part) => part !== '' && part !== '.' && part !== '..');
}

export const isImagePath = (value: unknown): value is string => safeRelative(value) && extension(value) in IMAGE_TYPES;

/**
 * Checks a manifest. Returns the project when it has no problem; otherwise null and every problem, one
 * plain sentence each, so the page can list them.
 */
export function checkProject(raw: unknown): { project: Project | null; problems: string[] } {
  const problems: string[] = [];
  const say = (problem: string) => problems.push(problem);
  if (!isRecord(raw)) return { project: null, problems: ['The manifest must be a JSON object.'] };

  if (typeof raw.id !== 'string' || !PROJECT_ID.test(raw.id)) say('id must be lowercase letters, digits and hyphens.');
  for (const key of ['name', 'what', 'version'] as const) if (!text(raw[key])) say(`${key} is required.`);
  if (typeof raw.updated !== 'string' || !DATE.test(raw.updated)) say('updated must be a date, YYYY-MM-DD.');
  if (!COMPARES.includes(raw.compare as Project['compare'])) say('compare must be "before-after" or "looks".');
  if (raw.profile !== undefined && !PROFILES.includes(raw.profile as string)) say('profile must be "operations" or "presentation".');
  if (raw.repo !== undefined && !text(raw.repo)) say('repo, when given, is the repository\'s folder name.');
  if (raw.order !== undefined && !Number.isInteger(raw.order)) say('order must be a whole number.');
  if (raw.records !== undefined && (!Array.isArray(raw.records) || raw.records.some((record) => !text(record)))) say('records must be a list of codes, such as "ECH-573".');

  const lookIds = new Set<string>();
  if (!Array.isArray(raw.looks) || raw.looks.length < 2) say('looks must list at least two looks: before and after.');
  else
    raw.looks.forEach((look, index) => {
      const where = `looks[${index}]`;
      if (!isRecord(look)) {
        say(`${where} must be an object.`);
        return;
      }
      if (typeof look.id !== 'string' || !PROJECT_ID.test(look.id)) say(`${where}.id must be lowercase letters, digits and hyphens.`);
      else if (lookIds.has(look.id)) say(`The look "${look.id}" is listed twice.`);
      else lookIds.add(look.id);
      if (!text(look.label)) say(`${where}.label is required.`);
      if (look.version !== undefined && !text(look.version)) say(`${where}.version, when given, is a release such as "v5.0.0".`);
      if (look.source !== undefined) {
        const source = look.source;
        if (!isRecord(source) || !safeRelative(source.dir)) say(`${where}.source.dir must be a folder under the screenshots folder, with forward slashes.`);
        else {
          if (source.prefix !== undefined && !text(source.prefix)) say(`${where}.source.prefix, when given, is text.`);
          if (source.drop !== undefined && (!Array.isArray(source.drop) || source.drop.some((part) => !text(part)))) say(`${where}.source.drop is a list of name parts.`);
          if (source.rename !== undefined && (!isRecord(source.rename) || Object.values(source.rename).some((name) => typeof name !== 'string' || !PROJECT_ID.test(name)))) {
            say(`${where}.source.rename maps names to screen ids.`);
          }
        }
      }
    });

  if (raw.pair !== undefined) {
    const pair = raw.pair;
    if (!Array.isArray(pair) || pair.length !== 2 || pair[0] === pair[1] || pair.some((id) => !lookIds.has(id as string))) say('pair must name two different looks of the project.');
  }

  const screenIds = new Set<string>();
  if (!Array.isArray(raw.screens) || raw.screens.length === 0) say('screens must list at least one screen.');
  else
    raw.screens.forEach((screen, index) => {
      if (!isRecord(screen)) {
        say(`screens[${index}] must be an object.`);
        return;
      }
      const where = typeof screen.id === 'string' ? `The screen "${screen.id}"` : `screens[${index}]`;
      if (typeof screen.id !== 'string' || !PROJECT_ID.test(screen.id)) say(`screens[${index}].id must be lowercase letters, digits and hyphens.`);
      else if (screenIds.has(screen.id)) say(`The screen "${screen.id}" is listed twice.`);
      else screenIds.add(screen.id);
      if (!text(screen.title)) say(`${where} needs a title.`);
      if (!Array.isArray(screen.shots) || screen.shots.length === 0) {
        say(`${where} needs at least one shot.`);
        return;
      }
      const seen = new Set<string>();
      screen.shots.forEach((shot, at) => {
        if (!isRecord(shot)) {
        say(`${where}, shot ${at + 1}, must be an object.`);
        return;
      }
        if (!lookIds.has(shot.look as string)) say(`${where}, shot ${at + 1}: "${String(shot.look)}" is not a look of the project.`);
        if (!Number.isInteger(shot.width) || (shot.width as number) < 200 || (shot.width as number) > 4000) say(`${where}, shot ${at + 1}: width is the window's width in pixels, 200 to 4000.`);
        if (!THEMES.includes(shot.theme as ShotTheme)) say(`${where}, shot ${at + 1}: theme must be "light" or "dark".`);
        if (!isImagePath(shot.src)) say(`${where}, shot ${at + 1}: src must be a png, jpg or webp under the screenshots folder, with forward slashes.`);
        if (!Number.isInteger(shot.w) || !Number.isInteger(shot.h) || (shot.w as number) < 1 || (shot.h as number) < 1) say(`${where}, shot ${at + 1}: w and h are the picture's size in pixels.`);
        const key = `${String(shot.look)} ${String(shot.width)} ${String(shot.theme)}`;
        if (seen.has(key)) say(`${where} has two shots for ${key}.`);
        seen.add(key);
      });
    });

  if (raw.cover !== undefined && !screenIds.has(raw.cover as string)) say('cover must name a screen of the project.');

  // The repository's own rule for words people read (DESIGN.md): no em dash.
  const words: string[] = [raw.name, raw.what, ...(Array.isArray(raw.looks) ? raw.looks.flatMap((look) => (isRecord(look) ? [look.label, look.note] : [])) : []), ...(Array.isArray(raw.screens) ? raw.screens.map((screen) => (isRecord(screen) ? screen.title : '')) : [])].filter(
    (value): value is string => typeof value === 'string',
  );
  if (words.some((value) => value.includes(EM_DASH))) say('No em dashes: use a colon or a hyphen.');

  return problems.length ? { project: null, problems } : { project: raw as unknown as Project, problems };
}

/** The two looks compared first: the manifest's pair, or the first look and the last. */
export function defaultPair(project: Project): [string, string] {
  if (project.pair) return project.pair;
  return [project.looks[0].id, project.looks[project.looks.length - 1].id];
}

export const lookOf = (project: Project, id: string): Look | undefined => project.looks.find((look) => look.id === id);

/** The widths the project has shots at, the phone's first. */
export function widthsOf(project: Project): number[] {
  return [...new Set(project.screens.flatMap((screen) => screen.shots.map((shot) => shot.width)))].sort((a, b) => a - b);
}

/** The themes the project has shots in, light first. */
export function themesOf(project: Project): ShotTheme[] {
  const found = new Set(project.screens.flatMap((screen) => screen.shots.map((shot) => shot.theme)));
  return THEMES.filter((theme) => found.has(theme));
}

export interface Side {
  shot: Shot;
  /** The shot is light because this look has no shot in the theme asked for. */
  fallback: boolean;
}

/** A screen's shot in one look at one width: the theme asked for, or light when the look has none. */
export function sideOf(screen: Screen, look: string, width: number, theme: ShotTheme): Side | null {
  const exact = screen.shots.find((shot) => shot.look === look && shot.width === width && shot.theme === theme);
  if (exact) return { shot: exact, fallback: false };
  if (theme === 'light') return null;
  const light = screen.shots.find((shot) => shot.look === look && shot.width === width && shot.theme === 'light');
  return light ? { shot: light, fallback: true } : null;
}

export interface Row {
  screen: Screen;
  before: Side | null;
  after: Side | null;
}

/**
 * The screens to show for two looks, a width and a theme: a screen shows when one of the two looks has
 * a shot of it in that theme. The other side may fall back to light (a product with no dark before),
 * or be missing (a screen that is new).
 */
export function rowsOf(project: Project, before: string, after: string, width: number, theme: ShotTheme): Row[] {
  return project.screens.flatMap((screen) => {
    const left = sideOf(screen, before, width, theme);
    const right = sideOf(screen, after, width, theme);
    const exact = (left && !left.fallback) || (right && !right.fallback);
    return exact ? [{ screen, before: left, after: right }] : [];
  });
}

/**
 * How many rows of pixels the frame shows before "Whole page": the first window, as tall as the device
 * that took it (a phone 375 by 812, a computer 16 by 10). null: the shot is barely taller, show it all.
 */
export function cropRows(shot: Shot): number | null {
  const ratio = shot.width <= PHONE_MAX ? 812 / 375 : 10 / 16;
  const rows = Math.round(shot.w * ratio);
  return shot.h > rows * 1.15 ? rows : null;
}

/** The address of a shot on the showcase's server, its first window only when rows is given. */
export function shotUrl(shot: Shot, rows?: number | null): string {
  const path = shot.src.split('/').map(encodeURIComponent).join('/');
  return rows ? `/projects/shots/${path}?top=${rows}` : `/projects/shots/${path}`;
}

/** The card's picture: the cover screen's shot in the after look, at the widest width, light. */
export function coverOf(project: Project): Shot | undefined {
  const screen = project.screens.find((entry) => entry.id === project.cover) ?? project.screens[0];
  const [, after] = defaultPair(project);
  const widest = Math.max(...screen.shots.map((shot) => shot.width));
  return (
    screen.shots.find((shot) => shot.look === after && shot.width === widest && shot.theme === 'light') ??
    screen.shots.find((shot) => shot.look === after && shot.width === widest) ??
    screen.shots.find((shot) => shot.width === widest)
  );
}

/** What the list shows for one project. */
export function summarize(id: string, raw: unknown): ProjectSummary {
  const { project, problems } = checkProject(raw);
  if (!project) {
    const source = isRecord(raw) ? raw : {};
    return { id, name: typeof source.name === 'string' ? source.name : id, screens: 0, looks: [], problems };
  }
  if (project.id !== id) return { id, name: project.name, screens: 0, looks: [], problems: [`The id "${project.id}" must match the file name, ${id}.json.`] };
  return {
    id,
    name: project.name,
    what: project.what,
    version: project.version,
    compare: project.compare,
    order: project.order,
    screens: project.screens.length,
    looks: project.looks.map((look) => look.label),
    cover: coverOf(project),
  };
}

/** The list's order: order first, then the name. */
export const byOrder = (a: ProjectSummary, b: ProjectSummary) => (a.order ?? 1000) - (b.order ?? 1000) || a.name.localeCompare(b.name);
