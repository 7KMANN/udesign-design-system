import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { EditGrid, editGridColumns, type EditGridChange } from '@/components/ui/edit-grid';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Wave 5 slice 4 (W5-21, W5-22, D-112 proposed): the edit grid for cost tables. Kaleb, undo: "Apply
// now, 8s Annuler toast (Recommended)". Every example is live: arrows, Enter or F2, typing, Tab,
// Escape, Delete, Ctrl+C and Ctrl+V, Ctrl+Z and Ctrl+Shift+Z work in each. The rows that show a state
// reached by a key (pending, invalid) press it once on mount, on the cell, without taking the page's
// focus. No static twin: editing in a grid needs script (tests/component-css.test.mjs MIRROR); a
// static page edits through a form of ud-table rows with ud-input cells that posts to the server.

type Line = { id: string; line: string; method: string | null; qty: number | null; unit: number | null; billable: boolean; invoice?: string };

const METHODS = [
  { value: 'broderie', label: 'Broderie' },
  { value: 'dtf', label: 'DTF' },
  { value: 'mise-en-place', label: 'Mise en place' },
];

const LINES: Line[] = [
  { id: 'tuques', line: 'Tuques, acrylique, marine', method: null, qty: 24, unit: 5.85, billable: true },
  { id: 'broderie', line: 'Broderie, devant', method: 'broderie', qty: 24, unit: 3.1, billable: true },
  { id: 'numerisation', line: 'Numérisation du logo', method: 'broderie', qty: 1, unit: 45, billable: true },
  { id: 'dtf', line: 'Transfert DTF, poignet', method: 'dtf', qty: 24, unit: 1.4, billable: false },
  { id: 'montage', line: 'Mise en place', method: 'mise-en-place', qty: 1, unit: 35, billable: true, invoice: 'F-1042' },
];

const col = editGridColumns<Line>();
const COLUMNS = col.columns([
  col.accessor('line', { meta: { label: 'Ligne', kind: 'text', required: true, width: 208, minWidth: 144 } }),
  col.accessor('method', { meta: { label: 'Méthode', kind: 'choice', options: METHODS, width: 136, groupable: true } }),
  col.accessor('qty', { meta: { label: 'Qté', kind: 'number', width: 80, minWidth: 64 } }),
  col.accessor('unit', { meta: { label: 'Coût unitaire', kind: 'money', width: 144 } }),
  col.accessor((line) => Math.round((line.qty ?? 0) * (line.unit ?? 0) * 100) / 100, { id: 'total', meta: { label: 'Total', kind: 'computed', format: 'money', sum: true, width: 112 } }),
  col.accessor('billable', { meta: { label: 'Facturable', kind: 'toggle', width: 128 } }),
]);

// v5.1.0 (Δ-266, proposed): unit costs at three decimals, as a supply's cost per stitch or per cm².
// The unit cost is shown, typed and rounded at three (a summed column at 3 sums at three); the line's
// total stays at the cent.
const UNIT_COSTS: Line[] = [
  { id: 'fil', line: 'Fil, par 1 000 points', method: 'broderie', qty: 18, unit: 0.035, billable: true },
  { id: 'encre', line: 'Encre DTF, par cm²', method: 'dtf', qty: 240, unit: 0.012, billable: true },
  { id: 'film', line: 'Film DTF, par cm²', method: 'dtf', qty: 240, unit: 0.004, billable: true },
];

const COLUMNS_3 = col.columns([
  col.accessor('line', { meta: { label: 'Ligne', kind: 'text', required: true, width: 208, minWidth: 144 } }),
  col.accessor('qty', { meta: { label: 'Qté', kind: 'number', width: 80, minWidth: 64 } }),
  col.accessor('unit', { meta: { label: 'Coût unitaire', kind: 'money', decimals: 3, width: 144 } }),
  col.accessor((line) => Math.round((line.qty ?? 0) * (line.unit ?? 0) * 100) / 100, { id: 'total', meta: { label: 'Total', kind: 'computed', format: 'money', sum: true, width: 112 } }),
]);

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const never = () => new Promise<void>(() => {});

