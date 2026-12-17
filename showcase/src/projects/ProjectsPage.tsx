import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { EmptyState } from '@/components/ui/empty-state';
import { Field, FieldLabel } from '@/components/ui/field';
import { NativeSelect } from '@/components/ui/native-select';
import { Pressable } from '@/components/ui/pressable';
import { Skeleton } from '@/components/ui/skeleton';
import type { Look, Project, ProjectList, ProjectSummary, Shot, ShotTheme } from './types';
import { checkProject, cropRows, defaultPair, lookOf, rowsOf, shotUrl, themesOf, widthsOf } from './manifest';
import type { Row, Side } from './manifest';
import './projects.css';

// The projects gallery (ECH-580, projects/README.md): the products the design system applies to, their
// screens before and after. ?projects lists them; ?projects=<id> opens one, with its width, theme and
// the two looks it compares in the address (&width=1280&theme=dark&before=v4&after=v5).
//
// An operations screen, phone first, built as the approval tool is: a simple column, not AppShell (a
// review surface of the showcase, not a product screen). On a desk the two looks sit side by side;
// under 768px one above the other. A frame shows the screen's first window, cut on the server, and
// "Whole page" shows all of it. The feedback floor: every control is the registry's and presses; a
// filter redraws the frames at once, each with a placeholder until its picture arrives.

const PARAMS = new URLSearchParams(window.location.search);
const THEME_LABEL: Record<ShotTheme, string> = { light: 'Light', dark: 'Dark' };

async function request<T>(url: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { cache: 'no-store' });
  } catch {
    throw new Error('The showcase server does not answer. Is it still running?');
  }
  const data = (await response.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!response.ok || data === null) throw new Error(data?.error ?? `The server answered ${response.status}.`);
  return data;
}

/** The look of the gallery's document: operations, set once on the root (AGENTS.md rule 6); the theme follows the shots'. */
function useRootLook(title: string, theme: ShotTheme) {
  useLayoutEffect(() => {
    // design-ok: the gallery is an operations screen; this route sets the profile once.
    document.documentElement.dataset.design = 'operations';
  }, []);
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    document.title = title;
  }, [title]);
}

export default function ProjectsPage({ id }: { id: string }) {
  return id ? <ProjectLoader id={id} /> : <ProjectIndex />;
}

function ShowcaseLink() {
  return (
    <Button variant="link" size="compact" className="justify-self-start px-0" render={<a href="/" />}>
      Showcase
    </Button>
  );
}

// ---------------------------------------------------------------------------------------------
// ?projects: the list

