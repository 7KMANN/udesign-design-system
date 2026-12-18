import { MetricCard } from '@/components/ui/metric-card';
import { markup as staticMetricCard, type MetricCardOptions } from '../../../../js/static/metric-card';
import { examplePage, Markup } from '../example-kit';

// MetricCard (ECH-527): the Card page's companion. D-71 (Kaleb: "No border ever, tone in content"):
// the card is a plain Card in both profiles, and the change carries the tone, its sign and an arrow,
// so the direction never rests on the colour alone (ban 11). The arrow says which way the figure
// moved; the tone whether that is good, so fewer reprints is a positive change with a down arrow.
// v5.1.0 (Δ-284 proposed): each example's static twin is the markup udStatic.markup.metricCard writes,
// on ud-card, in English as the React row is.

const Static = (options: Omit<MetricCardOptions, 'lang'>) => <Markup html={staticMetricCard({ ...options, lang: 'en' })} />;

export default examplePage({
  name: 'metric-card',
  title: 'MetricCard',
  group: 'Content',
  useWhen:
    'One figure and its change, read at a glance: orders this week, jobs late. The change is drawn in the metric tone with its sign and an arrow; the card itself carries no tone. The tone says whether the change is good against the goal, not whether things are fine; a status is a StatusBadge.',
  source: 'registry/new-york/ui/metric-card.tsx',
  rules: [
    'D-71 (proposed): no tone fill or border on the card; tone lives in the change',
    'DESIGN.md Metric roles: a change uses a metric family, never a status tone',
    'Ban 11: the direction is in a sign and an arrow, not the colour alone',
    'Rule 5: no accent on a repeated card',
  ],
  examples: [
    {
      name: 'Positive',
      render: () => <MetricCard label="Orders this week" value="42" tone="positive" change="+8" detail="from last week" />,
      static: () => <Static label="Orders this week" value="42" tone="positive" change="+8" detail="from last week" />,
    },
    {
      name: 'Negative',
      render: () => <MetricCard label="Jobs on time" value="91%" tone="negative" change="−4 points" detail="from last week" />,
      static: () => <Static label="Jobs on time" value="91%" tone="negative" change="−4 points" detail="from last week" />,
    },
    {
      name: 'Neutral',
      render: () => <MetricCard label="Open quotes" value="18" tone="neutral" change="±0" detail="same as last week" />,
      static: () => <Static label="Open quotes" value="18" tone="neutral" change="±0" detail="same as last week" />,
    },
    {
      name: 'Good news, going down',
      render: () => <MetricCard label="Reprints this week" value="3" tone="positive" trend="down" change="−2" detail="from last week" />,
      static: () => <Static label="Reprints this week" value="3" tone="positive" trend="down" change="−2" detail="from last week" />,
    },
    {
      name: 'No detail',
      render: () => <MetricCard label="Hoodies in stock" value="1,240" />,
      static: () => <Static label="Hoodies in stock" value="1,240" />,
    },
    {
      name: 'A long label and figure',
      render: () => (
        <MetricCard
          label="Embroidered pieces shipped to every client this month"
          value="$12,480"
          tone="positive"
          change="+$1,920"
          detail="from last month"
        />
      ),
      static: () => <Static label="Embroidered pieces shipped to every client this month" value="$12,480" tone="positive" change="+$1,920" detail="from last month" />,
    },
  ],
  notInMatrix: {
    'Hover and pressed': 'A MetricCard is not a control. A clickable metric is a Pressable around it (rule 2).',
  },
  staticLabel: 'Static ud-metric-card',
  staticClasses: () => 'ud-card ud-metric-card',
});
