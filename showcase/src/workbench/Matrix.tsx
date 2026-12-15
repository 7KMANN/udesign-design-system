import { createContext, Fragment, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { Card } from '@/components/ui/card';
import { FORCED_BY_STATE, FORCE_ALL_ATTR } from './force-states';
import type { Density, Surface } from './params';
import { STATE_LABEL, type ComponentSpec, type MatrixCell, type MatrixState } from './types';

/**
 * The matrix: rows are the first axis (a React row, then its static-twin row), columns are the
 * states, one table per value of the second axis. Every cell carries its axis values and its state
 * as data attributes, so a test reads the grid without importing the spec.
 */

/** Measure mode: one ResizeObserver per specimen, writing straight into each cell's readout. */
type Register = (target: Element, out: HTMLElement) => () => void;
const MeasureContext = createContext<Register | null>(null);

const readout = (element: Element) => {
  const box = element as HTMLElement;
  // Layout size, before any press scale: what the token set gives the control.
  return `${box.offsetWidth} × ${box.offsetHeight}`;
};

function useMeasureRegister(enabled: boolean): Register | null {
  const [register, setRegister] = useState<Register | null>(null);
  useEffect(() => {
    if (!enabled) {
      setRegister(null);
      return;
    }
    const outputs = new Map<Element, HTMLElement>();
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const out = outputs.get(entry.target);
        if (out) out.textContent = readout(entry.target);
      }
    });
    setRegister(() => (target: Element, out: HTMLElement) => {
      outputs.set(target, out);
      out.textContent = readout(target);
      observer.observe(target, { box: 'border-box' });
      return () => {
        observer.unobserve(target);
        outputs.delete(target);
      };
    });
    return () => observer.disconnect();
  }, [enabled]);
  return register;
}

function Measured({ selector, children }: { selector: string; children: ReactNode }) {
  const register = useContext(MeasureContext);
  const cellRef = useRef<HTMLDivElement>(null);
  const outRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const cell = cellRef.current;
    const out = outRef.current;
    if (!register || !cell || !out) return;
    const target = cell.querySelector(selector) ?? cell.firstElementChild;
    return target ? register(target, out) : undefined;
  }, [register, selector]);
  return (
    <>
      <div ref={cellRef} className="wb-cell-body">
        {children}
      </div>
      {register && <span ref={outRef} className="wb-measure" data-wb-measure />}
    </>
  );
}

function NotApplicable({ reason }: { reason: string }) {
  return (
    <span className="wb-na">
      <span className="wb-na-mark">n/a</span> {reason}
    </span>
  );
}

const dataFor = (values: Record<string, string>) =>
  Object.fromEntries(Object.entries(values).map(([axis, value]) => [`data-${axis}`, value]));

function Cell({
  spec,
  kind,
  cell,
  reason,
  render,
  span,
}: {
  spec: ComponentSpec;
  kind: 'react' | 'static';
  cell: MatrixCell;
  reason: string | null;
  render: (cell: MatrixCell) => ReactNode;
  /** The row's other columns, n/a for one reason, folded into this cell (spanRestRows). */
  span?: { columns: number; states: string; reason: string };
}) {
  const forced = FORCED_BY_STATE[cell.state];
  return (
    <td
      data-wb-cell=""
      data-wb-kind={kind}
      data-state={cell.state}
      {...dataFor(cell.values)}
      {...(reason ? { 'data-wb-na': '' } : {})}
      {...(span ? { colSpan: span.columns, 'data-wb-span': '' } : {})}
    >
      {reason ? (
        <NotApplicable reason={reason} />
      ) : (
        <div className="wb-cell" {...(forced ? { [FORCE_ALL_ATTR]: forced.join(' ') } : {})}>
          <Measured selector={spec.measure ?? ':scope > *'}>{render(cell)}</Measured>
        </div>
      )}
      {span && (
        <p className="wb-span-note">
          <NotApplicable reason={`${span.states}: ${span.reason}`} />
        </p>
      )}
    </td>
  );
}

