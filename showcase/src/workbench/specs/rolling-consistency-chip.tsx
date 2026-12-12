import { RollingConsistencyChip } from '@/components/ui/rolling-consistency-chip';
import { examplePage } from '../example-kit';
import type { ComponentSpec } from '../types';

export default examplePage({
  name: 'rolling-consistency-chip',
  title: 'RollingConsistencyChip',
  group: 'Status',
  useWhen:
    '"4 of the last 7": how many days in a trailing window met a condition, on a neutral Badge. Use it for a rolling count. It is never a streak. A motion primitive, not in core.',
  source: 'registry/new-york/ui/rolling-consistency-chip.tsx',
  rules: [
    'DESIGN.md "Motion primitives": "Composes Badge with a tone that never varies with the count."',
    'DESIGN.md "Motion primitives": "Not a streak: no chain, no repair/grace/freeze mechanic, no fire icon."',
    'D-47: a badge holds one line',
  ],
  examples: [
    { name: 'Four of seven', render: () => <RollingConsistencyChip count={4} window={7} /> },
    { name: 'None of seven', render: () => <RollingConsistencyChip count={0} window={7} /> },
    { name: 'Seven of seven', render: () => <RollingConsistencyChip count={7} window={7} /> },
    {
      name: 'Its own words, in French',
      render: () => <RollingConsistencyChip count={4} window={7} label="4 des 7 derniers jours" />,
    },
  ],
  measure: '[data-slot="badge"]',
}) satisfies ComponentSpec;