interface GridProps {
  label: string;
  lang?: 'fr' | 'en';
  grouped?: boolean;
  /** The save never ends: the cell stays pending. */
  stuck?: boolean;
  /** A key pressed once on mount on this cell ([row, column]), without the page's focus. */
  press?: { key: string; at: [number, number] };
  /** The numerisation line's unit cost is refused after 1.2s. */
  refuse?: boolean;
  /** Unit costs at three decimals (Δ-266). */
  thousandths?: boolean;
}

/** One live EditGrid: the example keeps its lines, as a product does. Nothing is saved. */
function Grid({ label, lang = 'fr', grouped = false, stuck = false, press, refuse = false, thousandths = false }: GridProps) {
  const [lines, setLines] = useState(thousandths ? UNIT_COSTS : LINES);
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const pressed = useRef(false);
  useEffect(() => {
    if (!press || pressed.current) return;
    pressed.current = true;
    const cell = box.current?.querySelector(`[data-grid-row="${press.at[0]}"][data-grid-col="${press.at[1]}"]`);
    cell?.dispatchEvent(new KeyboardEvent('keydown', { key: press.key, bubbles: true, cancelable: true }));
  });
  const save = async (change: EditGridChange<Line>) => {
    if (stuck) return never();
    await wait(refuse ? 1200 : 400);
    if (refuse && change.rowId === 'numerisation' && change.columnId === 'unit') throw new Error('La numérisation est déjà facturée.');
    setLines((all) => all.map((line) => (line.id === change.rowId ? { ...line, [change.columnId]: change.value } : line)));
  };
  return (
    <div ref={box} className="min-w-0">
      <EditGrid<Line>
        id={`workbench-${id}`}
        aria-label={label}
        data={lines}
        columns={thousandths ? COLUMNS_3 : COLUMNS}
        getRowId={(line) => line.id}
        onCommit={save}
        locked={(line) => (line.invoice ? (lang === 'en' ? `On invoice ${line.invoice}` : `Facturée sur ${line.invoice}`) : null)}
        defaultGrouping={grouped ? 'method' : null}
        onDuplicateRow={(line) => {
          const copy = { ...line, id: `${line.id}-${lines.length}`, invoice: undefined };
          setLines((all) => [...all, copy]);
          return copy.id;
        }}
        onDeleteRow={(line) => setLines((all) => all.filter((item) => item.id !== line.id))}
        onAddRow={() => {
          const added = `nouvelle-${lines.length}`;
          setLines((all) => [...all, { id: added, line: '', method: null, qty: null, unit: null, billable: true }]);
          return added;
        }}
        lang={lang}
      />
    </div>
  );
}

const Density = ({ density, children }: { density: 'default' | 'compact'; children: ReactNode }) => <div data-density={density}>{children}</div>;

