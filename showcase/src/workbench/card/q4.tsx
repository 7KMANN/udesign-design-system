import type { CSSProperties, ReactNode } from 'react';
import { ArrowUp, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { MetricCard } from '@/components/ui/metric-card';
import { StatusBadge } from '@/components/ui/status-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

/**
 * Owner question Q4 (roadmap.md section 6): what may a quiet card carry? The three options side by
 * side, each built with page styles scoped to this specimen (card.css, .wbc-option[data-option]),
 * from tokens only. None of them ships: the registry Card, MetricCard and the overlay are unchanged.
 * Every column holds the same content, so the card treatment is the only difference: a tone card, a
 * MetricCard and a card holding a table, on the surface; then the same three inside a card.
 *
 * A composed example, not a specimen grid: no accent (rule 5), secondary buttons only.
 */

export type OptionId = 'a' | 'b' | 'c';

/** Kaleb answered (a) on 2026-12-11 (roadmap.md). No option ships until he approves it on this page. */
export const ANSWERED: OptionId = 'a';

export function optionTitle(id: OptionId) {
  return id === ANSWERED ? `Option ${id}, Kaleb’s answer, not shipped` : `Option ${id}, not shipped`;
}

const OPTIONS: { id: OptionId; summary: string; nested: string }[] = [
  {
    id: 'a',
    summary:
      'No card has a border. Tone lives in a badge, an icon and the figure: the metric shows its change in the metric tone with a sign and an arrow.',
    nested: 'Cards do not nest: a rule separates the sections of one card.',
  },
  {
    id: 'b',
    summary: 'A tone card keeps a tone fill and a tone border. A plain card has no border.',
    nested:
      'A nested card steps one tone further. Built with its fill only: no token steps the ladder inside it, so its secondary button takes the same fill.',
  },
  {
    id: 'c',
    summary: 'A tone card keeps its tone fill, with no border: what the A and B2 overlays do today on the canvas.',
    nested: 'A nested card takes the same tone as the card around it: no step.',
  },
];

const StockLabel = () => (
  <StatusBadge tone="warning" icon={<TriangleAlert aria-hidden="true" className="size-3" />}>
    Reorder
  </StatusBadge>
);

const Delta = () => (
  <span className="wbc-delta">
    <ArrowUp aria-hidden="true" className="size-4" />
    +8 from last week
  </span>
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

/** The tone card: a warning, its title and words, its badge. Its fill and border are the option's. */
const ToneCard = () => (
  <Card className="wbc-card wbc-tone" data-tone="warning">
    <CardHeader>
      <CardTitle as="h4">Low stock</CardTitle>
    </CardHeader>
    <CardContent className="wbc-stack">
      <StockLabel />
      <p className="wbc-text">Black hoodies, size L: 4 left.</p>
    </CardContent>
  </Card>
);

/** The registry MetricCard, positive. Option a takes its tone off the card and onto the change. */
const Metric = () => (
  <MetricCard className="wbc-card wbc-metric" label="Orders this week" value="42" tone="positive" detail={<Delta />} />
);

/** A plain card holding a table and a repeated action, secondary (rule 5). */
const TableCard = ({ name }: { name: string }) => (
  <Card className="wbc-card wbc-plain">
    <CardHeader>
      <CardTitle as="h4">Open jobs</CardTitle>
    </CardHeader>
    <CardContent>
      <JobsTable name={name} />
    </CardContent>
    <CardFooter>
      <Button variant="secondary">View all</Button>
    </CardFooter>
  </Card>
);

/** Option a inside a card: no second card, a rule between the sections instead. */
function Sections({ name }: { name: string }) {
  return (
    <>
      <div className="wbc-section">
        <p className="wbc-section-title">Low stock</p>
        <StockLabel />
        <p className="wbc-text">Black hoodies, size L: 4 left.</p>
      </div>
      <div className="wbc-section">
        <p className="wbc-section-title">Orders this week</p>
        <p className="wbc-figure">42</p>
        <Delta />
      </div>
      <div className="wbc-section">
        <p className="wbc-section-title">Open jobs</p>
        <JobsTable name={name} />
        <div>
          <Button variant="secondary">View all</Button>
        </div>
      </div>
    </>
  );
}

function Column({ option, nested }: { option: (typeof OPTIONS)[number]; nested: boolean }) {
  const name = `Open jobs, option ${option.id}${nested ? ', in a card' : ''}`;
  let body: ReactNode;
  if (!nested) {
    body = (
      <>
        <ToneCard />
        <Metric />
        <TableCard name={name} />
      </>
    );
  } else {
    body = (
      <Card className="wbc-card wbc-plain wbc-outer">
        <CardHeader>
          <CardTitle as="h4">Order UD-1042</CardTitle>
        </CardHeader>
        <CardContent className="wbc-stack wbc-nest">
          {option.id === 'a' ? (
            <Sections name={name} />
          ) : (
            <>
              <ToneCard />
              <Metric />
              <TableCard name={name} />
            </>
          )}
        </CardContent>
      </Card>
    );
  }
  return (
    // Rows the column shares with the others: its head, then each top-level card.
    <div className="wbc-option" data-option={option.id} style={{ '--wbc-rows': nested ? 2 : 4 } as CSSProperties}>
      <div className="wbc-option-head">
        <h4 className="wbc-option-title">
          {optionTitle(option.id)}
        </h4>
        <p className="wbc-option-note">{nested ? option.nested : option.summary}</p>
      </div>
      {body}
    </div>
  );
}

/** One row of the exhibit: the cards on the surface, or the same cards inside a card. */
export function Q4({ nested }: { nested: boolean }) {
  return (
    <div className="wbc-q4" data-wbc-q4={nested ? 'nested' : 'surface'}>
      <div className="wbc-q4-head">
        <p className="wbc-q4-title">
          {nested ? 'Q4, nested: the same three inside a card' : 'Q4. What may a quiet card carry?'}
        </p>
        <p className="wbc-q4-note">
          {nested
            ? 'Under the A and B2 overlays a card inside a card gets the same tone (the B2 README, issue 3).'
            : 'Page styles on this specimen only. Read them under operations with proposal A, the pick: its quiet card, borderless as in B2, is the one they are written against. On the Work panel surface A gives every card the canvas tone inside the white panel, and option a’s quiet cards take it too. roadmap.md records Kaleb’s answer (a) on 2026-12-11; it becomes a decision only once he approves it here.'}
        </p>
      </div>
      <div className="wbc-q4-options">
        {OPTIONS.map((option) => (
          <Column key={option.id} option={option} nested={nested} />
        ))}
      </div>
    </div>
  );
}
