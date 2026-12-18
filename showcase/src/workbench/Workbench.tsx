import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { COMPONENTS, GROUPS, findComponent } from './index';
import { installForcedStates, type ForceReport } from './force-states';
import { Specimen } from './Matrix';
import { DENSITIES, SURFACES, SURFACE_LABEL, type Density, type Surface, type WorkbenchView } from './params';
import './workbench.css';

/**
 * The component workbench (ECH-527, workbench plan steps 1 and 2): a rail of components and pages,
 * then one component's page with its specimen matrix. App routes here for ?component=<name>.
 */

/** A block's body as a component of its own, so a block may hold state (SpecBlock, W5-05). */
function BlockBody({ render, where }: { render: (where: string) => ReactNode; where: string }) {
  return <>{render(where)}</>;
}

/** The four profile and theme pairs as subtrees of a presentation light root (plan 3.4). Every
 * profile and theme rule in dist/tokens.css and the proposals has a subtree twin; one element with
 * both classes cascades as a root with both attributes does. */
export const QUADRANTS = [
  { id: 'presentation-light', label: 'Presentation, light', className: '' },
  { id: 'presentation-dark', label: 'Presentation, dark', className: 'dark' },
  { id: 'operations-light', label: 'Operations, light', className: 'design-operations' },
  { id: 'operations-dark', label: 'Operations, dark', className: 'dark design-operations' },
] as const;

export interface WorkbenchPage {
  id: string;
  label: string;
  /** A short marker shown beside the label, never colour alone. */
  marker?: string;
}

export interface WorkbenchProps {
  view: WorkbenchView;
  onChange: (next: WorkbenchView) => void;
  onOpenPage: (page: string) => void;
  pages: readonly WorkbenchPage[];
  /** ?embed=1: the page alone, without the rail, as a frame shows it. */
  embed: boolean;
  /** What the toolbar sets on the root, for the single view's label. */
  design: string;
  theme: string;
  tokens: string;
}

/** Installs the forced-state engine while the workbench is shown, and reports what it rewrote. */
function useForcedStates(): { report: ForceReport | null; version: number } {
  const [state, setState] = useState<{ report: ForceReport | null; version: number }>({ report: null, version: 0 });
  useEffect(
    () => installForcedStates(document, (report) => setState((value) => ({ report, version: value.version + 1 }))),
    [],
  );
  return state;
}

function Segmented<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="wb-control" role="group" aria-labelledby={`${id}-label`}>
      <span id={`${id}-label`} className="wb-control-label">
        {label}
      </span>
      <div className="wb-segment">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            data-testid={`${id}-${option.value}`}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const sentence = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

