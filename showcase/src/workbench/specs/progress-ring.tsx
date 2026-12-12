import { ProgressRing } from '@/components/ui/progress-ring';
import { examplePage } from '../example-kit';
import type { ComponentSpec } from '../types';

export default examplePage({
  name: 'progress-ring',
  title: 'ProgressRing',
  group: 'Status',
  useWhen:
    'Truthful completion of a bounded set, such as 3 of 5 closed this week: a ring and the real numbers inside it. Use it for a count with a known end. A motion primitive, not in core and not gated behind data-game.',
  source: 'registry/new-york/ui/progress-ring.tsx',
  rules: [
    'DESIGN.md "Motion primitives": "Always renders the real numbers as text; never color or arc angle alone."',
    'Ban 11: no meaning by colour alone; the label names the count for a screen reader',
    'Rule 4: the arc moves on --motion-duration-fast',
  ],
  examples: [
    { name: 'Three of five', render: () => <ProgressRing completed={3} total={5} label="3 of 5 closed" /> },
    { name: 'All closed', render: () => <ProgressRing completed={7} total={7} label="7 of 7 closed" /> },
    { name: 'None yet', render: () => <ProgressRing completed={0} total={4} label="0 of 4 closed" /> },
    {
      name: 'Sizes 32, 40 and 56',
      render: () => (
        <div className="flex flex-wrap items-center gap-4">
          <ProgressRing completed={2} total={6} size={32} label="2 of 6 closed" />
          <ProgressRing completed={2} total={6} label="2 of 6 closed" />
          <ProgressRing completed={2} total={6} size={56} label="2 of 6 closed" />
        </div>
      ),
    },
  ],
  measure: 'svg',
}) satisfies ComponentSpec;
