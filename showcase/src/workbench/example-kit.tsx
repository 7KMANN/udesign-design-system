import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { AnchorHTMLAttributes, CSSProperties, ReactNode, RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import staticCatalog from '../../../examples/static-catalog.html?raw';
import type { ComponentSpec, MatrixCell, MatrixState, SpecBlock } from './types';
import './example-kit.css';

/**
 * The example pages of the component workbench (ECH-527, workbench plan step 3): one row per
 * example, in the spec format of types.ts. A page whose component has no matrix yet still gets its
 * header, its examples and, where one ships, its static twin row under each example.
 *
 *   export default examplePage({
 *     name: 'avatar', title: 'Avatar', group: 'Media and identity', useWhen, source, rules,
 *     examples: [
 *       { name: 'Beside a name', render: () => <Avatar name="Jules" />, static: () => <span className="ud-avatar" /> },
 *       { name: 'Empty name', render: ..., static: 'The static markup omits the element.' },
 *     ],
 *     staticLabel: 'Static ud-avatar',  // only when a ud-* class ships (tests/component-css.test.mjs MIRROR)
 *   }) satisfies ComponentSpec;
 *
 * The example axis is named "example": each cell carries data-example="<name>". An example that
 * cannot sit in a cell (an open overlay that portals to <body>, a shell sized by the viewport) is a
 * <FramedExample>: an iframe of the showcase itself, at the cell's width, that draws only that
 * example (?embed=1 plus a frame key).
 */

export interface Example {
  /** The row's name, plain sentence case. Also the cell's data-example. */
  name: string;
  render: (cell: MatrixCell) => ReactNode;
  /** The static ud-* twin of this example, or the reason it has none. Ignored without staticLabel. */
  static?: ((cell: MatrixCell) => ReactNode) | string;
}

export interface ExamplePage {
  name: string;
  title: string;
  group: string;
  useWhen: string;
  source: string;
  rules: readonly string[];
  examples: readonly Example[];
  /** The columns. Rest by default: an example shows the component as it is. */
  states?: readonly MatrixState[];
  /** A cell that does not apply, with its reason. */
  notApplicable?: (example: string, state: MatrixState) => string | null;
  notInMatrix?: Readonly<Record<string, string>>;
  /** The static twin's row label, when a ud-* class ships: "Static ud-avatar". */
  staticLabel?: string;
  /** The classes a static row uses, for its header line. */
  staticClasses?: (example: string) => string | null;
  /** What measure mode measures in a cell. */
  measure?: string;
  /** Blocks under the matrix (SpecBlock). */
  blocks?: readonly SpecBlock[];
}

/** A ComponentSpec whose rows are examples. */
export function examplePage(page: ExamplePage): ComponentSpec {
  const byName = new Map(page.examples.map((example) => [example.name, example]));
  const find = (values: Record<string, string>): Example => {
    const example = byName.get(values.example);
    if (!example) throw new Error(`workbench: ${page.name} has no example named "${values.example}".`);
    return example;
  };
  const staticOf = (values: Record<string, string>) => find(values).static;
  return {
    name: page.name,
    title: page.title,
    group: page.group,
    useWhen: page.useWhen,
    source: page.source,
    rules: page.rules,
    axes: [{ name: 'example', label: 'Example', values: page.examples.map((example) => example.name) }],
    states: page.states ?? ['rest'],
    notInMatrix: page.notInMatrix,
    label: page.title,
    notApplicable: page.notApplicable ? (cell) => page.notApplicable!(cell.values.example, cell.state) : undefined,
    render: (cell) => <div className="wbx-example">{find(cell.values).render(cell)}</div>,
    staticTwin: page.staticLabel
      ? {
          label: page.staticLabel,
          classes: (values) => page.staticClasses?.(values.example) ?? null,
          rowNotApplicable: (values) => {
            const twin = staticOf(values);
            if (typeof twin === 'function') return null;
            return twin ?? 'This example has no static form.';
          },
          notApplicable: page.notApplicable ? (cell) => page.notApplicable!(cell.values.example, cell.state) : undefined,
          render: (cell) => {
            const twin = staticOf(cell.values);
            return <div className="wbx-example">{typeof twin === 'function' ? twin(cell) : null}</div>;
          },
        }
      : undefined,
    measure: page.measure,
    // A page with state columns draws its open overlays in frames across the row (Δ-140).
    spanRestRows: (page.states?.length ?? 1) > 1,
    blocks: page.blocks,
  };
}

/** A line of explanation inside an example, never colour alone. */
export const Note = ({ children }: { children: ReactNode }) => <p className="wbx-note">{children}</p>;

// The v4 compare harness and the render rows (wave 5 slice 1) -----------------------------------

/**
 * The v4.3.0 part on Radix beside the v5.0.0 part on Base UI (W5-05, Δ-221), as a SpecBlock under a
 * moved part's matrix: the same states, both live, so a press, a key or a label behaves in each as it
 * will after the move. The v4 side draws a frozen copy from showcase/src/workbench/v4/, which goes
 * after Kaleb's approval, in v5.1.0. Give each side the same examples; only the import differs.
 *
 *   blocks: [v4CompareBlock('Checkbox', <Boxes Part={V4Checkbox} version="v4" />, <Boxes Part={Checkbox} version="v5" />)]
 */
export function V4Compare({ v4, v5 }: { v4: ReactNode; v5: ReactNode }) {
  return (
    <div className="wbx-compare" data-testid="v4-compare">
      <figure className="wbx-compare-side" data-version="v4">
        <figcaption className="wbx-compare-caption">v4.3.0, on Radix</figcaption>
        <div className="wbx-compare-body">{v4}</div>
      </figure>
      <figure className="wbx-compare-side" data-version="v5">
        <figcaption className="wbx-compare-caption">v5.0.0, on Base UI</figcaption>
        <div className="wbx-compare-body">{v5}</div>
      </figure>
    </div>
  );
}

/** The SpecBlock that holds a V4Compare, its heading and its line. */
export function v4CompareBlock(name: string, v4: () => ReactNode, v5: () => ReactNode, note?: string): SpecBlock {
  return {
    id: 'v4-compare',
    title: `${name}: v4 beside v5`,
    note: note ?? `The same ${name.toLowerCase()} states on Radix (v4.3.0) and on Base UI (v5.0.0), both live. They must look the same; press, tab and use the keys in each.`,
    render: () => <V4Compare v4={v4()} v5={v5()} />,
  };
}

/**
 * A part composed through render (W5-04, D-109, Δ-220): each example names how it is drawn, the
 * default element first, so the rendered link or element can be checked against it.
 */
export function RenderExamples({ examples }: { examples: readonly { label: string; node: ReactNode }[] }) {
  return (
    <dl className="wbx-render" data-testid="render-examples">
      {examples.map(({ label, node }) => (
        <div key={label} className="wbx-render-row">
          <dt className="wbx-render-label">
            <code>{label}</code>
          </dt>
          <dd className="wbx-render-part">{node}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The SpecBlock that holds a part's render rows. */
export function renderBlock(name: string, examples: (where: string) => readonly { label: string; node: ReactNode }[], note?: string): SpecBlock {
  return {
    id: 'render',
    title: `${name} through render`,
    note: note ?? `v5.0.0 composes ${name} through render (D-109). Each row must look as the default element does.`,
    render: (where) => <RenderExamples examples={examples(where)} />,
  };
}

// Frames ------------------------------------------------------------------------------------------

const FRAME_PREFIX = 'wbframe:';
const MESSAGE_STATE = 'ud-showcase:state';
const MESSAGE_READY = 'ud-showcase:ready';

/**
 * In a frame, this document draws one example alone: its key, "<component>:<example>". Read once,
 * at load, from the frame's name (or ?wbframe= when a frame is opened on its own), before App
 * rewrites the address.
 */
function readFrameKey(): string | null {
  if (typeof window === 'undefined') return null;
  if (window.name.startsWith(FRAME_PREFIX)) return window.name.slice(FRAME_PREFIX.length);
  return new URLSearchParams(window.location.search).get('wbframe');
}

export const FRAME_KEY = readFrameKey();
if (FRAME_KEY) document.documentElement.dataset.wbxFrame = FRAME_KEY;

type Design = 'presentation' | 'operations';
type Theme = 'light' | 'dark';

/** What a frame needs to draw as the cell around it does. */
export interface HostView {
  design: Design;
  theme: Theme;
  /** "current" or a released version. */
  tokens: string;
  /** A proposal's slug, or "". */
  proposal: string;
}

/** The view of the cell an element sits in: its quadrant, else the document root, plus the stylesheets. */
function readHost(element: Element | null, pin?: Design): HostView {
  const root = document.documentElement;
  let design: Design = root.dataset.design === 'operations' || root.dataset.design === 'functional' ? 'operations' : 'presentation';
  let theme: Theme = root.dataset.theme === 'dark' ? 'dark' : 'light';
  const quadrant = element?.closest<HTMLElement>('[data-quadrant]')?.dataset.quadrant;
  const match = quadrant?.match(/^(presentation|operations)-(light|dark)$/);
  if (match) {
    design = match[1] as Design;
    theme = match[2] as Theme;
  }
  const tokens = document.getElementById('tokens-link')?.getAttribute('href')?.match(/history\/(v\d+\.\d+\.\d+)\//)?.[1] ?? 'current';
  const proposal =
    document.getElementById('proposal-link')?.getAttribute('href')?.match(/proposals\/([a-z0-9][a-z0-9-]*)\/tokens\.css/)?.[1] ?? '';
  return { design: pin ?? design, theme, tokens, proposal };
}

const sameView = (a: HostView | null, b: HostView) =>
  a !== null && a.design === b.design && a.theme === b.theme && a.tokens === b.tokens && a.proposal === b.proposal;

/** The host view, read again whenever the toolbar changes the root or the stylesheets. */
export function useHostView(ref: RefObject<Element | null>, pin?: Design): HostView | null {
  const [view, setView] = useState<HostView | null>(null);
  useLayoutEffect(() => {
    const read = () => {
      const next = readHost(ref.current, pin);
      setView((current) => (sameView(current, next) ? current : next));
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-design', 'data-theme'] });
    observer.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    return () => observer.disconnect();
  }, [ref, pin]);
  return view;
}

// At most three frames load at once. Each frame is the whole showcase; on the dev server, one request a
// module, a page of 28 frames sent them all at once and Chromium refused hundreds of them
// (net::ERR_INSUFFICIENT_RESOURCES), leaving frames on "Loading frame" for good. A frame lets go of
// its turn on its load, its error or its ready message; the next turn goes to the waiting frame
// nearest the viewport, so what is in sight loads first. Every frame still loads in the end, which the
// tests that wait for every frame rely on, so the browser's loading="lazy" is not used: a lazy frame
// far below would hold its turn without loading and stop the frames after it.
const FRAME_LOADS_AT_ONCE = 3;
/** A frame still not ready this long after its turn came gets a Reload frame button. */
export const FRAME_STUCK_MS = 15_000;
interface FrameTurn {
  node: () => Element | null;
  start: () => void;
}
const frameWaiting: FrameTurn[] = [];
let framesLoading = 0;
let framePumpQueued = false;

function distanceFromView(node: Element | null): number {
  if (!node) return Number.POSITIVE_INFINITY;
  const box = node.getBoundingClientRect();
  if (box.bottom < 0) return -box.bottom;
  if (box.top > window.innerHeight) return box.top - window.innerHeight;
  return 0;
}

/** The count, on <html data-wbx-frames-loading>, for the tests that hold the limit. */
function markFramesLoading() {
  document.documentElement.dataset.wbxFramesLoading = String(framesLoading);
}

function pumpFrames() {
  framePumpQueued = false;
  while (framesLoading < FRAME_LOADS_AT_ONCE && frameWaiting.length > 0) {
    let best = 0;
    let nearest = Number.POSITIVE_INFINITY;
    frameWaiting.forEach((turn, index) => {
      const distance = distanceFromView(turn.node());
      if (distance < nearest) {
        nearest = distance;
        best = index;
      }
    });
    const [turn] = frameWaiting.splice(best, 1);
    framesLoading += 1;
    markFramesLoading();
    turn.start();
  }
}

/** Every frame of one render queues before the first turn is given, so the nearest is chosen among all. */
function schedulePump() {
  if (framePumpQueued) return;
  framePumpQueued = true;
  queueMicrotask(pumpFrames);
}

/** Waits for a turn to load a frame; the function returned gives the turn back (idempotent), or leaves the queue. */
export function queueFrame(node: () => Element | null, start: () => void): () => void {
  let state: 'waiting' | 'loading' | 'done' = 'waiting';
  const turn: FrameTurn = {
    node,
    start: () => {
      state = 'loading';
      start();
    },
  };
  frameWaiting.push(turn);
  schedulePump();
  return () => {
    if (state === 'waiting') {
      const at = frameWaiting.indexOf(turn);
      if (at >= 0) frameWaiting.splice(at, 1);
    } else if (state === 'loading') {
      framesLoading -= 1;
      markFramesLoading();
      schedulePump();
    }
    state = 'done';
  };
}

function frameSrc(component: string, key: string, view: HostView): string {
  const params = [
    'embed=1',
    'page=system',
    `design=${view.design}`,
    `theme=${view.theme}`,
    'viewport=desktop',
    `tokens=${view.tokens}`,
    ...(view.proposal ? [`proposal=${view.proposal}`] : []),
    `component=${component}`,
    `wbframe=${encodeURIComponent(key)}`,
  ];
  return `${window.location.pathname}?${params.join('&')}`;
}

/** The frame's measured size, in CSS pixels, so the page says what width the example answers. */
function useSize(element: HTMLElement | null): string {
  const [size, setSize] = useState('');
  useLayoutEffect(() => {
    if (!element) return;
    const measure = () => setSize(`${element.clientWidth} × ${element.clientHeight}`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return size;
}

/**
 * A frame with a fixed width keeps that width, whatever the cell's: the page inside answers its
 * media queries at that width. When the cell is narrower, the frame is scaled down to fit, like a
 * picture, and the meta line says by how much.
 */
interface Fit {
  scale: number;
  height: number;
}

function useFit(holder: HTMLElement | null, frame: HTMLIFrameElement | null, width?: number): Fit | null {
  const [fit, setFit] = useState<Fit | null>(null);
  useLayoutEffect(() => {
    if (!holder || !frame || !width) {
      setFit(null);
      return;
    }
    const measure = () => {
      const outer = width + 2; // the frame's border, 1px a side
      const room = holder.clientWidth;
      const scale = room > 0 && room < outer ? Math.floor((room / outer) * 1000) / 1000 : 1;
      const height = Math.round(frame.offsetHeight * scale);
      setFit((old) => (old && old.scale === scale && old.height === height ? old : { scale, height }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(holder);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [holder, frame, width]);
  return fit;
}

/**
 * A frame that takes a whole matrix row (spanRestRows) draws an open overlay as a desk shows it: at
 * least 768px wide, scaled down when the row is narrower, so a 1280px window does not get the phone
 * form (Δ-140). A cell's own frame keeps the cell's width.
 */
const ROW_FRAME_MIN = 768;
function useRowFloor(holder: HTMLElement | null, width?: number): number | undefined {
  const [floor, setFloor] = useState<number | undefined>(undefined);
  useLayoutEffect(() => {
    if (!holder || width || !holder.closest('[data-wb-span]')) {
      setFloor(undefined);
      return;
    }
    const measure = () => setFloor(holder.clientWidth > 0 && holder.clientWidth < ROW_FRAME_MIN + 2 ? ROW_FRAME_MIN : undefined);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(holder);
    return () => observer.disconnect();
  }, [holder, width]);
  return floor;
}

const holderStyle = (width: number | undefined, fit: Fit | null): CSSProperties | undefined =>
  width ? { inlineSize: '100%', overflow: 'hidden', blockSize: fit && fit.scale < 1 ? `${fit.height}px` : undefined } : undefined;

const frameStyle = (width: number | undefined, height: string | undefined, fit: Fit | null): CSSProperties => ({
  inlineSize: width ? `${width + 2}px` : undefined,
  maxInlineSize: width ? 'none' : undefined,
  blockSize: height,
  transform: fit && fit.scale < 1 ? `scale(${fit.scale})` : undefined,
  transformOrigin: '0 0',
});

const scaleNote = (fit: Fit | null) => (fit && fit.scale < 1 ? `, shown at ${Math.round(fit.scale * 100)}% to fit the cell` : '');

export interface FramedExampleProps {
  /** The registry name of the page. */
  component: string;
  /** The example's name: with the component, the frame's key. */
  example: string;
  /** The iframe's accessible name. */
  title: string;
  /** A shell pins its own profile (AGENTS.md rule 6): the frame follows the theme only. */
  pin?: Design;
  /** A fixed width in CSS pixels for the page inside the frame, such as 375 for a phone. Default: the cell's width. */
  width?: number;
  /** The frame's height, a CSS length. */
  height?: string;
  /** What the frame draws, alone on its page: an open overlay, a shell. */
  children: ReactNode;
}

/**
 * An example in a frame of its own: the showcase in an iframe (?embed=1) that draws only this
 * example, on a page of its own, at the frame's width. Media queries, svh units and portals to
 * <body> then answer the frame, as they would answer a phone or a window. The frame follows the
 * toolbar (theme, profile, tokens, proposal) and the quadrant it sits in, by message, without
 * reloading.
 */
export function FramedExample({ component, example, title, pin, width: fixedWidth, height, children }: FramedExampleProps) {
  const key = `${component}:${example}`;
  const boxRef = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null);
  const view = useHostView(boxRef, pin);
  const [src, setSrc] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  // Its turn in the queue (queueFrame): the iframe is in the page from the start, its src only once its
  // turn came. A Reload frame press starts it again (attempt).
  const [granted, setGranted] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [stuck, setStuck] = useState(false);
  const letGo = useRef<(() => void) | null>(null);
  const [holder, setHolder] = useState<HTMLDivElement | null>(null);
  const rowFloor = useRowFloor(holder, fixedWidth);
  const width = fixedWidth ?? rowFloor;
  const size = useSize(frame);
  const fit = useFit(holder, frame, width);

  useEffect(() => {
    if (view && src === null) setSrc(frameSrc(component, key, view));
  }, [view, src, component, key]);

  useEffect(() => {
    if (src === null || FRAME_KEY) return;
    setGranted(false);
    const done = queueFrame(
      () => boxRef.current,
      () => setGranted(true),
    );
    letGo.current = done;
    return () => {
      done();
      letGo.current = null;
    };
  }, [src, attempt]);

  useEffect(() => {
    if (ready) letGo.current?.();
  }, [ready]);

  useEffect(() => {
    setStuck(false);
    if (!granted || ready) return;
    const timer = window.setTimeout(() => setStuck(true), FRAME_STUCK_MS);
    return () => window.clearTimeout(timer);
  }, [granted, ready, attempt]);

  useEffect(() => {
    if (!view || !frame) return;
    const post = () =>
      frame.contentWindow?.postMessage(
        { type: MESSAGE_STATE, state: { design: view.design, theme: view.theme, tokens: view.tokens, proposal: view.proposal } },
        window.location.origin,
      );
    post();
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.contentWindow) return;
      if (event.data?.type === MESSAGE_READY) {
        setReady(true);
        post();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [view, frame]);

  // Inside a frame: the frame's own example is drawn on the page itself; no frame holds another.
  if (FRAME_KEY) {
    return (
      <>
        <Note>Drawn in its own frame.</Note>
        {FRAME_KEY === key &&
          createPortal(
            <div className="wbx-stage" data-wbx-stage={key}>
              {children}
            </div>,
            document.body,
          )}
      </>
    );
  }

  const openAlone = src ?? undefined;
  return (
    <div className="wbx-frame-box" ref={boxRef}>
      <div className="wbx-frame-holder" ref={setHolder} style={holderStyle(width, fit)}>
        {!ready && (
          <p className="wbx-frame-loading">
            {granted ? 'Loading frame' : 'Waiting to load the frame'}
            {stuck && (
              <Button
                type="button"
                variant="secondary"
                size="compact"
                className="wbx-frame-reload"
                onClick={() => {
                  setReady(false);
                  setAttempt((count) => count + 1);
                }}
              >
                Reload frame
              </Button>
            )}
          </p>
        )}
        {src && (
          <iframe
            key={attempt}
            ref={setFrame}
            name={`${FRAME_PREFIX}${key}`}
            src={granted ? src : undefined}
            title={title}
            className="wbx-frame"
            data-wbx-frame={key}
            data-ready={ready ? '' : undefined}
            data-queued={granted ? undefined : ''}
            onLoad={(event) => {
              // The about:blank an iframe with no src loads first is not the frame's own load.
              if (granted && event.currentTarget.contentWindow?.location.href !== 'about:blank') letGo.current?.();
            }}
            onError={() => {
              if (granted) letGo.current?.();
            }}
            style={frameStyle(width, height, fit)}
          />
        )}
      </div>
      <p className="wbx-frame-meta">
        <span>
          Frame {size || 'loading'} CSS px{scaleNote(fit)}
          {pin ? `, ${pin} profile pinned (rule 6), theme as the cell` : ''}.
        </span>
        {openAlone && (
          <a className="wbx-link" href={openAlone} target="_blank" rel="noopener">
            Open it on its own
          </a>
        )}
      </p>
    </div>
  );
}

/**
 * A static page in a frame (srcdoc): the shipped ud-* classes on a document of their own, with the
 * tokens, the proposal and the local fonts of the showcase around it. For the static shells, whose
 * classes size by the viewport.
 */
export function StaticFrame({
  title,
  pin,
  width,
  height,
  html,
}: {
  title: string;
  pin?: Design;
  width?: number;
  height?: string;
  /** The <body> markup, plus the attributes to set on it, and the scripts the page links (dist/ud-static.js). */
  html: { body: string; bodyClass?: string; bodySidebar?: 'full' | 'rail' | 'auto'; lang?: string; scripts?: readonly string[] };
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null);
  const view = useHostView(boxRef, pin);
  const [holder, setHolder] = useState<HTMLDivElement | null>(null);
  const size = useSize(frame);
  const fit = useFit(holder, frame, width);
  const srcDoc = view ? staticDocument(view, html) : undefined;
  // A frame draws one React example: its static twins stay on the workbench page.
  if (FRAME_KEY) return <Note>Drawn on the workbench page.</Note>;
  return (
    <div className="wbx-frame-box" ref={boxRef}>
      <div className="wbx-frame-holder" ref={setHolder} style={holderStyle(width, fit)}>
        {srcDoc && (
          <iframe
            ref={setFrame}
            srcDoc={srcDoc}
            title={title}
            className="wbx-frame"
            data-wbx-static-frame=""
            style={frameStyle(width, height, fit)}
          />
        )}
      </div>
      <p className="wbx-frame-meta">
        <span>
          Static frame {size || 'loading'} CSS px{scaleNote(fit)}: dist/tokens.css and its ud-* classes{html.scripts?.length ? `, with ${html.scripts.join(', ')}` : ' only'}
          {pin ? `, ${pin} profile pinned` : ''}.
        </span>
      </p>
    </div>
  );
}

const absolute = (href: string | null | undefined) => (href ? new URL(href, document.baseURI).href : '');

function staticDocument(view: HostView, html: { body: string; bodyClass?: string; bodySidebar?: 'full' | 'rail' | 'auto'; lang?: string; scripts?: readonly string[] }): string {
  const tokens = absolute(document.getElementById('tokens-link')?.getAttribute('href'));
  const proposal = view.proposal ? absolute(document.getElementById('proposal-link')?.getAttribute('href')) : '';
  // The local faces (showcase/src/fonts.css): the static page measures in Geist, as the React one does.
  const fonts = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'))
    .filter((link) => /fonts/.test(link.getAttribute('href') ?? ''))
    .map((link) => link.href);
  const links = [...fonts, tokens, proposal].filter(Boolean).map((href) => `<link rel="stylesheet" href="${href}">`);
  // A static page's scripts, as it links them: deferred, so they run once the page is parsed.
  const scripts = (html.scripts ?? []).map((src) => `<script src="${absolute(src)}" defer></script>`);
  // The static page pins its profile once, on its own <html> (rule 6): the host's, or the shell's
  // pin. An attribute map, since udesign-check reads only a literal profile on <html>.
  const root: Record<string, string> = { lang: html.lang ?? 'fr-CA', 'data-design': view.design, 'data-theme': view.theme };
  const rootAttributes = Object.entries(root)
    .map(([name, value]) => `${name}="${value}"`)
    .join(' ');
  return [
    '<!DOCTYPE html>',
    `<html ${rootAttributes}>`,
    '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">',
    ...links,
    ...scripts,
    '</head>',
    // A shell's sidebar mode, ud-app-shell[data-sidebar] (W4-28, D-103).
    `<body${html.bodyClass ? ` class="${html.bodyClass}"` : ''}${html.bodySidebar ? ` data-sidebar="${html.bodySidebar}"` : ''}>`,
    html.body,
    '</body></html>',
  ].join('\n');
}

// The static reference screen ---------------------------------------------------------------------

/** examples/static-catalog.html, the shipped static reference screen: its <body> markup. */
export const STATIC_CATALOG_BODY = staticCatalog.match(/<body[^>]*>([\s\S]*)<\/body>/)?.[1] ?? '';

/** The scripts the catalog links, as the dev server serves them: dist/ud-static.js (D-83). */
export const STATIC_CATALOG_SCRIPTS = Array.from(staticCatalog.matchAll(/<script src="\.\.(\/dist\/[^"]+)"/g), (match) => match[1]);

/** The static lockup, as examples/static-catalog.html writes it. */
export const STATIC_LOCKUP = staticCatalog.match(/<svg class="ud-lockup"[\s\S]*?<\/svg>/)?.[0] ?? '';

/** The tile alone: the same svg without the name's group, on the tile's square viewBox (css/components.css). */
export const STATIC_LOCKUP_MARK = STATIC_LOCKUP.replace(/<g fill="currentColor">[\s\S]*?<\/g>/, '').replace(
  'viewBox="0 0 850.39 218.49"',
  'viewBox="0 0 218.49 218.49"',
);

/** Raw shipped markup in a cell: the static twin as a product writes it. */
export const Markup = ({ html, className, style }: { html: string; className?: string; style?: CSSProperties }) => (
  <div className={className} style={style} dangerouslySetInnerHTML={{ __html: html }} />
);

// Links from the System matrix --------------------------------------------------------------------

/** The address of a component page, from the current one: every toolbar key kept, page= dropped. */
function componentHref(name: string): string {
  const target = window.top && window.top !== window ? window.top : window;
  let search = '';
  try {
    search = target.location.search;
  } catch {
    search = window.location.search;
  }
  const params = new URLSearchParams(search);
  params.delete('page');
  params.delete('embed');
  params.set('component', name);
  return `${target.location.pathname}?${params.toString()}`;
}

// The showcase has no router: a link reloads the showcase at the address, which App reads on load
// (ban 17 governs products, whose framework has a link primitive).
const Link = (props: AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props} />;

/** Links to the workbench pages of the components a System matrix section shows. */
export function WorkbenchLinks({ names, available }: { names: readonly string[]; available: readonly string[] }) {
  const shown = names.filter((name) => available.includes(name));
  if (shown.length === 0) return null;
  const inFrame = typeof window !== 'undefined' && window.top !== window;
  return (
    // A plain group, not a nav landmark: the System matrix holds one per section.
    <div className="wbx-links" data-testid="workbench-links">
      <span className="wbx-links-label">Workbench pages:</span>
      {shown.map((name) => (
        <Link
          key={name}
          className="wbx-link"
          href={componentHref(name)}
          target={inFrame ? '_top' : undefined}
          data-testid={`workbench-link-${name}`}
          onClick={(event) => {
            event.currentTarget.href = componentHref(name);
          }}
        >
          {name}
        </Link>
      ))}
    </div>
  );
}
