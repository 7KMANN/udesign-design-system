import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ChangeEvent, CSSProperties } from 'react';
import proposalIndex from '../../proposals/index.json';
import { Analytics } from './pages/Analytics';
import { Dashboard } from './pages/Dashboard';
import { KitchenSink } from './pages/KitchenSink';
import { Login } from './pages/Login';
import { Print } from './pages/Print';
import { TaskTool } from './pages/TaskTool';
import { OpsBoard } from './pages/ops/OpsBoard';
import { OpsCosts } from './pages/ops/OpsCosts';
import { OpsFloor } from './pages/ops/OpsFloor';
import { OpsQueue } from './pages/ops/OpsQueue';
import { OpsRecord } from './pages/ops/OpsRecord';
import { OpsTable } from './pages/ops/OpsTable';
import { OpsCommands } from './pages/ops/commands';
import { COMPONENTS } from './workbench';
import { Workbench, type WorkbenchPage } from './workbench/Workbench';
import { DENSITIES, defaultWorkbench, readWorkbench, validWorkbench, workbenchQuery, type Density, type WorkbenchView } from './workbench/params';

// The approval tool (ECH-527, approvals/README.md), loaded only for ?approve.
const ApprovalsPage = lazy(() => import('./approvals/ApprovalsPage'));
// The projects gallery (ECH-580, projects/README.md), loaded only for ?projects.
const ProjectsPage = lazy(() => import('./projects/ProjectsPage'));

type Page =
  | 'system'
  | 'login'
  | 'dashboard'
  | 'analytics'
  | 'task'
  | 'print'
  | 'ops-queue'
  | 'ops-record'
  | 'ops-table'
  | 'ops-floor'
  // Wave 5 slice 1 (W5-01): stubs that slices 3 and 4 build.
  | 'ops-board'
  | 'ops-costs';

const PAGES: Page[] = ['system', 'login', 'dashboard', 'analytics', 'task', 'print', 'ops-queue', 'ops-record', 'ops-table', 'ops-floor', 'ops-board', 'ops-costs'];
// Real operations screens (ECH-527): they live in the operations profile.
const OPERATIONS_PAGES: Page[] = ['task', 'ops-queue', 'ops-record', 'ops-table', 'ops-floor', 'ops-board', 'ops-costs'];
// W3-32 (D-94, proposed): Ctrl or Cmd+K opens the command menu on these screens.
const COMMAND_PAGES: Page[] = ['ops-queue', 'ops-record', 'ops-table', 'ops-floor', 'ops-board', 'ops-costs'];
// The pages as the workbench rail lists them. Every page is built from registry parts (W2-35,
// Δ-117): the showcase's own imitation Card, Badge and Button are gone.
const RAIL_PAGES: WorkbenchPage[] = [
  { id: 'system', label: 'System matrix' },
  { id: 'login', label: 'Form and focus' },
  { id: 'dashboard', label: 'Metrics and collection' },
  { id: 'analytics', label: 'Charts and entities' },
  { id: 'task', label: 'Task tool' },
  { id: 'print', label: 'Print' },
  { id: 'ops-queue', label: 'Job queue and peek' },
  { id: 'ops-record', label: 'Project record' },
  { id: 'ops-table', label: 'Table and density' },
  { id: 'ops-floor', label: 'Shop Floor, phone press screen' },
  // Wave 5 (W5-01): slice 3 builds the board, slice 4 the cost tables' edit grid.
  { id: 'ops-board', label: 'Job board' },
  { id: 'ops-costs', label: 'Cost tables' },
];
// The Page select names a workbench component as component:<name>.
const COMPONENT_OPTION = 'component:';
type Viewport = 'desktop' | 'tablet' | 'mobile';
const VIEWPORTS: Viewport[] = ['desktop', 'tablet', 'mobile'];
type Design = 'presentation' | 'operations';
const DESIGNS: Design[] = ['presentation', 'operations'];
type Theme = 'light' | 'dark';
const THEMES: Theme[] = ['light', 'dark'];
/**
 * The Density control (D-70, D-11 amended): the app-wide Appearance setting, written on <html>.
 * "default" is the person who has not chosen: no data-density, so each screen takes its product's
 * own density and the production table opens compact. "standard" is the person's explicit 44px
 * choice, data-density="default", which wins on every screen. The workbench's specimen knows only
 * default and compact: there "standard" is its default. The floor density is gone (Kaleb,
 * 2026-12-12: "Yep remove floor"; Δ-142): an old density=floor address opens on Product default.
 */
type RootDensity = Density | 'standard';
const ROOT_DENSITIES: readonly RootDensity[] = ['default', 'standard', 'compact'];
const DENSITY_LABEL: Record<RootDensity, string> = { default: 'Product default', standard: 'Standard', compact: 'Compact' };
const specimenDensity = (density: RootDensity): Density => (density === 'standard' ? 'default' : density);
/** The single view: the resized box, or one iframe at the viewport's true width. */
type SingleView = 'inline' | 'frame';
type ProposalStatus = 'none' | 'loading' | 'ready' | 'missing';

interface Proposal {
  slug: string;
  name: string;
  pitch: string;
  recommended: boolean;
  /** An option on a proposal for an open question: the question, and the option's own words. */
  question?: string;
  option?: string;
}

