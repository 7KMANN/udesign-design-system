import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MetricCard } from '@/components/ui/metric-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

/**
 * Owner question Q4 (roadmap.md section 6), answered by Kaleb on 2026-12-11: "No border ever, tone in
 * content (Recommended)" (D-71, proposed). This exhibit is that answer as it ships, built from the
 * registry alone, with no page style on any card: a card that holds a warning carries its tone in the
 * badge and the icon, a MetricCard in its change, and a card holding a table puts its one action on
 * the title's line (CardAction, ghost, never the accent). Inside a card the same three are sections
 * with a rule between them: no card inside a card in operations.
 *
 * A composed example, not a specimen grid: no accent (rule 5).
 */

const StockLabel = () => (
  <StatusBadge tone="warning" variant="icon">
    Reorder
  </StatusBadge>
);

function JobsTable({ name }: { name: string }) {
  return (
    <Table scrollLabel={name}>
      <TableHeader>
        <TableRow>
          <TableHead>Item</TableHead>
          <TableHead numeric>Qty</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Tees</TableCell>
          <TableCell numeric>48</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Caps</TableCell>
          <TableCell numeric>120</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

/** A warning: its tone is in the badge and its icon, not in the card. */
const ToneCard = () => (
  <Card className="wbc-card wbc-tone">
    <CardHeader>
      <CardTitle as="h4">Low stock</CardTitle>
    </CardHeader>
    <CardContent className="wbc-stack">
      <StockLabel />
      <p className="wbc-text">Black hoodies, size L: 4 left.</p>
    </CardContent>
  </Card>
);

/** The registry MetricCard: its change carries the tone, a sign and an arrow. */
const Metric = () => (
  <MetricCard className="wbc-card wbc-metric" label="Orders this week" value="42" tone="positive" change="+8" detail="from last week" />
);

/** A card holding a table, its one action on the title's line. */
const TableCard = ({ name }: { name: string }) => (
  <Card className="wbc-card wbc-plain">
    <CardHeader>
      <CardTitle as="h4">Open jobs</CardTitle>
      <CardAction>
        <Button variant="ghost">View all</Button>
      </CardAction>
    </CardHeader>
    <CardContent>
      <JobsTable name={name} />
    </CardContent>
  </Card>
);

/** The same three inside one card: sections with a rule between them, no second card. */
function Sections({ name }: { name: string }) {
  return (
    <Card className="wbc-card wbc-plain wbc-outer">
      <CardHeader>
        <CardTitle as="h4">Order UD-1042</CardTitle>
      </CardHeader>
      <CardContent className="wbc-stack wbc-nest">
        <div className="wbc-section">
          <p className="wbc-section-title">Low stock</p>
          <StockLabel />
          <p className="wbc-text">Black hoodies, size L: 4 left.</p>
        </div>
        <div className="wbc-section">
          <p className="wbc-section-title">Orders this week</p>
          <p className="wbc-figure">42</p>
        </div>
        <div className="wbc-section">
          <p className="wbc-section-title">Open jobs</p>
          <JobsTable name={name} />
          <div>
            <Button variant="ghost">View all</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/** One row of the exhibit: the cards on the surface, or the same content inside one card. */
export function Q4({ nested }: { nested: boolean }) {
  const name = `Open jobs${nested ? ', in a card' : ''}`;
  return (
    <div className="wbc-q4" data-wbc-q4={nested ? 'nested' : 'surface'}>
      <div className="wbc-q4-head">
        <p className="wbc-q4-title">{nested ? 'Tone, inside a card: sections, not cards' : 'Tone lives in the content (Q4, D-71)'}</p>
        <p className="wbc-q4-note">
          {nested
            ? 'No card inside a card in operations: a rule separates the sections of one card.'
            : 'Kaleb’s answer to Q4, as it ships: no card has a border in operations, and tone lives in a badge, an icon or a figure. On the Work panel surface every card takes the canvas tone inside the white panel. Proposed until he approves it here.'}
        </p>
      </div>
      <div className="wbc-q4-cards">
        {nested ? (
          <Sections name={name} />
        ) : (
          <>
            <ToneCard />
            <Metric />
            <TableCard name={name} />
          </>
        )}
      </div>
    </div>
  );
}
