import { Card, CardContent } from '@/components/ui/card';
import { ResponsiveCollection } from '@/components/ui/responsive-collection';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Placeholder orders: no real client.
const ORDERS = [
  { id: 'UD-1041', item: 'Hoodie molleton, DTF dos', pieces: 36 },
  { id: 'UD-1042', item: 'T-shirt coton épais, broderie poitrine', pieces: 48 },
];

const collection = (mount: 'both' | 'one' = 'one', label = 'Orders, table') => (
  <ResponsiveCollection
    mount={mount}
    desktop={
      <Table scrollLabel={label}>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Item</TableHead>
            <TableHead numeric>Pieces</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ORDERS.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="[font-family:var(--font-numeric)]">{order.id}</TableCell>
              <TableCell>{order.item}</TableCell>
              <TableCell numeric>{order.pieces}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    }
    mobile={
      <ul className="grid gap-3">
        {ORDERS.map((order) => (
          <li key={order.id}>
            <Card>
              <CardContent className="grid gap-1 p-4">
                <strong>{order.item}</strong>
                <span className="text-[var(--muted-foreground)]">
                  <span className="[font-family:var(--font-numeric)]">{order.id}</span>,{' '}
                  <span className="[font-family:var(--font-numeric)] [font-variant-numeric:var(--font-numeric-variant)]">{order.pieces}</span> pièces
                </span>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    }
  />
);

export default examplePage({
  name: 'responsive-collection',
  title: 'ResponsiveCollection',
  group: 'Content',
  useWhen:
    'One collection, two renderings: a table from md, cards or ListRows below it. Use it for a dense table a phone cannot hold. It answers the window (a media query), not its container, so the phone frame below is the honest view of a phone. It builds only the layout that fits (mount="one", the default from v5.0.0); mount="both" builds both and hides one with CSS, as v4 did.',
  source: 'registry/new-york/ui/responsive-collection.tsx',
  rules: [
    'DESIGN.md "Layout and responsive behavior": "Dense tables switch to a card collection or use deliberate horizontal scrolling with useful sticky context."',
    'DESIGN.md: "Validate at 375px, not only at a desktop browser narrowed by eye."',
    'Rule 5: a control repeated per card is secondary',
    'W3-11 (D-89, proposed): mount="one" mounts only the layout that fits after hydration; the server renders both, so nothing mismatches. It is the default from v5.0.0 (D-109, Δ-241); the codemod writes mount="both" on v4 call sites.',
  ],
  examples: [
    {
      name: 'At this window',
      render: () => (
        <div className="grid gap-2">
          {collection()}
          <Note>From 768px wide the table shows, below it the cards. This row answers the browser window.</Note>
        </div>
      ),
    },
    {
      // W4-31 (Δ-212 proposed): the pair, framed: the table on a desk, the cards on a phone.
      name: 'Desk, 1024px',
      render: () => (
        <FramedExample component="responsive-collection" example="Desk, 1024px" title="ResponsiveCollection at 1024px" width={1024} height="14rem">
          <div className="p-4">{collection('one', 'Orders, table, at 1024px')}</div>
        </FramedExample>
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="responsive-collection" example="Phone, 375px" title="ResponsiveCollection at 375px" width={375} height="18rem">
          <div className="p-4">{collection()}</div>
        </FramedExample>
      ),
    },
    {
      name: 'Mount both',
      render: () => (
        <div className="grid gap-2">
          {collection('both', 'Orders, table, both built')}
          <Note>mount="both", v4's default: both layouts are in the page and CSS hides one. The codemod writes it on a v4 call site so nothing changes; drop it to build only the layout that fits.</Note>
        </div>
      ),
    },
  ],
  notInMatrix: {
    'Static twin': 'None ships: a show and hide wrapper with no surface of its own.',
  },
}) satisfies ComponentSpec;
