import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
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

const DENSITY: Record<string, string | undefined> = {
  'No density of its own': undefined,
  Compact: 'compact',
  Default: 'default',
  Comfortable: 'comfortable',
  Floor: 'floor',
  'In a card': undefined,
};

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
                <span className="ud-badge">{row.step}</span>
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
    'Rows of records under column headers, in a scroll region of its own. Use it for data people compare across rows. A column of figures is numeric; a clickable row is a Pressable inside a cell, never a row with a press. Each example sets data-density on the table, as a view does; the hover column forces every row into its hover look at once.',
  source: 'registry/new-york/ui/table.tsx',
  rules: [
    'Rule 2: "A TableRow has no press state."',
    'D-19, DESIGN.md "Typography": "mark a column of figures with TableHead numeric and TableCell numeric"',
    'DESIGN.md "Interaction states": "Selected state needs more than a subtle color shift. Use a clear boundary, marker, or text state."',
    'DESIGN.md "Contrast and accessibility": "Tables require useful headers and should include a caption when surrounding context does not name the dataset."',
    'D-22, D-33: every row keeps the 44px touch floor on touch',
    'Proposal A, the pick (not released): one 44px row at every density but the floor (56px), and a 36px column header with one line under it',
    'Proposal B2 (not released): density per view, a 36px header on the muted fill, transparent in a card',
  ],
  examples: EXAMPLES.map((example) => ({
    name: example,
    // Each region's name is unique on the page: the rest and hover cells name their column.
    render: ({ state }) => {
      const label = `Orders, ${example.toLowerCase()}, ${state}`;
      if (example === 'In a card') {
        return (
          <Card>
            <CardHeader>
              <CardTitle>Orders</CardTitle>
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
      if (example === 'In a card') {
        return (
          <div className="ud-card">
            <h3 className="ud-h3">Orders</h3>
            <StaticTable label={label} />
          </div>
        );
      }
      return atDensity(example, <StaticTable label={label} />);
    },
  })),
  states: ['rest', 'hover'],
  staticLabel: 'Static ud-table',
  staticClasses: (example) => (example === 'In a card' ? 'ud-card, ud-table' : 'ud-table, ud-table-numeric'),
  measure: 'tbody tr',
}) satisfies ComponentSpec;
