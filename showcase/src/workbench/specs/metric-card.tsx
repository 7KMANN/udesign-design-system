import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-react';
import { MetricCard } from '@/components/ui/metric-card';
import { examplePage } from '../example-kit';
import '../card/card.css';

// MetricCard (ECH-527): the Card page's companion. Its tone is a metric family (DESIGN.md "Metric
// roles"), and the detail line carries the sign and the arrow, so the direction never rests on the
// colour alone (ban 11). Whether a quiet card keeps the tone fill or moves it to the figure is owner
// question Q4: the Card page shows the options side by side, under "Holds: tone".

const Delta = ({ direction, children }: { direction: 'up' | 'down' | 'flat'; children: string }) => {
  const Icon = direction === 'up' ? ArrowUp : direction === 'down' ? ArrowDown : ArrowRight;
  return (
    <span className="wbc-delta">
      <Icon aria-hidden="true" className="size-4" />
      {children}
    </span>
  );
};

export default examplePage({
  name: 'metric-card',
  title: 'MetricCard',
  group: 'Content',
  useWhen:
    'One figure and its change, read at a glance: orders this week, jobs late. The tone says which way the figure moved against the goal, not whether things are fine; a status is a StatusBadge.',
  source: 'registry/new-york/ui/metric-card.tsx',
  rules: [
    'DESIGN.md Metric roles: a change uses a metric family, never a status tone',
    'Ban 11: the direction is in a sign and an arrow, not the colour alone',
    'Rule 5: no accent on a repeated card',
    'Q4, roadmap.md section 6: where a quiet card carries its tone',
  ],
  examples: [
    {
      name: 'Positive',
      render: () => <MetricCard label="Orders this week" value="42" tone="positive" detail={<Delta direction="up">+8 from last week</Delta>} />,
    },
    {
      name: 'Negative',
      render: () => <MetricCard label="Jobs on time" value="91%" tone="negative" detail={<Delta direction="down">-4 points from last week</Delta>} />,
    },
    {
      name: 'Neutral',
      render: () => <MetricCard label="Open quotes" value="18" tone="neutral" detail={<Delta direction="flat">Same as last week</Delta>} />,
    },
    {
      name: 'No detail',
      render: () => <MetricCard label="Hoodies in stock" value="1,240" />,
    },
    {
      name: 'A long label and figure',
      render: () => (
        <MetricCard
          label="Embroidered pieces shipped to every client this month"
          value="$12,480"
          tone="positive"
          detail={<Delta direction="up">+$1,920 from last month</Delta>}
        />
      ),
    },
  ],
  notInMatrix: {
    'Hover and pressed': 'A MetricCard is not a control. A clickable metric is a Pressable around it (rule 2).',
    'Static twin': 'No ud-* class ships for MetricCard.',
    'Tone placement': 'Owner question Q4: the Card page, under "Holds: tone", shows options a, b and c.',
  },
});