/** What one preview shows. The single view and every compare frame each hold one. */
interface ViewState {
  page: Page;
  design: Design;
  theme: Theme;
  /** data-density on <html> (D-70). On the workbench it is the specimen's, as workbench.density. */
  density: RootDensity;
  viewport: Viewport;
  tokens: string;
  proposal: string;
  /** ?component=<name> and the workbench's controls; null on a page. */
  workbench: WorkbenchView | null;
}

interface FrameChoice {
  tokens: string;
  proposal: string;
}

declare global {
  interface Window {
    UD_VERSIONS?: string[];
  }
}

const VIEWPORT_PX: Record<Viewport, number> = {
  desktop: 1200,
  tablet: 768,
  mobile: 375,
};

const CURRENT = 'current';
const VERSION_PATTERN = /^v\d+\.\d+\.\d+$/;
const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

// Live proposals only, those with no status (proposals/README.md): the recommended one first, the
// rest in the index's order. A retired slug in an address falls back to no overlay (W1-08).
const PROPOSALS: Proposal[] = (proposalIndex as Proposal[])
  .filter((proposal) => SLUG_PATTERN.test(proposal.slug) && proposal.slug !== 'none' && !('status' in proposal))
  .sort((a, b) => Number(b.recommended) - Number(a.recommended));
const RECOMMENDED = (PROPOSALS.find((proposal) => proposal.recommended) ?? PROPOSALS[0])?.slug ?? '';
const findProposal = (slug: string) => PROPOSALS.find((proposal) => proposal.slug === slug);
const proposalLabel = (proposal: Proposal) =>
  proposal.recommended && !/recommended/i.test(proposal.name) ? `${proposal.name} (recommended)` : proposal.name;

// A release built but not yet tagged has no snapshot in history/. Its tokens are frozen under
// showcase/public/frozen/ from the commit that holds them (wave 1 plan section 5), so a compare can
// show it. Once the release has its snapshot, the picker uses history/ and the entry here goes.
const FROZEN: Record<string, string> = { 'v3.10.0': 'frozen/v3.10.0/tokens.css' };
const FROZEN_VERSIONS = Object.keys(FROZEN);
const tokensHref = (tokens: string) =>
  tokens === CURRENT ? '../dist/tokens.css' : (FROZEN[tokens] ?? `../history/${tokens}/tokens.css`);
const proposalHref = (slug: string) => `../proposals/${slug}/tokens.css`;
const tokensLabel = (tokens: string) => (tokens === CURRENT ? 'current worktree' : FROZEN[tokens] ? `${tokens} (frozen)` : tokens);

// Same-origin messages between the showcase and the frames it embeds.
const MESSAGE = {
  state: 'ud-showcase:state',
  ready: 'ud-showcase:ready',
  status: 'ud-showcase:status',
  key: 'ud-showcase:key',
} as const;

const oneOf = <T extends string>(value: unknown, allowed: readonly T[]): T | null =>
  allowed.includes(value as T) ? (value as T) : null;
const validTokens = (value: unknown): string | null =>
  value === CURRENT || (typeof value === 'string' && VERSION_PATTERN.test(value)) ? value : null;
const validProposal = (value: unknown): string | null => {
  if (value === 'none' || value === '') return '';
  return typeof value === 'string' && findProposal(value) ? value : null;
};

const getInitialViewport = (): Viewport => {
  if (window.innerWidth <= 480) return 'mobile';
  if (window.innerWidth <= 900) return 'tablet';
  return 'desktop';
};

function withThirdFrame(frames: FrameChoice[]): FrameChoice[] {
  const shown = new Set(frames.map((frame) => frame.proposal));
  const next = PROPOSALS.find((proposal) => !shown.has(proposal.slug))?.slug ?? '';
  return [...frames, { tokens: CURRENT, proposal: next }];
}

// Turning compare on: the frozen release before the worktree, when one is frozen (v3.10.0 against
// wave 1); otherwise the worktree as it is on the left, the recommended proposal on the right.
const defaultFrames = (): FrameChoice[] =>
  FROZEN_VERSIONS.length
    ? [
        { tokens: FROZEN_VERSIONS[0], proposal: '' },
        { tokens: CURRENT, proposal: '' },
      ]
    : [
        { tokens: CURRENT, proposal: '' },
        { tokens: CURRENT, proposal: RECOMMENDED },
      ];

function parseFrames(value: string | null): FrameChoice[] | null {
  if (!value) return null;
  const frames = value.split(',').map((part) => {
    const [tokens, proposal] = part.split(':');
    const validT = validTokens(tokens);
    const validP = validProposal(proposal ?? 'none');
    return validT !== null && validP !== null ? { tokens: validT, proposal: validP } : null;
  });
  if (frames.length < 2 || frames.length > 3 || frames.some((frame) => frame === null)) return null;
  return frames as FrameChoice[];
}

/**
 * ?lang=fr shows the task tool in French (wave 2 slice 3), so its toasts' "Annuler" can be checked.
 * Read once: the language is the page's, not a control's, and every address the showcase writes
 * keeps it.
 */
const PAGE_LANG: 'fr' | undefined = new URLSearchParams(window.location.search).get('lang') === 'fr' ? 'fr' : undefined;

