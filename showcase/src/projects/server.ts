import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { IMAGE_TYPES, PROJECT_ID, byOrder, isImagePath, summarize } from './manifest';
import { cropPngTop } from './png';
import type { ProjectList } from './types';

// The projects gallery's server (ECH-580): routes under /projects/ that vite.config.ts adds to the dev
// server and to `vite preview`, as the approval tool's are. Node only; the page never imports this file.
//
//   GET /projects/                    { root, rootFound, projects: [{ id, name, ..., cover, problems? }] }
//   GET /projects/<id>.json           the manifest, as written
//   GET /projects/shots/<path>        a screenshot under the screenshots folder
//   GET /projects/shots/<path>?top=N  its first N rows of pixels (a PNG): the frame's first window
//
// The manifests are the repository's projects/ (UD_PROJECTS_DIR for a test). The screenshots stay out
// of the repository: the folder UD_PROJECTS_SHOTS_DIR names, C:/Users/Kaleb/WEBDEV/_review by default.
// Both are read on every request. A picture's path must stay inside that folder, also through a link:
// anything else is refused.

export const DEFAULT_SHOTS_DIR = 'C:/Users/Kaleb/WEBDEV/_review';

export interface ProjectsOptions {
  /** The repository's projects/ folder: one manifest per project. */
  manifestsDir: () => string;
  /** The screenshots folder. */
  shotsDir: () => string;
}

/** The folders from the environment, read on every request, so a test can point them elsewhere. */
export function projectsOptionsFromEnv(repoRoot: string): ProjectsOptions {
  const fromEnv = (name: string) => {
    const value = process.env[name];
    return value && value.trim() ? path.resolve(value) : null;
  };
  return {
    manifestsDir: () => fromEnv('UD_PROJECTS_DIR') ?? path.resolve(repoRoot, 'projects'),
    shotsDir: () => fromEnv('UD_PROJECTS_SHOTS_DIR') ?? path.resolve(DEFAULT_SHOTS_DIR),
  };
}

class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(`${JSON.stringify(body, null, 2)}\n`);
}

function readManifest(file: string, label: string): unknown {
  let text: string;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch {
    throw new HttpError(404, `No project ${label}.`);
  }
  try {
    return JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch (error) {
    throw new HttpError(422, `${label} is not valid JSON: ${(error as Error).message}`);
  }
}

/** Every manifest in the folder, in the list's order, each with what is wrong with it. */
export function listProjects(options: ProjectsOptions): ProjectList {
  const dir = options.manifestsDir();
  const root = options.shotsDir();
  const rootFound = fs.existsSync(root) && fs.statSync(root).isDirectory();
  if (!fs.existsSync(dir)) return { root, rootFound, projects: [] };
  const projects = fs
    .readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => name.slice(0, -'.json'.length))
    .filter((id) => PROJECT_ID.test(id))
    .map((id) => {
      try {
        return summarize(id, readManifest(path.join(dir, `${id}.json`), `${id}.json`));
      } catch (error) {
        return { id, name: id, screens: 0, looks: [], problems: [(error as Error).message] };
      }
    });
  return { root, rootFound, projects: projects.sort(byOrder) };
}

/**
 * The file a picture's path names, or null when it is not a picture inside the folder: a "..", a drive,
 * a backslash, a link that leads out, or no such file. Checked on the path as written and again on the
 * real path the disk gives.
 */
export function resolveShot(shotsDir: string, relative: string): string | null {
  if (!isImagePath(relative)) return null;
  let root: string;
  try {
    root = fs.realpathSync(shotsDir);
  } catch {
    return null;
  }
  const inside = (file: string) => file.startsWith(root + path.sep);
  const file = path.resolve(root, relative);
  if (!inside(file)) return null;
  let real: string;
  try {
    real = fs.realpathSync(file);
  } catch {
    return null;
  }
  if (!inside(real) || !fs.statSync(real).isFile()) return null;
  return real;
}

