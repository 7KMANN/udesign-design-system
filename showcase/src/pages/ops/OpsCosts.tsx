// The cost tables (wave 5 slice 4, W5-23, Δ-237; D-112 proposed): job J-2431's cost lines in an
// EditGrid. Kaleb, undo: "Apply now, 8s Annuler toast (Recommended)": every cell change applies at
// once with Undo, Ctrl+Z undoes and Ctrl+Shift+Z redoes; deleting a line confirms first. One line is
// on the deposit invoice and locked; the fake server refuses a unit cost change on the digitizing line
// after FAKE_DELAY (it says that line was invoiced after the page opened), so the refusal shows. The
// columns Display hides are the view's (useViewState), so they come back from the same place. English,
// like the other operations pages. Under 768px the grid is a list that opens a line in a drawer.

import * as React from 'react';
import { AppShell, AppShellHeader, AppShellPane, AppShellPanes } from '@/components/ui/app-shell';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { DisplayOptions } from '@/components/ui/display-options';
import { EditGrid, editGridColumns, type EditGridChange } from '@/components/ui/edit-grid';
import { useSidebarMode } from '@/components/ui/nav-item';
import { useViewState } from '@/components/ui/use-view-state';
import { DATA, FAKE_DELAY, OpsPhoneNav, OpsSidebar, OpsSidebarToggle } from './OpsQueue';
import { getJobs, openQueue, type ViewId } from './queue-data';
import { COST_BUILT_IN, COST_COLUMNS, COST_JOB, COST_LINES, costColumnVisibility, costViewStore, METHODS, REFUSED, SUPPLIERS, type CostLine } from './costs-data';
import './ops-queue.css';
import './ops-costs.css';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const col = editGridColumns<CostLine>();
// 912px with the row's "•••": the grid fits the 1200 preview with the sidebar open, every header whole
// (fix list item 22; the widths were 1032 in all).
const COLUMNS = col.columns([
  col.accessor('line', { meta: { label: 'Line', kind: 'text', required: true, width: 192, minWidth: 160 } }),
  col.accessor('method', { meta: { label: 'Method', kind: 'choice', options: METHODS, width: 120, groupable: true } }),
  col.accessor('supplier', { meta: { label: 'Supplier', kind: 'choice', options: SUPPLIERS, width: 152, groupable: true } }),
  col.accessor('qty', {
    meta: {
      label: 'Qty',
      kind: 'number',
      width: 80,
      minWidth: 72,
      validate: (value) => (typeof value === 'number' && (value < 0 || !Number.isInteger(value)) ? 'A whole number, 0 or more' : null),
    },
  }),
  col.accessor('unit', {
    meta: { label: 'Unit cost', kind: 'money', width: 104, minWidth: 96, validate: (value) => (typeof value === 'number' && value < 0 ? 'A cost of 0 or more' : null) },
  }),
  col.accessor((line) => Math.round((line.qty ?? 0) * (line.unit ?? 0) * 100) / 100, { id: 'total', meta: { label: 'Total', kind: 'computed', format: 'money', sum: true, width: 112 } }),
  col.accessor('billable', { meta: { label: 'Billable', kind: 'toggle', width: 96 } }),
]);

export function OpsCosts() {
  const [lines, setLines] = React.useState<CostLine[]>(COST_LINES);
  const views = useViewState({ store: costViewStore, builtIn: COST_BUILT_IN, lang: 'en' });
  const visibility = costColumnVisibility(views.state.columns);
  const made = React.useRef(0);

  // The fake server: every save takes FAKE_DELAY; the digitizing line's unit cost is refused.
  const save = async (change: EditGridChange<CostLine>) => {
    await wait(FAKE_DELAY);
    if (change.rowId === REFUSED.id && change.columnId === REFUSED.column) throw new Error(REFUSED.reason);
    setLines((all) => all.map((line) => (line.id === change.rowId ? { ...line, [change.columnId]: change.value } : line)));
  };

  const nav = { current: 'costs' as const, jobs: getJobs(), onNavigate: (view: ViewId) => openQueue(view) };
  const sidebar = useSidebarMode();

  return (
    <div>
      <AppShell className="oq-shell" sidebar={sidebar.mode}>
        <OpsSidebar {...nav} folded={sidebar.folded} />
        <AppShellHeader
          breadcrumbs={
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <OpsPhoneNav {...nav} />
              <OpsSidebarToggle sidebar={sidebar} />
              <Breadcrumbs
                lang="en"
                className="min-w-0"
                items={[{ label: 'Finance' }, { label: 'Costs' }, { label: <span className={DATA}>{COST_JOB.code}</span> }]}
              />
            </div>
          }
          actions={<DisplayOptions views={views} columns={[...COST_COLUMNS]} lang="en" />}
          title={COST_JOB.title}
          description={
            <span className="flex flex-wrap items-center gap-2">
              <span className={DATA}>{COST_JOB.code}</span>
              <span aria-hidden="true">·</span>
              <span>{COST_JOB.client}</span>
            </span>
          }
        />
        <AppShellPanes>
          <AppShellPane aria-label="Cost lines">
            <div className="oc-costs" lang="en">
              <EditGrid<CostLine>
                id={`ops-costs-${COST_JOB.code}`}
                aria-label={`Cost lines for ${COST_JOB.code}`}
                data={lines}
                columns={COLUMNS}
                getRowId={(line) => line.id}
                onCommit={save}
                locked={(line) => (line.invoice ? `On invoice ${line.invoice}: it no longer changes here` : null)}
                columnVisibility={visibility}
                onColumnVisibilityChange={(next) => views.update({ columns: COST_COLUMNS.map((column) => column.value).filter((id) => next[id] !== false) })}
                onDuplicateRow={async (line) => {
                  await wait(FAKE_DELAY / 4);
                  made.current += 1;
                  const copy: CostLine = { ...line, id: `${line.id}-copy-${made.current}`, invoice: undefined };
                  setLines((all) => {
                    const at = all.findIndex((item) => item.id === line.id);
                    return [...all.slice(0, at + 1), copy, ...all.slice(at + 1)];
                  });
                  return copy.id;
                }}
                onDeleteRow={async (line) => {
                  await wait(FAKE_DELAY);
                  setLines((all) => all.filter((item) => item.id !== line.id));
                }}
                onAddRow={() => {
                  made.current += 1;
                  const id = `new-${made.current}`;
                  setLines((all) => [...all, { id, line: '', method: null, supplier: 'in-house', qty: null, unit: null, billable: true }]);
                  return id;
                }}
                lang="en"
              />
            </div>
          </AppShellPane>
        </AppShellPanes>
      </AppShell>
    </div>
  );
}