/** Today's defaults, unless the address names the view. */
function readUrlState(search: string = window.location.search) {
  const params = new URLSearchParams(search);
  const page = oneOf(params.get('page'), PAGES) ?? 'system';
  return {
    embed: params.get('embed') === '1',
    page,
    design: oneOf(params.get('design'), DESIGNS) ?? (OPERATIONS_PAGES.includes(page) ? 'operations' : 'presentation'),
    theme: oneOf(params.get('theme'), THEMES) ?? 'light',
    density: oneOf(params.get('density'), ROOT_DENSITIES) ?? 'default',
    viewport: oneOf(params.get('viewport'), VIEWPORTS) ?? getInitialViewport(),
    tokens: validTokens(params.get('tokens')) ?? CURRENT,
    proposal: validProposal(params.get('proposal')) ?? '',
    single: (params.get('frame') === '1' ? 'frame' : 'inline') as SingleView,
    compare: params.get('compare') === '1',
    frames: parseFrames(params.get('frames')) ?? defaultFrames(),
    workbench: readWorkbench(params),
  };
}

function toQuery(view: ViewState): string {
  return [
    `page=${view.page}`,
    `design=${view.design}`,
    `theme=${view.theme}`,
    // On the workbench the density is the specimen's, and workbenchQuery writes it.
    ...(!view.workbench && view.density !== 'default' ? [`density=${view.density}`] : []),
    `viewport=${view.viewport}`,
    `tokens=${view.tokens}`,
    ...(view.proposal ? [`proposal=${view.proposal}`] : []),
    ...(PAGE_LANG && view.page === 'task' ? [`lang=${PAGE_LANG}`] : []),
    ...workbenchQuery(view.workbench),
  ].join('&');
}

/**
 * The params the showcase writes itself. Any other param belongs to the page it shows (W3-20: a
 * list's filters, search, sort and page in the address, view-state.ts), and the showcase keeps it,
 * raw, until the page or the component changes.
 */
const SHOWCASE_PARAMS = new Set(['embed', 'page', 'design', 'theme', 'density', 'viewport', 'tokens', 'proposal', 'lang', 'frame', 'compare', 'frames', 'component', 'quadrants', 'surface', 'measure', 'approve']);
const isShowcaseParam = (key: string) => SHOWCASE_PARAMS.has(key) || COMPONENTS.some((spec) => spec.axes[1]?.name === key);
/** A page's own params in an address: "status=hold,production&q=caps". */
const ownParams = (search: string) =>
  search
    .replace(/^\?/, '')
    .split('&')
    .filter((pair) => pair && !isShowcaseParam(decodeURIComponent(pair.split('=')[0])))
    .join('&');
/** The page's own params, as written in the address now. */
const pageParams = () => ownParams(window.location.search);

const embedSrc = (view: ViewState, own: string = pageParams()) => `?embed=1&${toQuery(view)}${own ? `&${own}` : ''}`;

function stepProposal(current: string, step: number): string {
  // With no live proposal the brackets do nothing (W1-15).
  if (!PROPOSALS.length) return current;
  const order = ['', ...PROPOSALS.map((proposal) => proposal.slug)];
  const index = Math.max(0, order.indexOf(current));
  return order[(index + step + order.length) % order.length];
}

// A shortcut never fires while focus is in a field, a list that is open, or a dialog.
function isFieldTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="combobox"], [role="listbox"], [role="textbox"], [role="searchbox"], [role="spinbutton"], [role="slider"], [role="menu"], [role="dialog"], [role="alertdialog"]',
    ),
  );
}

const SHORTCUT_KEYS = new Set(['t', 'p', 'c', ...(PROPOSALS.length ? ['[', ']'] : [])]);

function shortcutFor(event: KeyboardEvent): string | null {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return null;
  if (isFieldTarget(event.target)) return null;
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  return SHORTCUT_KEYS.has(key) ? key : null;
}

/**
 * Points #tokens-link at the chosen tokens and lays the proposal over them: a second
 * stylesheet, #proposal-link, directly after the tokens link. A proposal whose stylesheet is not
 * written yet fails soft and reports "missing".
 */
function useStylesheets(tokens: string, proposal: string): ProposalStatus {
  const [status, setStatus] = useState<ProposalStatus>(proposal ? 'loading' : 'none');

  useEffect(() => {
    const tokensLink = document.getElementById('tokens-link') as HTMLLinkElement | null;
    const href = tokensHref(tokens);
    if (tokensLink && tokensLink.getAttribute('href') !== href) tokensLink.setAttribute('href', href);

    let overlay = document.getElementById('proposal-link') as HTMLLinkElement | null;
    if (!proposal) {
      overlay?.remove();
      setStatus('none');
      return;
    }
    if (!overlay) {
      overlay = document.createElement('link');
      overlay.id = 'proposal-link';
      overlay.rel = 'stylesheet';
    }
    if (tokensLink && tokensLink.nextElementSibling !== overlay) tokensLink.after(overlay);
    else if (!overlay.isConnected) document.head.appendChild(overlay);

    const link = overlay;
    const next = proposalHref(proposal);
    if (link.getAttribute('href') !== next) {
      link.dataset.state = 'loading';
      link.setAttribute('href', next);
    } else if (link.dataset.state !== 'missing' && link.sheet) {
      link.dataset.state = 'ready';
    }
    const sync = () => setStatus((link.dataset.state as ProposalStatus | undefined) ?? 'loading');
    const onLoad = () => {
      link.dataset.state = 'ready';
      sync();
    };
    const onError = () => {
      link.dataset.state = 'missing';
      sync();
    };
    link.addEventListener('load', onLoad);
    link.addEventListener('error', onError);
    sync();
    return () => {
      link.removeEventListener('load', onLoad);
      link.removeEventListener('error', onError);
    };
  }, [tokens, proposal]);

  return proposal ? status : 'none';
}