function ProjectIndex() {
  useRootLook('Projects', PARAMS.get('theme') === 'dark' ? 'dark' : 'light');
  const [state, setState] = useState<{ list?: ProjectList; error?: string }>({});
  const load = useCallback(() => {
    setState({});
    request<ProjectList>('/projects/').then(
      (list) => setState({ list }),
      (error: Error) => setState({ error: error.message }),
    );
  }, []);
  useEffect(load, [load]);

  return (
    <main className="mx-auto grid w-full max-w-[90rem] gap-4 px-4 py-6 md:px-6">
      <ShowcaseLink />
      <h1 className="ud-h1 m-0">Projects</h1>
      <p className="m-0 max-w-[72ch] text-[var(--muted-foreground)]">The products the design system applies to, and how each one looked before. Pick one to see its screens.</p>
      {state.list && !state.list.rootFound ? <MissingFolder root={state.list.root} /> : null}
      {state.error ? (
        <EmptyState cause="error" lang="en" description={state.error} onRetry={load} />
      ) : !state.list ? (
        <p role="status" className="m-0">
          Loading the projects
        </p>
      ) : state.list.projects.length === 0 ? (
        <EmptyState cause="nothing-yet" lang="en" title="No projects yet" description="projects/README.md says how to add one with one command." />
      ) : (
        <ul className="projects-cards m-0 grid list-none gap-4 p-0" aria-label="Projects">
          {state.list.projects.map((project) => (
            <li key={project.id} className="grid">
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function MissingFolder({ root }: { root: string }) {
  return (
    <Alert tone="warning">
      <AlertTitle>The screenshots folder is not there</AlertTitle>
      <AlertDescription>
        The showcase reads them from {root}. Start it with UD_PROJECTS_SHOTS_DIR set to the folder that holds them.
      </AlertDescription>
    </Alert>
  );
}

function ProjectCard({ project }: { project: ProjectSummary }) {
  const cover = project.cover;
  const looks = project.compare === 'looks' ? `${project.looks.length - 1} looks to compare` : project.looks.join(', then ');
  return (
    <Pressable className="grid content-start gap-3 rounded-[var(--radius-lg)] bg-[var(--card)] p-3 text-[var(--card-foreground)]" render={<a href={`?projects=${encodeURIComponent(project.id)}`} data-testid="project-card" />}>
      <span className="projects-cover" aria-hidden="true">
        {cover ? <ShotImage shot={cover} rows={cropRows(cover)} alt="" fit /> : null}
      </span>
      <span className="grid gap-1 px-1 pb-1">
        <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="ud-h3">{project.name}</span>
          {project.version ? <span className="text-[length:var(--text-sm)] text-[var(--muted-foreground)]">{project.version}</span> : null}
        </span>
        {project.what ? <span className="text-[length:var(--text-sm)] text-[var(--muted-foreground)]">{project.what}</span> : null}
        {project.problems ? (
          <span className="grid gap-1">
            <Badge tone="warning" variant="icon">
              Needs fixing before it can open
            </Badge>
            <span className="text-[length:var(--text-sm)] text-[var(--muted-foreground)]">{project.problems.slice(0, 3).join(' ')}</span>
          </span>
        ) : (
          <span className="text-[length:var(--text-sm)]">
            <span className="[font-variant-numeric:tabular-nums]">{project.screens}</span> screens: {looks}
          </span>
        )}
      </span>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------------------------
// ?projects=<id>: one project

function ProjectLoader({ id }: { id: string }) {
  const [state, setState] = useState<{ project?: Project; problems?: string[]; error?: string; root?: ProjectList }>({});
  const load = useCallback(() => {
    setState({});
    Promise.all([request<unknown>(`/projects/${encodeURIComponent(id)}.json`), request<ProjectList>('/projects/').catch(() => undefined)]).then(
      ([raw, list]) => {
        const { project, problems } = checkProject(raw);
        if (project && project.id !== id) setState({ problems: [`The manifest's id is "${project.id}": it must match its file name, ${id}.json.`] });
        else setState(project ? { project, root: list } : { problems });
      },
      (error: Error) => setState({ error: error.message }),
    );
  }, [id]);
  useEffect(load, [load]);

  if (state.project) return <ProjectView project={state.project} rootMissing={state.root && !state.root.rootFound ? state.root.root : null} />;
  return <ProjectState id={id} state={state} onRetry={load} />;
}

function ProjectState({ id, state, onRetry }: { id: string; state: { problems?: string[]; error?: string }; onRetry: () => void }) {
  useRootLook(`Project: ${id}`, PARAMS.get('theme') === 'dark' ? 'dark' : 'light');
  return (
    <main className="mx-auto grid w-full max-w-3xl gap-4 px-4 py-6 md:px-6">
      <AllProjectsLink />
      <h1 className="ud-h1 m-0">Project: {id}</h1>
      {state.error ? (
        <EmptyState cause="error" lang="en" description={state.error} onRetry={onRetry} />
      ) : state.problems ? (
        <Alert tone="danger">
          <AlertTitle>projects/{id}.json needs fixing before it can open</AlertTitle>
          <AlertDescription>
            <ul className="m-0 grid gap-1 ps-5">
              {state.problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : (
        <p role="status" className="m-0">
          Loading the project
        </p>
      )}
    </main>
  );
}

function AllProjectsLink() {
  return (
    <Button variant="link" size="compact" className="justify-self-start px-0" render={<a href="?projects" />}>
      All projects
    </Button>
  );
}

interface View {
  width: number;
  theme: ShotTheme;
  before: string;
  after: string;
}

/** The address's view, where it names one the project has; the project's defaults otherwise. */
function initialView(project: Project): View {
  const widths = widthsOf(project);
  const themes = themesOf(project);
  const [before, after] = defaultPair(project);
  const width = Number(PARAMS.get('width'));
  const theme = PARAMS.get('theme') as ShotTheme;
  const look = (key: string, fallback: string) => {
    const value = PARAMS.get(key);
    return value && lookOf(project, value) ? value : fallback;
  };
  const view = {
    // Phone first: the narrowest width, as the approval tool shows the phone first.
    width: widths.includes(width) ? width : widths[0],
    theme: themes.includes(theme) ? theme : themes[0],
    before: look('before', before),
    after: look('after', after),
  };
  return view.before === view.after ? { ...view, before, after } : view;
}

/** Writes the view into the address, so a link opens the same screens; defaults stay out. */
function writeAddress(project: Project, view: View) {
  const [before, after] = defaultPair(project);
  const params = [`projects=${encodeURIComponent(project.id)}`];
  if (view.width !== widthsOf(project)[0]) params.push(`width=${view.width}`);
  if (view.theme !== 'light') params.push(`theme=${view.theme}`);
  if (view.before !== before) params.push(`before=${encodeURIComponent(view.before)}`);
  if (view.after !== after) params.push(`after=${encodeURIComponent(view.after)}`);
  window.history.replaceState(window.history.state, '', `?${params.join('&')}`);
}

function lookName(look: Look | undefined): string {
  if (!look) return '';
  return look.version && look.version !== look.label ? `${look.label}, ${look.version}` : look.label;
}

function ProjectView({ project, rootMissing }: { project: Project; rootMissing: string | null }) {
  const [view, setView] = useState<View>(() => initialView(project));
  const [whole, setWhole] = useState<ReadonlySet<string>>(() => new Set());
  useRootLook(project.name, view.theme);
  useEffect(() => writeAddress(project, view), [project, view]);

  const widths = widthsOf(project);
  const themes = themesOf(project);
  const rows = useMemo(() => rowsOf(project, view.before, view.after, view.width, view.theme), [project, view]);
  const beforeLook = lookOf(project, view.before);
  const afterLook = lookOf(project, view.after);
  const change = (next: Partial<View>) => setView((current) => ({ ...current, ...next }));
  const toggleWhole = (id: string) =>
    setWhole((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="flex min-h-svh flex-col bg-[var(--background)] text-[var(--foreground)]">
      <header className="border-b border-[var(--border)] bg-[var(--card)] px-4 py-4 md:px-6">
        <div className="mx-auto grid w-full max-w-[90rem] gap-3">
          <AllProjectsLink />
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="ud-h1 m-0">{project.name}</h1>
            <span className="text-[var(--muted-foreground)]">On {project.version}</span>
          </div>
          <p className="m-0 max-w-[72ch] text-[var(--muted-foreground)]">{project.what}</p>
          {project.looks.length > 2 ? <LookPickers project={project} view={view} onChange={change} /> : null}
        </div>
      </header>

      {/* The filters stay in reach while the screens scroll: sticky at the top, one row on a phone. */}
      <section aria-label="Filters" className="sticky top-0 z-[1] border-b border-[var(--border)] bg-[var(--card)] px-4 py-2 md:px-6" data-testid="project-filters">
        <div className="mx-auto flex w-full max-w-[90rem] flex-wrap items-center gap-x-4 gap-y-2">
          {widths.length > 1 ? (
            <ChoiceGroup
              variant="segmented"
              aria-label="Width"
              choices={widths.map((width) => ({ value: String(width), label: String(width) }))}
              value={String(view.width)}
              onValueChange={(value) => change({ width: Number(value) })}
            />
          ) : null}
          {themes.length > 1 ? (
            <ChoiceGroup
              variant="segmented"
              aria-label="Theme"
              choices={themes.map((theme) => ({ value: theme, label: THEME_LABEL[theme] }))}
              value={view.theme}
              onValueChange={(value) => change({ theme: value as ShotTheme })}
            />
          ) : null}
          <p className="m-0 text-[length:var(--text-sm)] text-[var(--muted-foreground)]" aria-live="polite" data-testid="project-count">
            <span className="[font-variant-numeric:tabular-nums]">{rows.length}</span> of <span className="[font-variant-numeric:tabular-nums]">{project.screens.length}</span> screens at {view.width}, {view.theme}
          </p>
        </div>
      </section>

      <main className="flex-1 px-4 py-6 md:px-6">
        <div className="mx-auto grid w-full max-w-[90rem] gap-8">
          {rootMissing ? <MissingFolder root={rootMissing} /> : null}
          {rows.length === 0 ? (
            <EmptyState
              cause="no-results"
              lang="en"
              title={`No screen at ${view.width} in ${view.theme}`}
              description={`${lookName(beforeLook)} and ${lookName(afterLook)} have no shot at this width and theme.`}
              onClear={() => change({ width: widths[0], theme: themes[0] })}
            />
          ) : (
            rows.map((row) => (
              <ScreenPair key={row.screen.id} row={row} before={beforeLook} after={afterLook} whole={whole.has(row.screen.id)} onWhole={() => toggleWhole(row.screen.id)} />
            ))
          )}
        </div>
      </main>
    </div>
  );
}

/** The two looks compared, when the project has more than two: any look before, any look after. */
function LookPickers({ project, view, onChange }: { project: Project; view: View; onChange: (next: Partial<View>) => void }) {
  const beforeId = useId();
  const afterId = useId();
  const after = lookOf(project, view.after);
  // Looks to choose between are all on one release: their names alone, so a phone shows them whole.
  const optionName = (look: Look) => (project.compare === 'looks' ? look.label : lookName(look));
  // Choosing the look already on the other side swaps the two, so the pair never compares a look with itself.
  const pick = (side: 'before' | 'after', value: string) => {
    const other = side === 'before' ? 'after' : 'before';
    onChange(value === view[other] ? { [side]: value, [other]: view[side] } : { [side]: value });
  };
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-end gap-3">
        <Field className="min-w-0 flex-1 md:max-w-xs">
          <FieldLabel htmlFor={beforeId}>{project.compare === 'looks' ? 'Compare' : 'Before'}</FieldLabel>
          <NativeSelect id={beforeId} value={view.before} onChange={(event) => pick('before', event.target.value)} data-testid="project-before">
            {project.looks.map((look) => (
              <option key={look.id} value={look.id}>
                {optionName(look)}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field className="min-w-0 flex-1 md:max-w-xs">
          <FieldLabel htmlFor={afterId}>{project.compare === 'looks' ? 'With' : 'After'}</FieldLabel>
          <NativeSelect id={afterId} value={view.after} onChange={(event) => pick('after', event.target.value)} data-testid="project-after">
            {project.looks.map((look) => (
              <option key={look.id} value={look.id}>
                {optionName(look)}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>
      {after?.note ? <p className="m-0 max-w-[72ch] text-[length:var(--text-sm)]">{after.note}</p> : null}
    </div>
  );
}

function ScreenPair({ row, before, after, whole, onWhole }: { row: Row; before?: Look; after?: Look; whole: boolean; onWhole: () => void }) {
  const titleId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const cut = [row.before, row.after].some((side) => side && cropRows(side.shot) !== null);
  const toggle = () => {
    // Back to the first window: the page shrinks above the reader, so bring the screen's title back into view.
    if (whole) requestAnimationFrame(() => sectionRef.current?.scrollIntoView({ block: 'nearest' }));
    onWhole();
  };
  return (
    <section ref={sectionRef} className="grid scroll-mt-20 gap-3" aria-labelledby={titleId} data-testid="project-screen" data-screen={row.screen.id}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h2 id={titleId} className="ud-h3 m-0">
          {row.screen.title}
        </h2>
        {/* Repeated on every screen, so secondary (AGENTS.md rule 5). */}
        {cut ? (
          <Button variant="secondary" size="compact" aria-pressed={whole} onClick={toggle} data-testid="project-whole">
            Whole page
          </Button>
        ) : null}
      </div>
      <div className="projects-pair">
        <ShotFrame side={row.before} look={before} title={row.screen.title} whole={whole} />
        <ShotFrame side={row.after} look={after} title={row.screen.title} whole={whole} />
      </div>
    </section>
  );
}

function ShotFrame({ side, look, title, whole }: { side: Side | null; look?: Look; title: string; whole: boolean }) {
  const name = lookName(look);
  if (!side) {
    return (
      <figure className="m-0 grid min-w-0 content-start gap-2">
        <figcaption className="text-[length:var(--text-sm)] font-medium">{name}</figcaption>
        <p className="projects-missing m-0" data-testid="project-missing">
          No shot of this screen in {look?.label ?? 'this look'}
        </p>
      </figure>
    );
  }
  const { shot, fallback } = side;
  const rows = whole ? null : cropRows(shot);
  return (
    <figure className="m-0 grid min-w-0 content-start gap-2" data-testid="project-shot" data-look={shot.look}>
      <figcaption className="text-[length:var(--text-sm)]">
        <span className="font-medium">{name}</span>
        {fallback ? <span className="text-[var(--muted-foreground)]">: light, no dark shot</span> : null}
      </figcaption>
      <div className="projects-frame" style={{ '--shot-width': `${shot.width}px` } as CSSProperties}>
        <ShotImage key={`${shot.src}|${rows ?? 'all'}`} shot={shot} rows={rows} alt={`${title}, ${look?.label ?? shot.look}, ${shot.width}, ${fallback ? 'light' : shot.theme}${rows ? ', first screen' : ''}`} />
      </div>
    </figure>
  );
}

/** A shot, its first `rows` rows when given, with a placeholder until it arrives and a line if it fails. */
function ShotImage({ shot, rows, alt, fit = false }: { shot: Shot; rows: number | null; alt: string; fit?: boolean }) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  return (
    <>
      {state === 'loading' ? <Skeleton className="projects-placeholder" /> : null}
      {state === 'failed' ? (
        <span className="projects-failed" role="img" aria-label={`${alt}: could not load`}>
          Could not load {shot.src}
        </span>
      ) : (
        <img
          src={shotUrl(shot, rows)}
          alt={alt}
          width={shot.w}
          height={rows ?? shot.h}
          loading="lazy"
          decoding="async"
          className={fit ? 'projects-cover-image' : 'projects-image'}
          data-state={state}
          onLoad={() => setState('ready')}
          onError={() => setState('failed')}
        />
      )}
    </>
  );
}
