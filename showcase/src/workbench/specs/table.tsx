import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, type TableSort } from '@/components/ui/table';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Placeholder orders: no real client. The second row is selected (data-state="selected").
const ROWS = [
  { id: 'UD-1041', item: 'Hoodie, DTF', step: 'En attente', tone: 'neutral' as const, pieces: 36 },
  { id: 'UD-1042', item: 'T-shirt, broderie', step: 'En production', tone: 'progress' as const, pieces: 48 },
  { id: 'UD-1043', item: 'Casquette', step: 'Prêt', tone: 'success' as const, pieces: 24 },
];
const SELECTED = 'UD-1042';

// Codes outside a numeric cell use the numeric roles directly (examples/operations-queue.tsx).
const num = '[font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)]';

// Each density example sets its own data-density, as a documentation surface may (D-70): a product
// sets it once on <html>, never on a table.
const DENSITY: Record<string, string | undefined> = {
  'No density of its own': undefined,
  Compact: 'compact',
  Default: 'default',
  'Sorted, sticky header': undefined,
  Grouped: undefined,
  'In a card': undefined,
  'With a caption': undefined,
};

// v5.2.0 (Q-12): a table wider than a phone, with its caption. The caption starts at the table's start,
// so it stays in view while the table scrolls sideways (it was centred on the whole width).
const STOCK = [
  { id: 'PC54', colour: 'Marine', sizes: [0, 2, 4, 0, 1] },
  { id: 'ATC1000', colour: 'Noir', sizes: [3, 0, 0, 5, 2] },
];
const SIZES = ['S', 'M', 'L', 'XL', '2XL'];
const CAPTION = 'Articles en rupture ou sous le seuil, par taille';
// A phone's width, so the table scrolls sideways in its region at every window size.
const PHONE = { inlineSize: '18rem', maxInlineSize: '100%' };

