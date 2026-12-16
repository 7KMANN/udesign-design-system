import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { AnswerInput, AnswersFile, ApprovalSet, SetSummary } from './types';
import { MANY_MAX, SET_ID, checkAnswer, checkSet, countAnswered, localStamp, mergeAnswers, readAnswers } from './validate';

// The approval tool's server (ECH-527): routes under /approvals/ that vite.config.ts adds to the dev
// server and to `vite preview`. Node only; the page never imports this file.
//
//   GET  /approvals/                       the sets: [{ id, title, version, created, total, answered, problems? }]
//   GET  /approvals/<id>.json              the set
//   GET  /approvals/<id>.answers.json      its answers ({ id, answers: {} } before the first)
//   GET  /approvals/<id>/<picture>         a picture of the set
//   POST /approvals/<id>/answer            { itemId, verdict, option?, note? }: checked, merged, saved
//   POST /approvals/<id>/answer-many       { answers: [...] }: every one checked first, then all saved
//
// Where answers go: the dev server writes approvals/<id>.answers.json, or UD_APPROVALS_DIR when it is
// set. `vite preview` (the browser tests) writes only when UD_APPROVALS_DIR is set and refuses
// otherwise, so a test never touches the repository's answers. The variable is read on every
// request. A write goes to a temporary file in the same folder, then is renamed over the answers
// file, so a reader never sees half a file; writes to one file wait for each other.

export type ApprovalsMode = 'dev' | 'preview';

export interface ApprovalsOptions {
  /** The repository's approvals/ folder: the sets and their pictures. */
  setsDir: string;
  mode: ApprovalsMode;
  /** UD_APPROVALS_DIR, read on every request; a test passes its own. */
  answersDirEnv?: () => string | undefined;
}

/** Where answers are read, and where they are written (null: saving is off on this server). */
export function answersLocation(mode: ApprovalsMode, setsDir: string, env: string | undefined): { read: string; write: string | null } {
  const dir = env && env.trim() ? path.resolve(env) : null;
  if (dir) return { read: dir, write: dir };
  return { read: setsDir, write: mode === 'dev' ? setsDir : null };
}

class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const PICTURES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};
const BODY_MAX = 256 * 1024;

function send(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(`${JSON.stringify(body, null, 2)}\n`);
}

function readJson(file: string, label: string): unknown {
  let text: string;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch {
    throw new HttpError(404, `No approvals file ${label}.`);
  }
  try {
    return JSON.parse(text.replace(/^﻿/, ''));
  } catch (error) {
    throw new HttpError(422, `${label} is not valid JSON: ${(error as Error).message}`);
  }
}

function loadSet(setsDir: string, id: string): ApprovalSet {
  if (!SET_ID.test(id)) throw new HttpError(404, `"${id}" is not an approvals id: lowercase letters, digits and hyphens.`);
  const raw = readJson(path.join(setsDir, `${id}.json`), `${id}.json`);
  const { set, problems } = checkSet(raw);
  if (!set) throw new HttpError(409, `${id}.json has problems, fix it first: ${problems.join(' ')}`);
  if (set.id !== id) throw new HttpError(409, `${id}.json has the id "${set.id}": the id must match the file name.`);
  return set;
}

function loadAnswers(dir: string, id: string): AnswersFile | null {
  const file = path.join(dir, `${id}.answers.json`);
  if (!fs.existsSync(file)) return null;
  let text: string;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    throw new HttpError(500, `Could not read ${id}.answers.json: ${(error as Error).message}`);
  }
  try {
    return readAnswers(JSON.parse(text.replace(/^﻿/, '')), id);
  } catch (error) {
    throw new HttpError(500, `${id}.answers.json is not valid JSON (${(error as Error).message}): fix it or move it away, then answer again.`);
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Writes the file whole or not at all: a temporary file beside it, then a rename over it. */
export async function writeAtomic(file: string, text: string): Promise<void> {
  const temp = path.join(path.dirname(file), `.${path.basename(file)}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`);
  await fs.promises.writeFile(temp, text, 'utf8');
  // Windows refuses a rename while another program (an editor, a virus scanner) holds the target
  // for a moment: try again a few times before giving up.
  for (let attempt = 0; ; attempt++) {
    try {
      await fs.promises.rename(temp, file);
      return;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (attempt < 5 && (code === 'EPERM' || code === 'EBUSY' || code === 'EACCES')) {
        await wait(25 * (attempt + 1));
        continue;
      }
      await fs.promises.rm(temp, { force: true });
      throw error;
    }
  }
}

// One write at a time per answers file, so two quick clicks never lose one of their answers.
const queues = new Map<string, Promise<unknown>>();
function inTurn<T>(key: string, task: () => Promise<T>): Promise<T> {
  const before = queues.get(key) ?? Promise.resolve();
  const run = before.then(task, task);
  const settled = run.catch(() => undefined);
  queues.set(key, settled);
  void settled.then(() => {
    if (queues.get(key) === settled) queues.delete(key);
  });
  return run;
}

function readBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > BODY_MAX) {
        reject(new HttpError(413, 'The request is too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null'));
      } catch {
        reject(new HttpError(400, 'The request is not JSON.'));
      }
    });
    req.on('error', reject);
  });
}

