import { useMemo, useState } from 'react';
import { Archive, ArrowRightLeft, Trash2 } from 'lucide-react';
import { BulkBar, type BulkAction } from '@/components/ui/bulk-bar';
import { DataTable, dataTableColumns, type DataTableEmpty, type SortingState } from '@/components/ui/data-table';
import { ListRow, ListRowMeta } from '@/components/ui/list-row';
import { MenuItem, MenuSeparator } from '@/components/ui/menu';
import { StatusBadge } from '@/components/ui/status-badge';
import { useSelection } from '@/components/ui/use-selection';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Placeholder jobs: no real client. The status drives the groups; the total is summed per group.
type Step = 'attente' | 'production' | 'pret';
type Row = { code: string; item: string; step: Step; pieces: number; total: number; due: string };
const STEPS: { key: Step; label: string; tone: 'neutral' | 'progress' | 'success' }[] = [
  { key: 'attente', label: 'En attente', tone: 'neutral' },
  { key: 'production', label: 'En production', tone: 'progress' },
  { key: 'pret', label: 'Prêt', tone: 'success' },
];
const stepOf = (key: Step) => STEPS.find((step) => step.key === key) ?? STEPS[0];
const ITEMS = ['Hoodie, DTF dos', 'T-shirt, broderie', 'Casquette, écusson', 'Tuque, broderie', 'Polo, broderie', 'Coton ouaté, DTF'];

/** n placeholder jobs, the same on every load. */
function jobs(n: number): Row[] {
  return Array.from({ length: n }, (_, index) => ({
    code: `UD-${1041 + index}`,
    item: ITEMS[index % ITEMS.length],
    step: STEPS[(index * 7) % 3].key,
    pieces: 12 + ((index * 37) % 120),
    total: (12 + ((index * 37) % 120)) * (1800 + ((index * 13) % 9) * 250),
    due: `2026-12-${String(10 + (index % 18)).padStart(2, '0')}`,
  }));
}
const money = new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' });
const formatMoney = (cents: number) => money.format(cents / 100);
const code = '[font-family:var(--font-data)]';

const col = dataTableColumns<Row>();
const COLUMNS = col.columns([
  col.accessor('code', { header: 'Travail', meta: { sticky: 'start', width: 104, cellClassName: `whitespace-nowrap ${code}` } }),
  col.accessor('item', { header: 'Article', enableSorting: false, meta: { width: 200, cellClassName: 'whitespace-nowrap' } }),
  col.accessor('pieces', { header: 'Pièces', meta: { numeric: true, width: 88, aggregate: 'sum', label: 'Pièces' } }),
  col.accessor('total', {
    header: 'Total',
    meta: { numeric: true, width: 120, aggregate: 'sum', label: 'Total', formatAggregate: formatMoney },
    cell: (cell) => formatMoney(cell.getValue()),
  }),
  col.accessor('due', { header: 'Échéance', meta: { width: 112, cellClassName: 'whitespace-nowrap' } }),
  col.accessor('step', {
    header: 'Étape',
    enableSorting: false,
    meta: { width: 144, groupOrder: STEPS.map((step) => step.key), groupLabel: (key) => <StatusBadge tone={stepOf(key as Step).tone}>{stepOf(key as Step).label}</StatusBadge> },
    cell: (cell) => <StatusBadge tone={stepOf(cell.getValue()).tone}>{stepOf(cell.getValue()).label}</StatusBadge>,
  }),
]);

const ACTIONS: BulkAction[] = [
  { id: 'move', label: 'Déplacer vers', icon: <ArrowRightLeft />, options: STEPS.map((step) => ({ value: step.key, label: step.label })), onPick: () => undefined },
  { id: 'archive', label: 'Archiver', icon: <Archive />, onSelect: () => undefined },
  { id: 'delete', label: 'Supprimer', icon: <Trash2 />, onSelect: () => undefined, destructive: true },
];

interface ExampleProps {
  rows?: number;
  grouped?: boolean;
  ticked?: number;
  loading?: boolean;
  empty?: DataTableEmpty;
  page?: boolean;
  bar?: boolean;
  label: string;
  height?: string;
  phone?: boolean;
  /** The third row starts as the row a peek shows (currentRow, Δ-268); a title moves it. */
  current?: boolean;
}