// The first windows already cut, so scrolling back to a screen costs nothing. Keyed by the file's size
// and time, so a new screenshot is cut again.
const CROPS = new Map<string, Buffer>();
const CROPS_MAX = 120;
function cropped(file: string, stat: fs.Stats, rows: number): Buffer | null {
  const key = `${file}|${stat.size}|${stat.mtimeMs}|${rows}`;
  const hit = CROPS.get(key);
  if (hit) return hit;
  const out = cropPngTop(fs.readFileSync(file), rows);
  if (!out) return null;
  CROPS.set(key, out);
  if (CROPS.size > CROPS_MAX) CROPS.delete(CROPS.keys().next().value as string);
  return out;
}

function serveShot(options: ProjectsOptions, req: IncomingMessage, res: ServerResponse, relative: string, query: URLSearchParams): void {
  if (!isImagePath(relative)) throw new HttpError(400, `"${relative}" is not a picture's path inside the screenshots folder.`);
  const file = resolveShot(options.shotsDir(), relative);
  if (!file) throw new HttpError(404, `No screenshot ${relative} in the screenshots folder.`);
  let rows: number | null = null;
  if (query.has('top')) {
    rows = Number(query.get('top'));
    if (!Number.isInteger(rows) || rows < 1 || rows > 50000) throw new HttpError(400, 'top must be a whole number of rows, 1 to 50000.');
  }
  const stat = fs.statSync(file);
  // The browser asks again each time (no-cache) and gets a 304 while the file is the same.
  const tag = `W/"${stat.size.toString(36)}-${Math.round(stat.mtimeMs).toString(36)}${rows ? `-${rows}` : ''}"`;
  res.setHeader('ETag', tag);
  res.setHeader('Cache-Control', 'no-cache');
  if (req.headers['if-none-match'] === tag) {
    res.statusCode = 304;
    res.end();
    return;
  }
  const type = IMAGE_TYPES[path.extname(file).toLowerCase()];
  const body = rows && type === 'image/png' ? cropped(file, stat, rows) : null;
  res.statusCode = 200;
  res.setHeader('Content-Type', type);
  if (body) {
    res.setHeader('Content-Length', body.length);
    res.end(req.method === 'HEAD' ? undefined : body);
    return;
  }
  res.setHeader('Content-Length', stat.size);
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(file).pipe(res);
}

type Next = (error?: unknown) => void;

/** The middleware: everything under /projects, nothing else. */
export function projectsMiddleware(options: ProjectsOptions) {
  return (req: IncomingMessage, res: ServerResponse, next: Next): void => {
    const [urlPath, search = ''] = (req.url ?? '').split('?');
    if (urlPath !== '/projects' && !urlPath.startsWith('/projects/')) {
      next();
      return;
    }
    try {
      handle(options, req, res, urlPath, new URLSearchParams(search));
    } catch (error) {
      if (error instanceof HttpError) sendJson(res, error.status, { error: error.message });
      else sendJson(res, 500, { error: `The server could not read it: ${(error as Error)?.message ?? String(error)}` });
    }
  };
}

function handle(options: ProjectsOptions, req: IncomingMessage, res: ServerResponse, urlPath: string, query: URLSearchParams): void {
  const method = req.method ?? 'GET';
  if (method !== 'GET' && method !== 'HEAD') throw new HttpError(405, 'Use GET.');
  let rest: string;
  try {
    rest = decodeURIComponent(urlPath.slice('/projects'.length).replace(/^\//, ''));
  } catch {
    throw new HttpError(400, 'The address is not readable.');
  }

  if (rest === '') {
    sendJson(res, 200, listProjects(options));
    return;
  }
  if (rest.startsWith('shots/')) {
    serveShot(options, req, res, rest.slice('shots/'.length), query);
    return;
  }
  const manifest = /^([^/]+)\.json$/.exec(rest);
  if (manifest) {
    const id = manifest[1];
    if (!PROJECT_ID.test(id)) throw new HttpError(404, `"${id}" is not a project id: lowercase letters, digits and hyphens.`);
    sendJson(res, 200, readManifest(path.join(options.manifestsDir(), `${id}.json`), `${id}.json`));
    return;
  }
  throw new HttpError(404, `Nothing at /projects/${rest}.`);
}