function TokenOptions({ versions }: { versions: string[] }) {
  // A frozen release the history does not hold yet is listed first, as "<version> (frozen)".
  const frozen = FROZEN_VERSIONS.filter((version) => !versions.includes(version));
  return (
    <>
      <option value={CURRENT}>Current worktree</option>
      {frozen.map((version) => (
        <option key={version} value={version}>{`${version} (frozen)`}</option>
      ))}
      {versions.map((version) => (
        <option key={version} value={version}>{version}</option>
      ))}
    </>
  );
}

function ProposalOptions() {
  return (
    <>
      <option value="">None</option>
      {PROPOSALS.map((proposal) => (
        <option key={proposal.slug} value={proposal.slug}>{proposalLabel(proposal)}</option>
      ))}
    </>
  );
}

/**
 * The showcase itself in an iframe (?embed=1) at the viewport's true width, so media queries answer
 * as on the device. Scaled down with a transform when the column is narrower. The address is read
 * once; every later change is posted into the running frame, so a theme flip repaints in place.
 */
function DeviceFrame({
  view,
  title,
  index,
  testId,
  onStatus,
  params,
}: {
  view: ViewState;
  title: string;
  index: number;
  testId: string;
  onStatus?: (index: number, status: ProposalStatus) => void;
  /** The page's own params, when they are not the address's (AddressFrame). */
  params?: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [src] = useState(() => embedSrc(view, params));
  const [scale, setScale] = useState(1);
  const [ready, setReady] = useState(false);
  const width = VIEWPORT_PX[view.viewport];
  const viewRef = useRef(view);
  viewRef.current = view;

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const available = stage.clientWidth;
      if (available > 0) setScale(Math.min(1, available / width));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [width]);

  const post = useCallback(() => {
    frameRef.current?.contentWindow?.postMessage({ type: MESSAGE.state, state: viewRef.current }, window.location.origin);
  }, []);

  const workbenchKey = workbenchQuery(view.workbench).join('&');
  useEffect(post, [post, view.page, view.design, view.theme, view.density, view.viewport, view.tokens, view.proposal, workbenchKey]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type === MESSAGE.ready) {
        setReady(true);
        post();
      }
      if (event.data?.type === MESSAGE.status) onStatus?.(index, event.data.status as ProposalStatus);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [post, onStatus, index]);

  return (
    <div className="showcase-device-stage" ref={stageRef}>
      <div
        className="showcase-device"
        style={{ inlineSize: `${Math.floor(width * scale)}px`, '--frame-scale': scale } as CSSProperties}
        data-scale={scale.toFixed(2)}
      >
        {!ready && (
          <p className="showcase-device-loading" role="status">
            Loading frame
          </p>
        )}
        <iframe
          ref={frameRef}
          src={src}
          title={title}
          width={width}
          className="showcase-device-frame"
          data-testid={testId}
        />
      </div>
    </div>
  );
}

/**
 * A DeviceFrame of a showcase address ("?page=ops-queue&design=operations"), in the theme and at the
 * width given: the approval tool's frames (ECH-527). The address is read once, with its own page
 * params; a later theme or width is posted into the running frame, as the compare frames' are.
 */
export function AddressFrame({
  address,
  theme,
  viewport,
  title,
  testId,
}: {
  address: string;
  theme: 'light' | 'dark';
  viewport: 'desktop' | 'tablet' | 'mobile';
  title: string;
  testId: string;
}) {
  const [frame] = useState(() => ({ state: readUrlState(address), params: ownParams(address) }));
  const { state } = frame;
  const view: ViewState = {
    page: state.page,
    design: state.design,
    theme,
    density: state.density,
    viewport,
    tokens: state.tokens,
    proposal: state.proposal,
    workbench: state.workbench,
  };
  return <DeviceFrame view={view} params={frame.params} title={title} index={0} testId={testId} />;
}

// ?approve opens the approval tool (ECH-527) before the page router: it is not a page (not in PAGES),
// so no page, control or address of the showcase changes. ?approve alone lists the sets.
const APPROVE = new URLSearchParams(window.location.search).get('approve');
// ?projects opens the projects gallery (ECH-580) the same way: ?projects lists them, ?projects=<id> opens one.
const PROJECTS = new URLSearchParams(window.location.search).get('projects');

export default function App() {
  if (APPROVE !== null) {
    return (
      <Suspense fallback={<p role="status" className="p-6">Loading the approval tool</p>}>
        <ApprovalsPage id={APPROVE} />
      </Suspense>
    );
  }
  if (PROJECTS !== null) {
    return (
      <Suspense fallback={<p role="status" className="p-6">Loading the projects</p>}>
        <ProjectsPage id={PROJECTS} />
      </Suspense>
    );
  }
  return <Showcase />;
}