/** One live DataTable: sorts, groups, ticks and pages in place. Nothing is saved. */
function Example({ rows = 8, grouped = false, ticked = 0, loading = false, empty, page: paged = false, bar = false, label, height, phone = false, current = false }: ExampleProps) {
  const data = useMemo(() => jobs(rows), [rows]);
  const [open, setOpen] = useState<string | null>(current ? (data[2]?.code ?? null) : null);
  const [page, setPage] = useState(2);
  const shown = paged ? data.slice((page - 1) * 5, page * 5) : data;
  const ids = useMemo(() => shown.map((row) => row.code), [shown]);
  const selection = useSelection({ ids, defaultValue: { mode: 'some', ids: new Set(ids.slice(0, ticked)), anchor: ids[0] ?? null } });
  const [sorting, setSorting] = useState<SortingState>([{ id: 'due', desc: false }]);
  return (
    <div className="flex flex-col [contain:layout]" style={height ? { height } : undefined}>
      <DataTable
        className="min-h-0 flex-1"
        data={empty ? [] : shown}
        columns={COLUMNS}
        getRowId={(row) => row.code}
        rowLabel={(row) => row.code}
        scrollLabel={label}
        sorting={sorting}
        onSortingChange={setSorting}
        grouping={grouped ? 'step' : null}
        selection={selection}
        rowTitle="code"
        // The workbench stays on its page: the title opens nothing here, but in the current row's
        // example it moves the mark, as a peek would.
        onOpen={current ? (row) => setOpen(row.code) : () => undefined}
        currentRow={current ? open : undefined}
        rowActions={(row) => (
          <>
            <MenuItem icon={<Archive />}>Archiver {row.code}</MenuItem>
            <MenuSeparator />
            <MenuItem variant="destructive" icon={<Trash2 />}>
              Supprimer
            </MenuItem>
          </>
        )}
        loading={loading}
        empty={empty}
        page={paged ? page : undefined}
        pageCount={paged ? Math.ceil(data.length / 5) : undefined}
        onPageChange={setPage}
        mobile={
          phone
            ? (row, { grouping }) => (
                <ListRow
                  value={row.code}
                  title={row.item}
                  titleText={row.code}
                  onOpen={current ? () => setOpen(row.code) : () => undefined}
                  meta={
                    <>
                      <ListRowMeta>{row.code}</ListRowMeta>
                      {/* Grouped by step, the heading names it (P-20): the row does not repeat it. */}
                      {grouping === 'step' ? null : (
                        <ListRowMeta>
                          <StatusBadge tone={stepOf(row.step).tone}>{stepOf(row.step).label}</StatusBadge>
                        </ListRowMeta>
                      )}
                    </>
                  }
                />
              )
            : undefined
        }
        bar={
          bar ? (
            // The view bar keeps one height with or without ticks (Δ-101).
            <div className="flex min-h-[calc(var(--touch-target-min)+var(--space-2)+var(--border-width,1px))] items-center border-b border-[var(--border)] px-[var(--cell-padding-x,1rem)] py-1">
              {selection.count ? <BulkBar selection={selection} actions={ACTIONS} placement="bar" lang="fr" /> : <span className="text-[var(--muted-foreground)]">{rows} travaux</span>}
            </div>
          ) : undefined
        }
        lang="fr"
      />
    </div>
  );
}

