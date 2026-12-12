import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { CONTROL_ATTR, HELD, HELD_NAMES, type Held } from '../card/controls';
import { Q4 } from '../card/q4';
import '../card/card.css';
import type { ComponentSpec, MatrixCell } from '../types';

// The Card page (ECH-527, roadmap 4.2 item 1), the key component of the pick (A, Quiet Canvas). Each block is one
// thing a card holds; its two rows are that thing on the surface (the Surface control picks page,
// card, muted, sunken or the work panel) and inside a registry Card, so the ladder inside a card is judged against
// the ladder outside it, state by state. The first block, tone, is owner question Q4: its three
// options side by side (card/q4.tsx), built with page styles on this specimen only (card/card.css).

const WHERE = ['on the surface', 'in a card'] as const;
const HOLDS = ['tone', ...HELD_NAMES] as const;

const inCard = (values: Record<string, string>) => values.where === 'in a card';
const heldOf = (values: Record<string, string>) => (values.holds === 'tone' ? null : HELD[values.holds as Held]);

/** A block that holds a label, not a control: nothing to force. */
const LABEL_REASON = 'A label, not a control.';
const Q4_REASON = 'Compared at rest.';

const notApplicable = (cell: MatrixCell): string | null => {
  if (cell.state === 'rest') return null;
  if (cell.values.holds === 'tone') return Q4_REASON;
  return heldOf(cell.values)?.interactive === false ? LABEL_REASON : null;
};

/** The card's one inset, as its anatomy gives it: CardContent, here with no header above it. */
const InCard = ({ children }: { children: ReactNode }) => (
  <Card>
    <CardContent className="pt-[var(--surface-padding,1.5rem)]">{children}</CardContent>
  </Card>
);

export default {
  name: 'card',
  title: 'Card',
  group: 'Content',
  useWhen:
    'One region of related content with one inset: a record section, a metric, a group of fields, a table. A clickable card is a Pressable. In presentation it floats on --shadow-2; in operations it is flat. Under proposal A, the pick, it has no border and sits one tone step off what it sits on: white on the stone canvas, stone inside the white work panel. Proposal B2 also drops the border and gives the card its own hover and pressed ladder.',
  source: 'registry/new-york/ui/card.tsx',
  rules: [
    'Rule 2: a clickable card is Pressable',
    'Rule 5: no accent on a repeated card',
    'Ban 11: tone never by colour alone',
    'Ban 21: no shadow on an operations content card',
    'Ban 29: one inset, nothing past the edge',
    'Ban 31: no card stretched to a neighbour',
    'D-35: containment and card grids',
    'DESIGN.md Interaction states: hover and pressed differ from the floor and from --secondary',
    'DESIGN.md Metric roles: a change uses a metric family',
  ],
  axes: [
    { name: 'where', label: 'Where', values: WHERE },
    { name: 'holds', label: 'Holds', values: HOLDS },
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible'],
  notInMatrix: {
    'Disabled and pending': "Each control's own page shows them. This page compares the ladder on and off a card.",
    'Options a, b and c':
      'Page styles on this specimen only (showcase/src/workbench/card/card.css), from tokens. Not shipped and not tokens: no product may copy them. The owner picks one: question Q4 in roadmap.md section 6.',
    'Accent cells':
      'The accent block is a specimen. The Q4 exhibit is a composed example and spends no accent (rule 5).',
  },
  label: 'Save',
  notApplicable,
  render: (cell) => {
    const held = heldOf(cell.values);
    if (!held) return <Q4 nested={inCard(cell.values)} />;
    return inCard(cell.values) ? <InCard>{held.react()}</InCard> : held.react();
  },
  staticTwin: {
    label: 'Static ud-card',
    classes: (values) => {
      const held = heldOf(values);
      if (!held || !('classes' in held.static)) return null;
      return inCard(values) ? `ud-card, ${held.static.classes}` : held.static.classes;
    },
    rowNotApplicable: (values) => {
      const held = heldOf(values);
      if (!held) return 'The options are styles on the React Card. The A and B2 overlays give ud-card the same card rule as Card.';
      return 'reason' in held.static ? held.static.reason : null;
    },
    notApplicable,
    render: (cell) => {
      const held = heldOf(cell.values);
      if (!held || !('render' in held.static)) return null;
      return inCard(cell.values) ? <div className="ud-card">{held.static.render()}</div> : held.static.render();
    },
  },
  measure: `[${CONTROL_ATTR}]`,
} satisfies ComponentSpec;