export default examplePage({
  name: 'edit-grid',
  title: 'EditGrid',
  group: 'Content',
  useWhen:
    'Lines a person enters and corrects from the keyboard: a job’s cost lines, a price grid. One Tab stop; the arrows move a cell at a time; Enter or F2 edits, a typed key replaces; Enter commits and moves down, Tab to the next editable cell; Escape puts it back. Each change applies at once with Annuler; Ctrl+Z undoes and Ctrl+Shift+Z redoes. A table people read and act on is DataTable; one value on a record is EditableText.',
  source: 'registry/new-york/ui/edit-grid.tsx',
  rules: [
    'v5.2.0 P-15: a locked row’s words keep every row’s edge, the lock at the cell’s end (on a phone, trailing meta); a computed total is ink at 500; the grid fills its pane, its last column taking the rest',
    'v5.2.0 P-08: on a mouse a header’s menu chevron rests hidden and shows on hover, focus and while its menu is open; the sort arrow always shows',
    'D-112 (proposed): the edit grid on TanStack Table 9, not in core; grid-core.ts holds the keys, the figures and the sums with no React',
    'Kaleb, undo: "Apply now, 8s Annuler toast (Recommended)": a change applies at once; a delete confirms first',
    'D-70, Kaleb: "Lists none, tables light (Recommended)": a grid is a table and keeps the light row line',
    'D-69, Kaleb: "32 everywhere on a mouse (Recommended)": the cells’ controls are 32 on a mouse, 44 on touch; rows follow the density, 44 or 36',
    'Ban 15: a save shows its new value at once with a Spinner and aria-busy',
    'Rule 5: no accent-filled control in the grid; the header menus and "•••" are ghost',
    'Under 768px the rows are ListRows that open a full Drawer of Properties (Δ-236)',
    'Δ-266 (proposed): a money column may take decimals: 3, for a unit cost; shown, typed, rounded and summed at three',
  ],
  states: ['rest'],
  examples: [
    {
      name: 'Every cell kind, 44',
      render: (cell) => (
        <Density density="default">
          <Grid label={`Coûts, ${cell.label}`} />
          <Note>Text, a choice (a native select), a number, money, a computed total, a checkbox; the sum in the footer; the locked line’s lock names its invoice.</Note>
        </Density>
      ),
    },
    {
      name: 'Compact, 36',
      render: (cell) => (
        <Density density="compact">
          <Grid label={`Coûts, compact, ${cell.label}`} />
        </Density>
      ),
    },
    {
      name: 'Pending',
      render: (cell) => (
        <>
          <Grid label={`Coûts, enregistrement, ${cell.label}`} stuck press={{ key: 'Delete', at: [2, 3] }} />
          <Note>The broderie line’s unit cost was cleared and its save never ends: the cell shows the new value with a Spinner and aria-busy.</Note>
        </>
      ),
    },
    {
      name: 'Invalid',
      render: (cell) => (
        <>
          <Grid label={`Coûts, invalide, ${cell.label}`} press={{ key: 'Delete', at: [1, 0] }} />
          <Note>A required cell cleared: refused in place, the danger outline and its message under the cell (aria-invalid, aria-describedby).</Note>
        </>
      ),
    },
    {
      name: 'Refused',
      render: (cell) => (
        <>
          <Grid label={`Coûts, refus, ${cell.label}`} refuse />
          <Note>Change the numérisation line’s unit cost and press Enter: the save is refused after 1.2s, the value comes back and an error toast says why; the focus stays.</Note>
        </>
      ),
    },
    {
      name: 'Unit costs, three decimals',
      render: (cell) => (
        <>
          <Grid label={`Coûts unitaires, ${cell.label}`} thousandths />
          <Note>Coût unitaire has decimals: 3: 0,035 $ shows, edits and saves as 0,035; a fourth decimal rounds as a person does (0,0045 to 0,005). The line’s total stays at the cent.</Note>
        </>
      ),
    },
    {
      name: 'Grouped with sums',
      render: (cell) => <Grid label={`Coûts groupés, ${cell.label}`} grouped />,
    },
    {
      name: 'In English',
      render: (cell) => (
        <div lang="en">
          <Grid label={`Costs, ${cell.label}`} lang="en" />
        </div>
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="edit-grid" example="Phone, 375px" title="EditGrid at 375px" width={375} height="40rem">
          <div className="p-4">
            <Grid label="Coûts" />
          </div>
        </FramedExample>
      ),
    },
  ],
  notInMatrix: {
    'Static twin': 'Editing in a grid needs script: a static page edits through a form of ud-table rows with ud-input cells that posts to the server.',
    'Hover, pressed, focus': 'A cell has no press; its focus ring, the header menus, the checkbox and "•••" show their own states here, live.',
    'Open menus and the drawer': 'The header’s menu, the row’s menu, the delete confirm and the phone’s drawer portal to the page: press them.',
    'Widths': 'Drag a header’s edge, or Alt+Left and Alt+Right on a header: kept in localStorage (ud-grid-widths:<id>).',
  },
  measure: '[data-edit-grid]',
}) satisfies ComponentSpec;