function Rail({
  active,
  onOpenComponent,
  onOpenPage,
  pages,
}: {
  active: string;
  onOpenComponent: (name: string) => void;
  onOpenPage: (page: string) => void;
  pages: readonly WorkbenchPage[];
}) {
  const groups = GROUPS.map((group) => ({ group, specs: COMPONENTS.filter((spec) => spec.group === group) })).filter(
    (entry) => entry.specs.length > 0,
  );
  return (
    <nav className="wb-rail" aria-label="Workbench">
      <div className="wb-rail-section">
        <h2 className="wb-rail-heading">Components</h2>
        {groups.map(({ group, specs }) => (
          <div key={group} className="wb-rail-group">
            <h3 className="wb-rail-group-name">{group}</h3>
            <ul className="wb-rail-list">
              {specs.map((spec) => (
                <li key={spec.name}>
                  <button
                    type="button"
                    className="wb-rail-item"
                    aria-current={spec.name === active ? 'page' : undefined}
                    data-testid={`rail-${spec.name}`}
                    onClick={() => onOpenComponent(spec.name)}
                  >
                    <span>{spec.title}</span>
                    <span className="wb-rail-markers">
                      <span className="wb-marker">matrix</span>
                      {spec.staticTwin && <span className="wb-marker">static twin</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="wb-rail-section">
        <h2 className="wb-rail-heading">Pages</h2>
        <ul className="wb-rail-list">
          {pages.map((page) => (
            <li key={page.id}>
              <button type="button" className="wb-rail-item" onClick={() => onOpenPage(page.id)}>
                <span>{page.label}</span>
                {page.marker && (
                  <span className="wb-rail-markers">
                    <span className="wb-marker">{page.marker}</span>
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="wb-fact">
      <dt>{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function Workbench({ view, onChange, onOpenPage, pages, embed, design, theme, tokens }: WorkbenchProps) {
  const spec = findComponent(view.component) ?? COMPONENTS[0];
  const { report, version } = useForcedStates();
  const set = (change: Partial<WorkbenchView>) => onChange({ ...view, ...change });
  const blockAxis = spec.axes[1];
  const legacyTokens = /^v1\./.test(tokens);
  const specimen = { spec, block: view.block, surface: view.surface, density: view.density, measure: view.measure, version };

  return (
    <div
      className="wb"
      data-testid="workbench"
      data-component={spec.name}
      data-embed={embed ? '' : undefined}
      data-forced-rules={report?.rules ?? 0}
    >
      {!embed && (
        <Rail
          active={spec.name}
          pages={pages}
          onOpenPage={onOpenPage}
          onOpenComponent={(name) => onChange({ ...view, component: name, block: '' })}
        />
      )}

      <div className="wb-main">
        <header className="wb-header">
          <p className="wb-kicker">{spec.group}</p>
          <h1 className="wb-title">{spec.title}</h1>
          <p className="wb-lede">{spec.useWhen}</p>
          <dl className="wb-facts">
            <Fact term="Install">
              {/* A static pattern ahead of its React twin (W1-25, D-74) ships in dist/tokens.css only. */}
              {spec.source === 'css/components.css' ? (
                <>
                  No React item yet: the class ships in <code>dist/tokens.css</code>
                </>
              ) : (
                // A page for one part of an item (W3-17: FilterChip in filter-bar) installs the item its
                // source file belongs to.
                <code>npx shadcn@latest add @udesign/{spec.source.match(/^registry\/new-york\/ui\/([\w-]+)\.tsx?$/)?.[1] ?? spec.name}</code>
              )}
            </Fact>
            <Fact term="Source">
              <code>{spec.source}</code>
            </Fact>
            <Fact term="Static twin">{spec.staticTwin ? <code>{spec.staticTwin.label.replace(/^Static /, '')}</code> : 'None ships'}</Fact>
            <Fact term="Governed by">
              <ul className="wb-rules">
                {spec.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </Fact>
          </dl>
        </header>

        <div className="wb-controls" role="group" aria-label="Matrix controls">
          <Segmented
            id="wb-quadrants"
            label="Profile and theme"
            value={view.quadrants ? 'all' : 'one'}
            options={[
              { value: 'one', label: 'As the toolbar' },
              { value: 'all', label: 'All four' },
            ]}
            onChange={(value) => set({ quadrants: value === 'all' })}
          />
          <Segmented<Surface>
            id="wb-surface"
            label="Surface"
            value={view.surface}
            options={SURFACES.map((value) => ({ value, label: SURFACE_LABEL[value] }))}
            onChange={(value) => set({ surface: value })}
          />
          <Segmented<Density>
            id="wb-density"
            label="Density"
            value={view.density}
            options={DENSITIES.map((value) => ({ value, label: sentence(value) }))}
            onChange={(value) => set({ density: value })}
          />
          {blockAxis && (
            <Segmented
              id={`wb-${blockAxis.name}`}
              label={blockAxis.label}
              value={view.block || 'all'}
              options={[{ value: 'all', label: 'All' }, ...blockAxis.values.map((value) => ({ value, label: sentence(value) }))]}
              onChange={(value) => set({ block: value === 'all' ? '' : value })}
            />
          )}
          <Segmented
            id="wb-measure"
            label="Measure"
            value={view.measure ? 'on' : 'off'}
            options={[
              { value: 'off', label: 'Off' },
              { value: 'on', label: 'On' },
            ]}
            onChange={(value) => set({ measure: value === 'on' })}
          />
        </div>

        <section className="wb-specimen-section" aria-labelledby="wb-specimen-title">
          <div className="wb-specimen-heading">
            <h2 id="wb-specimen-title" className="wb-section-title">
              Specimen
            </h2>
            <p className="wb-note">
              A specimen grid: it shows the accent variant in many cells at once. Built screens and examples
              still spend one accent per screen (rule 5). Decided by recommendation, the owner may overturn it.
            </p>
            <p className="wb-note" data-testid="forced-report">
              Hover, pressed and focus visible are forced on their cells by copying {report?.rules ?? 0} stylesheet
              rules onto an attribute; disabled and pending are the real props.
              {view.measure && ' Measure prints each control as width × height in CSS pixels, before any press scale.'}
            </p>
            {view.surface === 'panel' && (
              <p className="wb-note" data-testid="panel-note">
                Work panel: the matrix sits in AppShell's work area, a toolbar strip over the panes, with their
                data-slot and background, so a proposal's panel rules reach it as on a screen. With today's
                tokens the panes are transparent: the matrix sits on the page tone. AppShell is operations
                only (rule 6), so no proposal rule reaches the panel in presentation.
              </p>
            )}
            {view.quadrants && (
              <p className="wb-note">
                All four: the page root is held at presentation light, the one base every quadrant can be drawn
                from, and each quadrant is a subtree with the .dark and .design-operations classes. The toolbar's
                profile and theme apply again with As the toolbar. Media queries still answer the window.
                {legacyTokens && ' Releases before v2.0.0 have no subtree classes: use Frame or Compare for them.'}
              </p>
            )}
          </div>

          {view.quadrants ? (
            <div className="wb-quadrants">
              {QUADRANTS.map((quadrant) => (
                <section
                  key={quadrant.id}
                  className={`wb-quadrant ${quadrant.className}`.trim()}
                  data-quadrant={quadrant.id}
                  aria-labelledby={`wb-q-${quadrant.id}`}
                >
                  <h3 id={`wb-q-${quadrant.id}`} className="wb-quadrant-title">
                    {quadrant.label}
                  </h3>
                  <Specimen {...specimen} idPrefix={`wb-${quadrant.id}`} />
                </section>
              ))}
            </div>
          ) : (
            <section className="wb-quadrant wb-quadrant--root" data-quadrant="root" aria-labelledby="wb-q-root">
              <h3 id="wb-q-root" className="wb-quadrant-title">
                {sentence(design)}, {theme}
              </h3>
              <Specimen {...specimen} idPrefix="wb-root" />
            </section>
          )}

          {spec.blocks?.map((block) => (
            <section key={block.id} className="wb-block" data-block={block.id} aria-labelledby={`wb-block-${block.id}`}>
              <h3 id={`wb-block-${block.id}`} className="wb-quadrant-title">
                {block.title}
              </h3>
              {block.note && <p className="wb-note">{block.note}</p>}
              {view.quadrants ? (
                <div className="wb-block-quadrants">
                  {QUADRANTS.map((quadrant) => (
                    <section
                      key={quadrant.id}
                      className={`wb-quadrant ${quadrant.className}`.trim()}
                      data-block-quadrant={quadrant.id}
                      // Named by its block too: a page with two blocks (nav-item's) would otherwise
                      // hold two regions named "presentation, light" (axe landmark-unique).
                      aria-labelledby={`wb-block-${block.id} wb-block-${block.id}-${quadrant.id}`}
                    >
                      <h4 id={`wb-block-${block.id}-${quadrant.id}`} className="wb-quadrant-title">
                        {quadrant.label}
                      </h4>
                      <BlockBody render={block.render} where={quadrant.label} />
                    </section>
                  ))}
                </div>
              ) : (
                <div className="wb-quadrant wb-quadrant--root" data-block-quadrant="root">
                  <BlockBody render={block.render} where="" />
                </div>
              )}
            </section>
          ))}

          {spec.notInMatrix && (
            <div className="wb-not-in-matrix">
              <h3 className="wb-quadrant-title">Not in this matrix</h3>
              <dl className="wb-facts">
                {Object.entries(spec.notInMatrix).map(([state, reason]) => (
                  <Fact key={state} term={state}>
                    {reason}
                  </Fact>
                ))}
              </dl>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