function Showcase() {
  const [initial] = useState(readUrlState);
  const embed = initial.embed;
  const [activePage, setActivePage] = useState<Page>(initial.page);
  const [viewport, setViewport] = useState<Viewport>(initial.viewport);
  const [versions, setVersions] = useState<string[]>([]);
  const [tokens, setTokens] = useState(initial.tokens);
  const [proposal, setProposal] = useState(initial.proposal);
  const [design, setDesign] = useState<Design>(initial.design);
  const [theme, setTheme] = useState<Theme>(initial.theme);
  const [density, setDensity] = useState<RootDensity>(initial.density);
  const [single, setSingle] = useState<SingleView>(initial.single);
  const [compare, setCompare] = useState(initial.compare);
  const [frames, setFrames] = useState<FrameChoice[]>(initial.frames);
  const [frameStatus, setFrameStatus] = useState<ProposalStatus[]>([]);
  const [workbench, setWorkbench] = useState<WorkbenchView | null>(initial.workbench);
  const proposalStatus = useStylesheets(tokens, proposal);

  // v1.x snapshots only know the pre-D-07 names, so a comparison must speak their language.
  const legacyTokens = tokens.startsWith('v1.');

  // The workbench's four quadrants are subtrees of a presentation light root, the one base every
  // profile and theme can be drawn from (workbench/Workbench.tsx). The toolbar keeps its choice.
  const quadrants = Boolean(workbench?.quadrants);
  const rootDesign: Design = quadrants ? 'presentation' : design;
  const rootTheme: Theme = quadrants ? 'light' : theme;

  useEffect(() => {
    // design-ok: a documentation surface that shows both profiles (AGENTS.md rule 6).
    document.documentElement.dataset.design = legacyTokens
      ? { presentation: 'brand', operations: 'functional' }[rootDesign]
      : rootDesign;
    document.documentElement.dataset.theme = rootTheme;
    // Pinned "on", not a showcase control: the showcase's job is to
    // demonstrate the gamification layer, so it always declares the
    // attribute the way a real consuming app would - see DESIGN.md
    // "data-game". This is not a toggle (ADR-0001 bans that).
    document.documentElement.dataset.game = 'on';
  }, [rootDesign, rootTheme, legacyTokens]);

  // The Density control writes data-density on <html>, as a product's Appearance setting does
  // (D-70). The workbench writes it on its specimen instead, so its own chrome keeps the default.
  const rootDensity = workbench ? 'default' : density;
  useEffect(() => {
    if (rootDensity === 'default') delete document.documentElement.dataset.density;
    else document.documentElement.dataset.density = specimenDensity(rootDensity);
  }, [rootDensity]);

  useEffect(() => {
    if (embed) return;
    const script = document.createElement('script');
    script.src = 'versions.js';
    script.onload = () => {
      const list = window.UD_VERSIONS ?? [];
      setVersions(list);
      // A version the history does not hold falls back to the worktree instead of an unstyled page.
      const known = (value: string) => value === CURRENT || list.includes(value) || value in FROZEN;
      setTokens((value) => (known(value) ? value : CURRENT));
      setFrames((value) =>
        value.every((frame) => known(frame.tokens))
          ? value
          : value.map((frame) => (known(frame.tokens) ? frame : { ...frame, tokens: CURRENT })),
      );
    };
    script.onerror = () => console.warn('Failed to load versions.js');
    document.head.appendChild(script);
    return () => script.remove();
  }, [embed]);

  // The address always names the view, so a link reopens it exactly. The page's own params stay
  // while it is the one shown, and go when the page or the component changes.
  const shownRef = useRef(`${activePage}:${workbench?.component ?? ''}`);
  useEffect(() => {
    const view = toQuery({ page: activePage, design, theme, density, viewport, tokens, proposal, workbench: workbench && { ...workbench, density: specimenDensity(density) } });
    const shown = `${activePage}:${workbench?.component ?? ''}`;
    const own = shown === shownRef.current ? pageParams() : '';
    shownRef.current = shown;
    const extra = embed
      ? []
      : [
          ...(single === 'frame' ? ['frame=1'] : []),
          ...(compare
            ? ['compare=1', `frames=${frames.map((frame) => `${frame.tokens}:${frame.proposal || 'none'}`).join(',')}`]
            : []),
        ];
    const query = `?${[...(embed ? ['embed=1'] : []), view, ...extra, ...(own ? [own] : [])].join('&')}`;
    if (window.location.search !== query) {
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${query}${window.location.hash}`);
    }
  }, [embed, activePage, design, theme, density, viewport, tokens, proposal, workbench, single, compare, frames]);

  // Embedded: take the view from the showcase that frames this page, report the proposal's
  // stylesheet, and hand shortcuts up so they work after a click inside a frame.
  useEffect(() => {
    if (!embed || window.parent === window) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      if (event.data?.type !== MESSAGE.state) return;
      const next = event.data.state as Partial<ViewState>;
      const page = oneOf(next.page, PAGES);
      const nextDesign = oneOf(next.design, DESIGNS);
      const nextTheme = oneOf(next.theme, THEMES);
      const nextDensity = oneOf(next.density, ROOT_DENSITIES);
      const nextViewport = oneOf(next.viewport, VIEWPORTS);
      const nextTokens = validTokens(next.tokens);
      const nextProposal = validProposal(next.proposal);
      if (page) setActivePage(page);
      if (nextDesign) setDesign(nextDesign);
      if (nextTheme) setTheme(nextTheme);
      if (nextDensity) setDensity(nextDensity);
      if (nextViewport) setViewport(nextViewport);
      if (nextTokens !== null) setTokens(nextTokens);
      if (nextProposal !== null) setProposal(nextProposal);
      if ('workbench' in next) setWorkbench(validWorkbench(next.workbench));
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const key = shortcutFor(event);
      if (key) window.parent.postMessage({ type: MESSAGE.key, key }, window.location.origin);
    };
    window.addEventListener('message', onMessage);
    window.addEventListener('keydown', onKeyDown);
    window.parent.postMessage({ type: MESSAGE.ready }, window.location.origin);
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [embed]);

  useEffect(() => {
    if (embed && window.parent !== window) {
      window.parent.postMessage({ type: MESSAGE.status, status: proposalStatus }, window.location.origin);
    }
  }, [embed, proposalStatus]);

  const runShortcut = useCallback(
    (key: string) => {
      if (key === 't') setTheme((value) => (value === 'light' ? 'dark' : 'light'));
      if (key === 'p') setDesign((value) => (value === 'presentation' ? 'operations' : 'presentation'));
      if (key === 'c') setCompare((value) => !value);
      if (key === '[' || key === ']') {
        const step = key === ']' ? 1 : -1;
        // In compare, the brackets step the last frame: the one that opens on the recommended proposal.
        if (compare) {
          setFrames((value) =>
            value.map((frame, index) =>
              index === value.length - 1 ? { ...frame, proposal: stepProposal(frame.proposal, step) } : frame,
            ),
          );
        } else {
          setProposal((value) => stepProposal(value, step));
        }
      }
    },
    [compare],
  );

  useEffect(() => {
    if (embed) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const key = shortcutFor(event);
      if (key) runShortcut(key);
    };
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.data?.type !== MESSAGE.key) return;
      const source = event.source as Window | null;
      if (!source || source === window || source.parent !== window) return;
      if (SHORTCUT_KEYS.has(event.data.key)) runShortcut(event.data.key);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('message', onMessage);
    };
  }, [embed, runShortcut]);

  const handleFrameStatus = useCallback((index: number, status: ProposalStatus) => {
    setFrameStatus((value) => {
      if (value[index] === status) return value;
      const next = [...value];
      next[index] = status;
      return next;
    });
  }, []);

  const setFrameCount = (count: number) => {
    setFrames((value) => (count === 3 && value.length === 2 ? withThirdFrame(value) : value.slice(0, count)));
  };

  const updateFrame = (index: number, change: Partial<FrameChoice>) => {
    setFrames((value) => value.map((frame, position) => (position === index ? { ...frame, ...change } : frame)));
  };

  const openPage = (next: Page) => {
    setWorkbench(null);
    setActivePage(next);
    // The task tool scenario (D-65) and the operations screens live inside the operations profile.
    if (OPERATIONS_PAGES.includes(next)) setDesign('operations');
  };

  const pageContent = workbench ? (
    <Workbench
      view={{ ...workbench, density: specimenDensity(density) }}
      onChange={(next) => {
        setWorkbench(next);
        setDensity(next.density);
      }}
      onOpenPage={(next) => {
        const page = oneOf(next, PAGES);
        if (page) openPage(page);
      }}
      pages={RAIL_PAGES}
      embed={embed}
      design={design}
      theme={theme}
      tokens={tokens}
    />
  ) : (
    <OpsCommands
      enabled={COMMAND_PAGES.includes(activePage)}
      pages={RAIL_PAGES}
      current={activePage}
      onNavigate={(next) => {
        const page = oneOf(next, PAGES);
        if (page) openPage(page);
      }}
    >
      {activePage === 'system' && <KitchenSink />}
      {activePage === 'login' && <Login />}
      {activePage === 'dashboard' && <Dashboard />}
      {activePage === 'analytics' && <Analytics />}
      {activePage === 'task' && <TaskTool lang={PAGE_LANG} />}
      {activePage === 'print' && <Print />}
      {activePage === 'ops-queue' && <OpsQueue />}
      {activePage === 'ops-record' && <OpsRecord />}
      {activePage === 'ops-table' && <OpsTable />}
      {activePage === 'ops-floor' && <OpsFloor />}
      {activePage === 'ops-board' && <OpsBoard />}
      {activePage === 'ops-costs' && <OpsCosts />}
    </OpsCommands>
  );

  if (embed) {
    return (
      <div className="showcase-embed" data-preview-viewport={viewport}>
        {pageContent}
      </div>
    );
  }

  const shared = { page: activePage, design, theme, density, viewport, workbench: workbench && { ...workbench, density: specimenDensity(density) } };
  const chosen = findProposal(proposal);
  // Frames that all show options for one open question name it once, above them.
  const frameInfo = frames.map((frame) => findProposal(frame.proposal));
  const question = frameInfo.every((info) => info?.question && info.question === frameInfo[0]?.question)
    ? frameInfo[0]?.question
    : undefined;
  const width = VIEWPORT_PX[viewport];
  const viewName = compare ? `compare, ${frames.length} frames` : single === 'frame' ? 'device frame' : 'preview';

  return (
    <div className="showcase-shell">
      <header className="showcase-toolbar">
        <div className="showcase-lockup">
          <span className="showcase-mark" aria-hidden="true">U</span>
          <span>
            <span className="showcase-lockup-title">
              <strong>UDesign</strong>
            </span>
            <small>Semantic system preview</small>
            {/* The approval tool (D-114 proposed, approvals/README.md) and the projects gallery (ECH-580):
                reached without typing ?approve or ?projects. Links, so they also open in a new tab or
                on a phone. They sit on their own line under the name, not among the controls nor
                beside the name: a control more made the toolbar wrap at 1280, and the taller page then
                scrolled behind every dialog. The line is no taller than the controls beside it. */}
            <span className="showcase-lockup-links">
              <a className="showcase-link" href="?approve" data-testid="approvals-link">
                Approvals
              </a>
              <a className="showcase-link" href="?projects" data-testid="projects-link">
                Projects
              </a>
            </span>
          </span>
        </div>

        <div className="showcase-controls" aria-label="Preview controls">
          <button
            type="button"
            className="showcase-toggle"
            data-testid="profile-toggle"
            aria-label={`Switch to ${design === 'presentation' ? 'operations' : 'presentation'} profile`}
            onClick={() => setDesign(design === 'presentation' ? 'operations' : 'presentation')}
          >
            <span>Profile</span>
            <strong>{design === 'presentation' ? 'Presentation' : 'Operations'}</strong>
          </button>

          <button
            type="button"
            className="showcase-toggle"
            data-testid="theme-toggle"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          >
            <span>Theme</span>
            <strong>{theme === 'light' ? 'Light' : 'Dark'}</strong>
          </button>

          {/* The app-wide Appearance setting (D-70): written on <html> and sent to every compare frame.
              Product default is a person who has not chosen (the production table opens compact,
              D-11 amended); Standard and Compact are a choice that wins everywhere. */}
          <label className="showcase-field">
            <span>Density</span>
            <select
              value={workbench ? specimenDensity(density) : density}
              data-testid="density-select"
              onChange={(event) => {
                const next = event.target.value as RootDensity;
                setDensity(next);
                setWorkbench((current) => (current ? { ...current, density: specimenDensity(next) } : current));
              }}
            >
              {(workbench ? DENSITIES : ROOT_DENSITIES).map((value) => (
                <option key={value} value={value}>{DENSITY_LABEL[value]}</option>
              ))}
            </select>
          </label>

          <label className="showcase-field">
            <span>Page</span>
            <select
              value={workbench ? `${COMPONENT_OPTION}${workbench.component}` : activePage}
              onChange={(event) => {
                const value = event.target.value;
                if (value.startsWith(COMPONENT_OPTION)) {
                  const component = value.slice(COMPONENT_OPTION.length);
                  setWorkbench((current) => (current ? { ...current, component, block: '' } : { ...defaultWorkbench(component), density: specimenDensity(density) }));
                  return;
                }
                openPage(value as Page);
              }}
            >
              <option value="system">System matrix</option>
              <option value="login">Form and focus</option>
              <option value="dashboard">Metrics and collection</option>
              <option value="analytics">Charts and entities</option>
              <option value="task">Task tool</option>
              <option value="print">Print</option>
              <optgroup label="Operations screens">
                <option value="ops-queue">Job queue and peek</option>
                <option value="ops-record">Project record</option>
                <option value="ops-table">Table and density</option>
                <option value="ops-floor">Shop Floor, phone press screen</option>
                <option value="ops-board">Job board</option>
                <option value="ops-costs">Cost tables</option>
              </optgroup>
              <optgroup label="Component workbench">
                {COMPONENTS.map((spec) => (
                  <option key={spec.name} value={`${COMPONENT_OPTION}${spec.name}`}>
                    {spec.title}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>

          <label className="showcase-field">
            <span>Viewport</span>
            <select value={viewport} onChange={(event) => setViewport(event.target.value as Viewport)}>
              <option value="desktop">Desktop, 1200px</option>
              <option value="tablet">Tablet, 768px</option>
              <option value="mobile">Mobile, 375px</option>
            </select>
          </label>

          <div className="showcase-field" role="group" aria-labelledby="showcase-view-label">
            <span id="showcase-view-label">View</span>
            <div className="showcase-segment">
              <button
                type="button"
                aria-pressed={!compare && single === 'inline'}
                data-testid="view-inline"
                onClick={() => {
                  setSingle('inline');
                  setCompare(false);
                }}
              >
                Inline
              </button>
              <button
                type="button"
                aria-pressed={!compare && single === 'frame'}
                data-testid="view-frame"
                onClick={() => {
                  setSingle('frame');
                  setCompare(false);
                }}
              >
                Frame
              </button>
              <button
                type="button"
                aria-pressed={compare}
                data-testid="compare-toggle"
                onClick={() => setCompare((value) => !value)}
              >
                Compare
              </button>
            </div>
          </div>

          {compare && (
            <div className="showcase-field" role="group" aria-labelledby="showcase-frames-label">
              <span id="showcase-frames-label">Frames</span>
              <div className="showcase-segment">
                {[2, 3].map((count) => (
                  <button
                    key={count}
                    type="button"
                    aria-label={`${count} frames`}
                    aria-pressed={frames.length === count}
                    onClick={() => setFrameCount(count)}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="showcase-workspace">
        <div className={`showcase-context-row${compare ? ' showcase-context-row--wide' : ''}`}>
          {/* What the preview is drawn with. In compare, each frame's header holds its own pair. */}
          {!compare && (
            <div className="showcase-source">
              <label className="showcase-field">
                <span>Tokens</span>
                <select
                  value={tokens}
                  data-testid="tokens-select"
                  onChange={(event: ChangeEvent<HTMLSelectElement>) => setTokens(event.target.value)}
                >
                  <TokenOptions versions={versions} />
                </select>
              </label>

              {/* Hidden while no proposal is live: every one is in the base, answered or archived (W1-15). */}
              {PROPOSALS.length > 0 && (
                <label className="showcase-field showcase-field--wide">
                  <span>Proposal</span>
                  <select
                    value={proposal}
                    data-testid="proposal-select"
                    onChange={(event: ChangeEvent<HTMLSelectElement>) => setProposal(event.target.value)}
                  >
                    <ProposalOptions />
                  </select>
                </label>
              )}
            </div>
          )}
          <div className="showcase-context" aria-live="polite">
            <p>
              {design === 'presentation' ? 'Presentation' : 'Operations'} profile, {theme} theme, {DENSITY_LABEL[density].toLowerCase()} density, {width}px {viewName}
              {!compare && `, ${tokensLabel(tokens)} tokens`}
            </p>
            {compare && question && (
              <p className="showcase-pitch" data-testid="compare-question">
                <strong>Open question: {question}.</strong> One option in each frame, all on A. None is decided.
              </p>
            )}
            {!compare && chosen && (
              <p className="showcase-pitch" data-testid="proposal-pitch">
                <strong>{chosen.name}.</strong> {chosen.pitch}
                {proposalStatus === 'missing' && ' Its stylesheet is not written yet, so nothing changes.'}
              </p>
            )}
          </div>
          <p className="showcase-shortcuts">
            Shortcuts: <kbd>t</kbd> theme, <kbd>p</kbd> profile, <kbd>c</kbd> compare
            {PROPOSALS.length > 0 && (
              <>
                , <kbd>[</kbd> <kbd>]</kbd> proposal
              </>
            )}
          </p>
        </div>

        {compare ? (
          <section
            className="showcase-compare"
            aria-label="Compare frames"
            data-testid="compare"
            style={{ '--frame-count': frames.length } as CSSProperties}
          >
            {frames.map((frame, index) => {
              const label = `Frame ${index + 1}`;
              const info = frameInfo[index];
              return (
                <article className="showcase-compare-cell" key={index} aria-label={info?.option ? `${label}: ${info.option}` : label}>
                  <div className="showcase-frame-header">
                    {/* An option names its frame in its own words, the way the question puts it. */}
                    <strong
                      className={`showcase-frame-title${info?.option ? ' showcase-frame-title--option' : ''}`}
                      data-testid="compare-frame-title"
                    >
                      {info?.option ?? label}
                    </strong>
                    <label className="showcase-field">
                      <span>Tokens</span>
                      <select
                        aria-label={`${label} tokens`}
                        value={frame.tokens}
                        onChange={(event) => updateFrame(index, { tokens: event.target.value })}
                      >
                        <TokenOptions versions={versions} />
                      </select>
                    </label>
                    {PROPOSALS.length > 0 && (
                      <label className="showcase-field showcase-field--wide">
                        <span>Proposal</span>
                        <select
                          aria-label={`${label} proposal`}
                          value={frame.proposal}
                          onChange={(event) => updateFrame(index, { proposal: event.target.value })}
                        >
                          <ProposalOptions />
                        </select>
                      </label>
                    )}
                    <p className="showcase-frame-pitch">
                      {info
                        ? info.pitch
                        : frame.tokens === CURRENT
                          ? 'No proposal: the current worktree as it is.'
                          : FROZEN[frame.tokens]
                            ? `No proposal: the ${frame.tokens} tokens, frozen before release, under today's components.`
                            : `No proposal: the ${frame.tokens} tokens as released.`}
                      {info && frameStatus[index] === 'missing' && ' Its stylesheet is not written yet, so nothing changes.'}
                    </p>
                  </div>
                  <DeviceFrame
                    view={{ ...shared, tokens: frame.tokens, proposal: frame.proposal }}
                    title={`${label}: ${tokensLabel(frame.tokens)}, ${info ? info.name : 'no proposal'}`}
                    index={index}
                    testId="compare-frame"
                    onStatus={handleFrameStatus}
                  />
                </article>
              );
            })}
          </section>
        ) : single === 'frame' ? (
          <div className="showcase-single-frame">
            <DeviceFrame
              view={{ ...shared, tokens, proposal }}
              title={`Device frame, ${width}px: ${tokensLabel(tokens)}, ${chosen ? chosen.name : 'no proposal'}`}
              index={0}
              testId="device-frame"
            />
          </div>
        ) : (
          <div
            className={`showcase-preview${workbench ? ' showcase-preview--workbench' : ''}`}
            data-preview-viewport={viewport}
            // The workbench takes the whole window on a desktop: a matrix wants the room.
            style={{ maxInlineSize: workbench && viewport === 'desktop' ? undefined : `${width}px` }}
          >
            {pageContent}
          </div>
        )}
      </main>
    </div>
  );
}