function CaptionedTable({ label }: { label: string }) {
  return (
    <Table scrollLabel={label}>
      <TableCaption>{CAPTION}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Article</TableHead>
          <TableHead>Couleur</TableHead>
          {SIZES.map((size) => (
            <TableHead key={size} numeric>
              {size}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {STOCK.map((row) => (
          <TableRow key={row.id}>
            <TableCell className={`whitespace-nowrap ${num}`}>{row.id}</TableCell>
            <TableCell className="whitespace-nowrap">{row.colour}</TableCell>
            {row.sizes.map((count, i) => (
              <TableCell key={SIZES[i]} numeric>
                {count}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function StaticCaptionedTable({ label }: { label: string }) {
  return (
    <div className="ud-table-scroll" role="region" aria-label={label} tabIndex={0}>
      <table className="ud-table">
        <caption>{CAPTION}</caption>
        <thead>
          <tr>
            <th>Article</th>
            <th>Couleur</th>
            {SIZES.map((size) => (
              <th key={size} className="ud-table-numeric">
                {size}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {STOCK.map((row) => (
            <tr key={row.id}>
              <td className={`whitespace-nowrap ${num}`}>{row.id}</td>
              <td className="whitespace-nowrap">{row.colour}</td>
              {row.sizes.map((count, i) => (
                <td key={SIZES[i]} className="ud-table-numeric">
                  {count}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// More placeholder orders, so the sticky header has rows to scroll under it.
const MORE = [
  ...ROWS,
  { id: 'UD-1044', item: 'Tuque, écusson', step: 'En attente', tone: 'neutral' as const, pieces: 60 },
  { id: 'UD-1045', item: 'Polo, broderie', step: 'En production', tone: 'progress' as const, pieces: 18 },
  { id: 'UD-1046', item: 'Coton ouaté, DTF', step: 'Prêt', tone: 'success' as const, pieces: 30 },
];
type SortKey = 'id' | 'pieces';

/** The order a column shows: its own when it is the sorted one, none otherwise. */
const orderOf = (key: SortKey, sort: { key: SortKey; dir: TableSort }): TableSort => (sort.key === key ? sort.dir : 'none');

/** Rows sorted by the header the person pressed, in a region short enough to scroll (stickyHeader). */
function SortedTable({ label }: { label: string }) {
  const [sort, setSort] = useState<{ key: SortKey; dir: TableSort }>({ key: 'pieces', dir: 'descending' });
  const onSort = (key: SortKey) => () =>
    setSort((prev) => ({ key, dir: prev.key === key && prev.dir === 'descending' ? 'ascending' : 'descending' }));
  const rows = [...MORE].sort((a, b) => {
    const order = sort.key === 'pieces' ? a.pieces - b.pieces : a.id.localeCompare(b.id);
    return sort.dir === 'ascending' ? order : -order;
  });
  return (
    // The region scrolls on its own only with a height: here the specimen gives it one.
    <div className="[&_[role=region]]:max-h-[10rem]">
      <Table scrollLabel={label} stickyHeader>
        <TableHeader>
          <TableRow>
            <TableHead sort={orderOf('id', sort)} onSort={onSort('id')}>
              Order
            </TableHead>
            <TableHead>Item</TableHead>
            <TableHead numeric sort={orderOf('pieces', sort)} onSort={onSort('pieces')}>
              Pieces
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell className={`whitespace-nowrap ${num}`}>{row.id}</TableCell>
              <TableCell className="whitespace-nowrap">{row.item}</TableCell>
              <TableCell numeric>{row.pieces}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function StaticSortedTable({ label }: { label: string }) {
  const rows = [...MORE].sort((a, b) => b.pieces - a.pieces);
  return (
    <div className="ud-table-scroll" role="region" aria-label={label} tabIndex={0} style={{ maxBlockSize: '10rem' }}>
      <table className="ud-table ud-table-sticky">
        <thead>
          <tr>
            <th>
              <button className="ud-table-sort" type="button">
                Order
              </button>
            </th>
            <th>Item</th>
            <th className="ud-table-numeric" aria-sort="descending">
              <button className="ud-table-sort" type="button">
                Pieces
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td className={`whitespace-nowrap ${num}`}>{row.id}</td>
              <td className="whitespace-nowrap">{row.item}</td>
              <td className="ud-table-numeric">{row.pieces}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const GROUPS = [
  { name: 'En production', rows: [MORE[1], MORE[4]] },
  { name: 'Prêt', rows: [MORE[2], MORE[5]] },
];

/** Rows under group headings: a body row each, <th scope="rowgroup"> spanning the columns. */
function GroupedTable({ label }: { label: string }) {
  return (
    <Table scrollLabel={label}>
      <TableHeader>
        <TableRow>
          <TableHead>Order</TableHead>
          <TableHead>Item</TableHead>
          <TableHead numeric>Pieces</TableHead>
        </TableRow>
      </TableHeader>
      {GROUPS.map((group) => (
        <TableBody key={group.name}>
          <TableRow data-row="group">
            <TableHead scope="rowgroup" colSpan={3}>
              {group.name}
            </TableHead>
          </TableRow>
          {group.rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell className={`whitespace-nowrap ${num}`}>{row.id}</TableCell>
              <TableCell className="whitespace-nowrap">{row.item}</TableCell>
              <TableCell numeric>{row.pieces}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      ))}
    </Table>
  );
}

function StaticGroupedTable({ label }: { label: string }) {
  return (
    <div className="ud-table-scroll" role="region" aria-label={label} tabIndex={0}>
      <table className="ud-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Item</th>
            <th className="ud-table-numeric">Pieces</th>
          </tr>
        </thead>
        {GROUPS.map((group) => (
          <tbody key={group.name}>
            <tr className="ud-table-group">
              <th scope="rowgroup" colSpan={3}>
                {group.name}
              </th>
            </tr>
            {group.rows.map((row) => (
              <tr key={row.id}>
                <td className={`whitespace-nowrap ${num}`}>{row.id}</td>
                <td className="whitespace-nowrap">{row.item}</td>
                <td className="ud-table-numeric">{row.pieces}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

function ReactTable({ label }: { label: string }) {
  return (
    <Table scrollLabel={label}>
      <TableHeader>
        <TableRow>
          <TableHead>Order</TableHead>
          <TableHead>Item</TableHead>
          <TableHead>Step</TableHead>
          <TableHead numeric>Pieces</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((row) => (
          // A row has no press state (rule 2); selection is data-state="selected" as shipped.
          <TableRow key={row.id} data-state={row.id === SELECTED ? 'selected' : undefined}>
            <TableCell className={`whitespace-nowrap ${num}`}>{row.id}</TableCell>
            <TableCell className="whitespace-nowrap">{row.item}</TableCell>
            <TableCell>
              <StatusBadge tone={row.tone}>{row.step}</StatusBadge>
            </TableCell>
            <TableCell numeric>{row.pieces}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function StaticTable({ label }: { label: string }) {
  return (
    <div className="ud-table-scroll" role="region" aria-label={label} tabIndex={0}>
      <table className="ud-table">
        <thead>
          <tr>
            <th>Order</th>
            <th>Item</th>
            <th>Step</th>
            <th className="ud-table-numeric">Pieces</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.id} data-state={row.id === SELECTED ? 'selected' : undefined}>
              <td className={`whitespace-nowrap ${num}`}>{row.id}</td>
              <td className="whitespace-nowrap">{row.item}</td>
              <td>
                {/* The tone class, as the React row passes tone to StatusBadge (Δ-102). */}
                <span className={`ud-badge ud-badge-${row.tone}`}>{row.step}</span>
              </td>
              <td className="ud-table-numeric">{row.pieces}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Each density example sets its own data-density, which wins over the Density control above.
const atDensity = (example: string, table: ReactNode) => {
  const density = DENSITY[example];
  return density ? <div data-density={density}>{table}</div> : table;
};

const EXAMPLES = Object.keys(DENSITY);

export default examplePage({
  name: 'table',
  title: 'Table',
  group: 'Content',
  useWhen:
    'Rows of records under column headers, in a scroll region of its own. Use it for data people compare across rows. A column of figures is numeric; a clickable row is a Pressable inside a cell, never a row with a press. A light line separates the rows; a list is not a table and has none. A sortable column header is a ghost button with the order’s arrow; stickyHeader keeps the header in view; a group heading is a body row. The density examples set data-density on the table to show each size, as a documentation page may; a product sets it once on <html>. The hover column forces every row into its hover look at once.',
  source: 'registry/new-york/ui/table.tsx',
  rules: [
    'Rule 2: "A TableRow has no press state."',
    'v5.2.0 P-08: on a mouse an unsorted header’s ⇅ rests hidden and shows on hover or focus; the sorted arrow always shows; touch keeps them all',
    'D-19, DESIGN.md "Typography": "mark a column of figures with TableHead numeric and TableCell numeric"',
    'DESIGN.md "Interaction states": "Selected state needs more than a subtle color shift. Use a clear boundary, marker, or text state."',
    'DESIGN.md "Contrast and accessibility": "Tables require useful headers and should include a caption when surrounding context does not name the dataset."',
    'D-22, D-33: every row keeps the 44px touch floor on touch',
    'D-69 (proposed): 44px rows, 36px compact on a mouse; a 36px column header',
    'D-70 (proposed): tables light, a --row-divider line under every body row but the last; lists none',
    'Rule 5: a sortable header is ghost, never the accent',
  ],
  examples: EXAMPLES.map((example) => ({
    name: example,
    // Each region's name is unique on the page: the rest and hover cells name their column.
    render: ({ state }) => {
      const label = `Orders, ${example.toLowerCase()}, ${state}`;
      if (example === 'Sorted, sticky header') return <SortedTable label={label} />;
      if (example === 'Grouped') return <GroupedTable label={label} />;
      if (example === 'With a caption') {
        return (
          <div style={PHONE}>
            <CaptionedTable label={label} />
          </div>
        );
      }
      if (example === 'In a card') {
        return (
          <Card>
            <CardHeader>
              <CardTitle>Orders</CardTitle>
              <CardAction>
                <Button variant="ghost">View all</Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              <ReactTable label={label} />
            </CardContent>
          </Card>
        );
      }
      return (
        <>
          {atDensity(example, <ReactTable label={label} />)}
          {example === 'No density of its own' && (
            <Note>No data-density of its own: the Density control above sets it on the whole specimen.</Note>
          )}
        </>
      );
    },
    static: ({ state }) => {
      const label = `Orders, static, ${example.toLowerCase()}, ${state}`;
      if (example === 'Sorted, sticky header') return <StaticSortedTable label={label} />;
      if (example === 'Grouped') return <StaticGroupedTable label={label} />;
      if (example === 'With a caption') {
        return (
          <div style={PHONE}>
            <StaticCaptionedTable label={label} />
          </div>
        );
      }
      if (example === 'In a card') {
        return (
          <div className="ud-card">
            <div className="ud-card-header">
              <h3 className="ud-h3">Orders</h3>
              <button className="ud-btn ud-btn-ghost" type="button">
                View all
              </button>
            </div>
            <StaticTable label={label} />
          </div>
        );
      }
      return atDensity(example, <StaticTable label={label} />);
    },
  })),
  states: ['rest', 'hover'],
  staticLabel: 'Static ud-table',
  staticClasses: (example) =>
    example === 'In a card'
      ? 'ud-card, ud-card-header, ud-table'
      : example === 'Sorted, sticky header'
        ? 'ud-table, ud-table-sticky, ud-table-sort'
        : example === 'Grouped'
          ? 'ud-table, ud-table-group'
          : 'ud-table, ud-table-numeric',
  measure: 'tbody tr',
}) satisfies ComponentSpec;