export default examplePage({
  name: 'data-table',
  title: 'DataTable',
  group: 'Content',
  useWhen:
    'A table of records people compare, sort and act on: TanStack Table 9 under the registry Table. One sorted column; columns hidden from display options; one grouping, each heading a body row with its fold, count and sums; the selection (useSelection) as a check column, 32 on a mouse; the title cell opens the record (a row has no press); the "•••" and the row’s context menu hold its actions. Past 1,000 rows on a mouse from 768px, only the rows in view render. Under 768px, give mobile and it becomes ListRows, 25 a page.',
  source: 'registry/new-york/ui/data-table.tsx',
  rules: [
    'D-89 (proposed): DataTable on TanStack Table 9 and TanStack Virtual 3, not in core',
    'D-70: a table keeps a light line between rows; a list has none',
    'Kaleb, Q2: "Title opens, controls work (Recommended)": in a table the title cell opens, the check and the pickers work in place (planner’s reading, plan 3.5)',
    'Δ-60: a group heading is a body row at --row-height',
    'Rule 2: a table row has no press; its title, check and "•••" each have their own',
    'Rule 5: never the accent in a repeated row',
    'Wave 1 issue 3: the sticky header and columns take the surface’s own fill',
    'Δ-268 (proposed): currentRow marks the row the peek shows, as ListRow’s current; Δ-218: its Highlight frame in forced colours',
    'v5.2.0 P-03 (extends Δ-215 to tables): on a mouse from 768px the checks rest hidden; a row’s shows on hover or focus, every one once a row is ticked, the header’s on the table pointed at',
  ],
  states: ['rest'],
  examples: [
    { name: 'Sorted', render: (cell) => <Example label={`Travaux triés, ${cell.label}`} /> },
    { name: 'Grouped with sums', render: (cell) => <Example label={`Travaux groupés, ${cell.label}`} rows={9} grouped /> },
    {
      name: 'Ticked, bulk bar',
      render: (cell) => (
        <>
          <Example label={`Travaux cochés, ${cell.label}`} rows={6} ticked={2} bar />
          <Note>Two rows ticked: the view bar holds BulkBar placement="bar" and keeps its height (Δ-101). Shift+click a check to tick a range; Escape clears.</Note>
        </>
      ),
    },
    {
      name: 'Current row, the peek’s',
      render: (cell) => (
        <>
          <Example label={`Travaux, aperçu ouvert, ${cell.label}`} rows={6} ticked={1} current phone />
          <Note>currentRow names the row the peek shows (Δ-268, proposed): its title is aria-current, its row keeps the hover tone, a ticked row keeps its fill; in forced colours a Highlight frame. Press another title to move it. Under 768px its ListRow gets current.</Note>
        </>
      ),
    },
    { name: 'Loading', render: (cell) => <Example label={`Travaux en chargement, ${cell.label}`} loading /> },
    {
      name: 'Empty, no results',
      render: (cell) => <Example label={`Travaux sans résultat, ${cell.label}`} empty={{ cause: 'no-results', description: 'Aucun travail ne correspond aux filtres.', onClear: () => undefined }} />,
    },
    { name: 'Empty, error', render: (cell) => <Example label={`Travaux en erreur, ${cell.label}`} empty={{ cause: 'error', description: 'La liste n’a pas pu se charger.', onRetry: () => undefined }} /> },
    { name: 'Paged', render: (cell) => <Example label={`Travaux par page, ${cell.label}`} rows={23} page /> },
    {
      name: 'Phone list',
      render: (cell) => (
        <>
          <Example label={`Travaux, liste, ${cell.label}`} rows={30} phone />
          <Note>Under 768px (open with &amp;viewport=mobile) the rows are ListRows, 25 a page, with the phone Pagination; from 768px the table.</Note>
        </>
      ),
    },
    {
      name: 'Phone list, grouped',
      render: (cell) => (
        <>
          <Example label={`Travaux groupés, liste, ${cell.label}`} rows={30} grouped phone />
          <Note>Under 768px (open with &amp;viewport=mobile) a grouped table keeps its groups (v5.2.0 P-20): each heading folds its group and gives its count, the rows leave the step to it, 25 rows a page.</Note>
        </>
      ),
    },
    {
      name: '2,000 rows, virtual',
      render: (cell) => (
        <>
          <Example label={`Deux mille travaux, ${cell.label}`} rows={2000} height="20rem" />
          <Note>Past 1,000 rows on a mouse from 768px, only the rows in view render between two spacer rows; aria-rowcount and aria-rowindex give the place. On touch it pages 100 at a time.</Note>
        </>
      ),
    },
  ],
  notInMatrix: {
    'Static twin': 'ud-table is the static table (the row lines, the sticky header, ud-table-sticky-start for a leading column); sorting, grouping, the selection and virtual rows need script.',
    'Hover, pressed': 'A row has no press; the title, the check, the sort buttons and "•••" show their own states on hover and press here, live.',
    'Open menus': 'The "•••" and the context menu portal to the page: press "•••" or right-click a row.',
  },
}) satisfies ComponentSpec;