/** Saves answers to a set: every one checked against the set first; one refused, none saved. */
export async function saveAnswers(options: ApprovalsOptions, id: string, raws: unknown[]): Promise<AnswersFile> {
  const set = loadSet(options.setsDir, id);
  const { write } = answersLocation(options.mode, options.setsDir, options.answersDirEnv?.());
  if (!write) throw new HttpError(403, 'Saving is off on this server: set UD_APPROVALS_DIR to a folder to save answers there (vite preview).');
  const inputs: AnswerInput[] = [];
  for (const raw of raws) {
    const checked = checkAnswer(set, raw);
    if (checked.problem !== undefined) throw new HttpError(400, checked.problem);
    inputs.push(checked.answer);
  }
  const file = path.join(write, `${id}.answers.json`);
  return inTurn(file, async () => {
    await fs.promises.mkdir(write, { recursive: true });
    const merged = mergeAnswers(set, loadAnswers(write, id), inputs, localStamp());
    await writeAtomic(file, `${JSON.stringify(merged, null, 2)}\n`);
    return merged;
  });
}

/** The sets in the folder, newest first, each with how many answers it has. */
export function listSets(options: ApprovalsOptions): SetSummary[] {
  const { read } = answersLocation(options.mode, options.setsDir, options.answersDirEnv?.());
  if (!fs.existsSync(options.setsDir)) return [];
  const ids = fs
    .readdirSync(options.setsDir)
    .filter((name) => name.endsWith('.json') && !name.endsWith('.answers.json'))
    .map((name) => name.slice(0, -'.json'.length))
    .filter((id) => SET_ID.test(id));
  const sets = ids.map((id): SetSummary => {
    let raw: unknown;
    try {
      raw = readJson(path.join(options.setsDir, `${id}.json`), `${id}.json`);
    } catch (error) {
      return { id, title: id, total: 0, answered: 0, problems: [(error as Error).message] };
    }
    const { set, problems } = checkSet(raw);
    const source = (raw ?? {}) as Partial<ApprovalSet>;
    const title = typeof source.title === 'string' ? source.title : id;
    if (set && set.id !== id) problems.push(`The id "${set.id}" must match the file name, ${id}.json.`);
    if (!set || problems.length) return { id, title, total: Array.isArray(source.items) ? source.items.length : 0, answered: 0, problems };
    let answered = 0;
    try {
      answered = countAnswered(set, loadAnswers(read, id)?.answers ?? {});
    } catch (error) {
      return { id, title, version: set.version, created: set.created, total: set.items.length, answered: 0, problems: [(error as Error).message] };
    }
    return { id, title: set.title, version: set.version, created: set.created, total: set.items.length, answered };
  });
  return sets.sort((a, b) => (b.created ?? '').localeCompare(a.created ?? '') || a.id.localeCompare(b.id));
}

function servePicture(setsDir: string, relative: string, res: ServerResponse): void {
  const root = path.resolve(setsDir);
  const file = path.resolve(root, relative);
  const type = PICTURES[path.extname(file).toLowerCase()];
  if (!type || !file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    throw new HttpError(404, `No picture ${relative}.`);
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'no-cache');
  res.end(fs.readFileSync(file));
}

type Next = (error?: unknown) => void;

/** The middleware: everything under /approvals, nothing else. */
export function approvalsMiddleware(options: ApprovalsOptions) {
  return (req: IncomingMessage, res: ServerResponse, next: Next): void => {
    const urlPath = (req.url ?? '').split('?')[0];
    if (urlPath !== '/approvals' && !urlPath.startsWith('/approvals/')) {
      next();
      return;
    }
    void handle(options, req, res, urlPath).catch((error: unknown) => {
      if (error instanceof HttpError) send(res, error.status, { error: error.message });
      else send(res, 500, { error: `The server could not save: ${(error as Error)?.message ?? String(error)}` });
    });
  };
}

async function handle(options: ApprovalsOptions, req: IncomingMessage, res: ServerResponse, urlPath: string): Promise<void> {
  let rest: string;
  try {
    rest = decodeURIComponent(urlPath.slice('/approvals'.length).replace(/^\//, ''));
  } catch {
    throw new HttpError(400, 'The address is not readable.');
  }
  const method = req.method ?? 'GET';
  const reading = method === 'GET' || method === 'HEAD';

  if (rest === '') {
    if (!reading) throw new HttpError(405, 'Use GET.');
    send(res, 200, listSets(options));
    return;
  }

  const action = /^([^/]+)\/(answer|answer-many)$/.exec(rest);
  if (action) {
    if (method !== 'POST') throw new HttpError(405, 'Use POST.');
    const [, id, kind] = action;
    const body = await readBody(req);
    let raws: unknown[];
    if (kind === 'answer') raws = [body];
    else {
      const list = (body as { answers?: unknown } | null)?.answers;
      if (!Array.isArray(list) || !list.length) throw new HttpError(400, 'answer-many takes { answers: [...] } with at least one answer.');
      if (list.length > MANY_MAX) throw new HttpError(413, `answer-many takes at most ${MANY_MAX} answers.`);
      raws = list;
    }
    send(res, 200, await saveAnswers(options, id, raws));
    return;
  }

  if (!reading) throw new HttpError(405, 'Use GET.');

  const answers = /^([^/]+)\.answers\.json$/.exec(rest);
  if (answers) {
    const id = answers[1];
    loadSet(options.setsDir, id);
    const { read } = answersLocation(options.mode, options.setsDir, options.answersDirEnv?.());
    send(res, 200, loadAnswers(read, id) ?? { id, answers: {} });
    return;
  }

  const setFile = /^([^/]+)\.json$/.exec(rest);
  if (setFile) {
    const id = setFile[1];
    if (!SET_ID.test(id)) throw new HttpError(404, `"${id}" is not an approvals id.`);
    send(res, 200, readJson(path.join(options.setsDir, `${id}.json`), `${id}.json`));
    return;
  }

  const picture = /^([^/]+)\/(.+)$/.exec(rest);
  if (picture && SET_ID.test(picture[1])) {
    servePicture(options.setsDir, rest, res);
    return;
  }
  throw new HttpError(404, `Nothing at /approvals/${rest}.`);
}
