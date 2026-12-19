import { Counter } from '@/components/ui/counter';
import type { ComponentSpec } from '../types';

// Rows: the counts a sidebar shows. Counter is a label, so its one state is rest. At 0 it renders
// nothing, and the cell stays empty on purpose: an empty count takes no room.
const COUNTS = { 'one digit': 4, 'two digits': 14, 'over max (99)': 128, zero: 0 } as const;
type Count = keyof typeof COUNTS;

export default {
  name: 'counter',
  title: 'Counter',
  group: 'Status',
  useWhen:
    'A count beside a label: jobs waiting in a nav item, items in a tab. A plain figure in the muted text, with tabular figures and no box; nothing at 0 or when the count is empty. NavItem draws one from its count prop. For a status, use StatusBadge.',
  source: 'registry/new-york/ui/counter.tsx',
  rules: [
    'P-07 (v5.2.0, proposed, amends D-72): no box, a plain muted figure; the neutral fill vanished on the canvas and showed on white',
    'D-72 (proposed): 18px high in operations, 20px in presentation (--counter-height)',
    'Ban 11: never colour alone: the label beside the count says what it counts',
    'DESIGN.md "Numbers": figures in the numeric family, tabular',
  ],
  axes: [{ name: 'count', label: 'Count', values: Object.keys(COUNTS) }],
  states: ['rest'],
  notInMatrix: {
    'Hover, pressed, focus, disabled': 'Counter is a label, not a control: it has no interactive state.',
    Tone: 'A count is neutral. A count that is a warning is a StatusBadge with words.',
  },
  label: 'Count',
  render: (cell) => {
    const count = COUNTS[cell.values.count as Count];
    return <Counter count={count} max={cell.values.count === 'over max (99)' ? 99 : undefined} />;
  },
  staticTwin: {
    label: 'Static ud-counter',
    classes: () => 'ud-counter',
    rowNotApplicable: (values) => {
      if (values.count === 'zero') return 'A static page leaves the ud-counter out at 0.';
      if (values.count === 'over max (99)') return 'ud-counter has no cap: a static page writes the count it has.';
      return null;
    },
    render: (cell) => <span className="ud-counter">{COUNTS[cell.values.count as Count]}</span>,
  },
  measure: '[data-slot="counter"], .ud-counter',
} satisfies ComponentSpec;