/** Whether a row's rest cell takes the row: it draws, and every other state is n/a for one reason. */
function restSpan(spec: ComponentSpec, cellFor: (state: MatrixState) => MatrixCell, reasonOf: (cell: MatrixCell) => string | null) {
  if (!spec.spanRestRows || spec.states[0] !== 'rest' || spec.states.length < 2) return undefined;
  if (reasonOf(cellFor('rest')) !== null) return undefined;
  const others = spec.states.slice(1).map((state) => reasonOf(cellFor(state)));
  const [first] = others;
  if (first === null || first === undefined || !others.every((reason) => reason === first)) return undefined;
  return { columns: spec.states.length, states: spec.states.slice(1).map((state) => STATE_LABEL[state]).join(', '), reason: first };
}

function MatrixTable({ spec, block, captionId }: { spec: ComponentSpec; block: string | null; captionId: string }) {
  const [rowAxis, blockAxis] = spec.axes;
  const rows = rowAxis ? rowAxis.values : [''];
  const twin = spec.staticTwin;
  const valuesFor = (row: string): Record<string, string> => ({
    ...(rowAxis ? { [rowAxis.name]: row } : {}),
    ...(blockAxis && block !== null ? { [blockAxis.name]: block } : {}),
  });
  const cellFor = (row: string, state: MatrixState): MatrixCell => ({ values: valuesFor(row), state, label: spec.label });

  // A block where no static row exists at all says so once, not once per row.
  const staticRowReasons = twin ? rows.map((row) => twin.rowNotApplicable?.(valuesFor(row)) ?? null) : [];
  const staticAllAbsent =
    twin && staticRowReasons.length > 0 && staticRowReasons.every((reason) => reason !== null && reason === staticRowReasons[0]);
  const caption = blockAxis && block !== null ? `${blockAxis.label}: ${block}` : spec.title;

  return (
    <div className="wb-matrix-scroll" tabIndex={0} role="region" aria-labelledby={captionId}>
      <table className="wb-matrix">
        <caption id={captionId}>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{rowAxis?.label ?? 'Specimen'}</th>
            {spec.states.map((state) => (
              <th scope="col" key={state}>
                {STATE_LABEL[state]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const values = valuesFor(row);
            const staticReason = staticRowReasons[index] ?? null;
            const classes = twin?.classes(values);
            return (
              <Fragment key={row}>
                <tr data-wb-kind="react">
                  <th scope="row">
                    <span className="wb-row-name">{row || spec.title}</span>
                    <span className="wb-row-kind">React</span>
                  </th>
                  {(() => {
                    const reactReason = (cell: MatrixCell) => spec.notApplicable?.(cell) ?? null;
                    const span = restSpan(spec, (state) => cellFor(row, state), reactReason);
                    if (span) return <Cell spec={spec} kind="react" cell={cellFor(row, 'rest')} reason={null} render={spec.render} span={span} />;
                    return spec.states.map((state) => {
                      const cell = cellFor(row, state);
                      return <Cell key={state} spec={spec} kind="react" cell={cell} reason={reactReason(cell)} render={spec.render} />;
                    });
                  })()}
                </tr>
                {twin && !staticAllAbsent && (
                  <tr data-wb-kind="static">
                    <th scope="row">
                      <span className="wb-row-name">{row || spec.title}</span>
                      <span className="wb-row-kind">{classes ?? twin.label}</span>
                    </th>
                    {staticReason ? (
                      <td colSpan={spec.states.length} data-wb-na="" data-wb-kind="static" {...dataFor(values)}>
                        <NotApplicable reason={staticReason} />
                      </td>
                    ) : (
                      spec.states.map((state) => {
                        const cell = cellFor(row, state);
                        return (
                          <Cell key={state} spec={spec} kind="static" cell={cell} reason={twin.notApplicable?.(cell) ?? null} render={twin.render} />
                        );
                      })
                    )}
                  </tr>
                )}
              </Fragment>
            );
          })}
          {twin && staticAllAbsent && (
            <tr data-wb-kind="static">
              <th scope="row">
                <span className="wb-row-name">{twin.label}</span>
              </th>
              <td colSpan={spec.states.length} data-wb-na="" data-wb-kind="static" {...(blockAxis && block !== null ? { [`data-${blockAxis.name}`]: block } : {})}>
                <NotApplicable reason={staticRowReasons[0] as string} />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/**
 * The surface the matrix sits on. Card is the registry Card, so an overlay's card rules reach it.
 * Work panel is a stand-in for AppShell, its toolbar and its panes (registry/new-york/ui/app-shell.tsx):
 * the same data-slot values and the same backgrounds, so a proposal's rules on
 * [data-slot="app-shell-panes"] (A's panel ladder, its card in the panel, its rim) apply here
 * exactly as on a screen. Divs, not the registry parts: AppShellPanes is a <main>, and a page
 * holds one. The toolbar strip closes the panel's top edge, as the toolbar does on a screen.
 */
function SurfaceFrame({ surface, children }: { surface: Surface; children: ReactNode }) {
  if (surface === 'card') {
    return (
      <Card className="wb-surface" data-surface="card">
        {children}
      </Card>
    );
  }
  if (surface === 'panel') {
    return (
      <div className="wb-panel" data-slot="app-shell">
        <div className="wb-panel-toolbar" data-slot="app-shell-toolbar">
          Work panel
        </div>
        <div className="wb-surface wb-panel-panes" data-surface="panel" data-slot="app-shell-panes">
          <div className="wb-panel-pane" data-slot="app-shell-pane">
            {children}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="wb-surface" data-surface={surface}>
      {children}
    </div>
  );
}

const DENSITY_PROBES: Density[] = ['default', 'compact'];
const DENSITY_TOKENS = ['--row-height', '--control-height', '--control-height-compact', '--touch-target-min'];

/** True when the active tokens give every density the same values: the control then changes nothing. */
function useDensityIsInert(probeRoot: RefObject<HTMLDivElement | null>, version: number): boolean {
  const [inert, setInert] = useState(false);
  useLayoutEffect(() => {
    const root = probeRoot.current;
    if (!root) return;
    const readings = Array.from(root.querySelectorAll<HTMLElement>('[data-wb-density-probe]')).map((probe) => {
      const style = getComputedStyle(probe);
      return DENSITY_TOKENS.map((token) => style.getPropertyValue(token).trim()).join('|');
    });
    setInert(readings.length > 1 && readings.every((reading) => reading === readings[0]));
  });
  void version;
  return inert;
}

export interface SpecimenProps {
  spec: ComponentSpec;
  /** One value of the block axis, or every one. */
  block: string;
  surface: Surface;
  density: Density;
  measure: boolean;
  /** A key for ids: the quadrant this specimen sits in. */
  idPrefix: string;
  /** Bumps when the stylesheets change, so the density reading is taken again. */
  version: number;
}

/** One specimen region: a shell stand-in (font, colours) with data-density, on its surface. */
export function Specimen({ spec, block, surface, density, measure, idPrefix, version }: SpecimenProps) {
  const register = useMeasureRegister(measure);
  const probeRoot = useRef<HTMLDivElement>(null);
  const inert = useDensityIsInert(probeRoot, version);
  const blockAxis = spec.axes[1];
  const blocks: (string | null)[] = blockAxis ? (block ? [block] : [...blockAxis.values]) : [null];

  return (
    <div className="wb-specimen-region" ref={probeRoot}>
      {DENSITY_PROBES.map((value) => (
        <span key={value} hidden data-wb-density-probe="" {...(value !== 'default' ? { 'data-density': value } : {})} />
      ))}
      {density !== 'default' && inert && (
        <p className="wb-note" data-testid="density-inert">
          This token set defines no density here: the matrix looks the same at every density.
        </p>
      )}
      <div className="wb-specimen" data-wb-specimen="" {...(density !== 'default' ? { 'data-density': density } : {})}>
        <MeasureContext.Provider value={register}>
          <SurfaceFrame surface={surface}>
            {/* An id holds no space: aria-labelledby splits on it, so "icon and label" would name its
                region after the "icon" block's caption (axe landmark-unique). */}
            {blocks.map((value) => (
              <MatrixTable key={value ?? 'all'} spec={spec} block={value} captionId={`${idPrefix}-${(value ?? 'all').replace(/\s+/g, '-')}`} />
            ))}
          </SurfaceFrame>
        </MeasureContext.Provider>
      </div>
    </div>
  );
}
