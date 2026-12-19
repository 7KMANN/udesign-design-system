import type { ReactNode } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MetricCard } from '@/components/ui/metric-card';
import { MetricGroup } from '@/components/ui/metric-group';
import { markup as staticMetricCard, groupMarkup as staticMetricGroup, type MetricCardOptions } from '../../../../js/static/metric-card';
import { examplePage, Markup } from '../example-kit';

// MetricGroup (v5.2.0, Q-01 and P-02, Δ-306 proposed): several figures read together, in one surface
// parted by 1px lines. Kaleb on Boutique's eight figures in one card: "each items don't have
// seperation is that our design system like that no outline or whatsoever". The cells follow the
// room the group has (a container query), so each example sits in a box of a set width: the page's
// width does not change them. Each static twin is the markup udStatic.markup.metricGroup writes, in
// English as the React row is.

const WEEK: MetricCardOptions[] = [
  { label: 'Orders this week', value: '42', tone: 'positive', change: '+8', detail: 'from last week' },
  { label: 'Jobs on time', value: '91%', tone: 'negative', change: '−4 points', detail: 'from last week' },
  { label: 'Open quotes', value: '18', tone: 'neutral', change: '±0', detail: 'same as last week' },
  { label: 'Reprints this week', value: '3', tone: 'positive', trend: 'down', change: '−2', detail: 'from last week' },
];
const THREE = WEEK.slice(0, 3);
// Boutique's organizer totals (Totals.tsx): eight figures in one card.
const TOTALS: MetricCardOptions[] = [
  { label: 'People', value: '24' },
  { label: 'Orders sent', value: '18' },
  { label: 'No order yet', value: '6' },
  { label: 'Pieces ordered', value: '212' },
  { label: 'Subtotal', value: '$4,310.00' },
  { label: 'Taxes', value: '$645.42' },
  { label: 'Total with taxes', value: '$4,955.42' },
  { label: 'Paid', value: '$2,000.00' },
];

/** A box of a set width, at most the cell's: the group reads its own width, never the page's. */
const Box = ({ width, children }: { width: number; children: ReactNode }) => (
  <div style={{ inlineSize: width, maxInlineSize: '100%' }}>{children}</div>
);

const Group = ({ metrics, label }: { metrics: MetricCardOptions[]; label: string }) => (
  <MetricGroup aria-label={label}>
    {metrics.map((metric) => (
      <MetricCard key={metric.label} {...metric} />
    ))}
  </MetricGroup>
);

const Static = ({ metrics, label }: { metrics: MetricCardOptions[]; label: string }) => (
  <Markup html={staticMetricGroup({ metrics, label, lang: 'en' })} />
);

const StaticCard = ({ title, metrics }: { title: string; metrics: MetricCardOptions[] }) => (
  <Markup
    html={`<div class="ud-card"><div class="ud-card-header"><h3>${title}</h3></div>${staticMetricGroup({ metrics, label: title, lang: 'en' })}</div>`}
  />
);

export default examplePage({
  name: 'metric-group',
  title: 'MetricGroup',
  group: 'Content',
  useWhen:
    'Two or more figures read together: the week at a glance, an order\'s totals. One surface, the figures parted by 1px lines, never a row of tiles; a lone figure may be a MetricCard. Inside a card it takes the card\'s fill, and a MetricCard there is a flat figure.',
  source: 'registry/new-york/ui/metric-group.tsx',
  rules: [
    'Q-01 (v5.2.0, proposed): two or more figures side by side are a MetricGroup',
    'P-02 (v5.2.0, proposed): a figure inside a card is flat; 1px --row-divider lines part the figures, never an outer edge',
    'D-71: no card inside a card, no tone fill on a figure',
    'Cells by the room the group has: one to a row under 20rem, two from 20rem, four from 40rem',
    'P-02: the figure at the page title\'s size, at most 24px: 20px in operations',
  ],
  examples: [
    {
      name: 'Four figures, 960px',
      render: () => (
        <Box width={960}>
          <Group metrics={WEEK} label="This week" />
        </Box>
      ),
      static: () => (
        <Box width={960}>
          <Static metrics={WEEK} label="This week" />
        </Box>
      ),
    },
    {
      name: 'Three figures share the row',
      render: () => (
        <Box width={960}>
          <Group metrics={THREE} label="This week" />
        </Box>
      ),
      static: () => (
        <Box width={960}>
          <Static metrics={THREE} label="This week" />
        </Box>
      ),
    },
    {
      name: 'Eight figures in a card',
      render: () => (
        <Box width={960}>
          <Card>
            <CardHeader>
              <CardTitle>Totals</CardTitle>
            </CardHeader>
            <Group metrics={TOTALS} label="Totals" />
          </Card>
        </Box>
      ),
      static: () => (
        <Box width={960}>
          <StaticCard title="Totals" metrics={TOTALS} />
        </Box>
      ),
    },
    {
      name: 'Four figures, 375px',
      render: () => (
        <Box width={343}>
          <Group metrics={WEEK} label="This week" />
        </Box>
      ),
      static: () => (
        <Box width={343}>
          <Static metrics={WEEK} label="This week" />
        </Box>
      ),
    },
    {
      name: 'A narrow column, 280px',
      render: () => (
        <Box width={280}>
          <Group metrics={THREE} label="This week" />
        </Box>
      ),
      static: () => (
        <Box width={280}>
          <Static metrics={THREE} label="This week" />
        </Box>
      ),
    },
    {
      name: 'One figure in a card is flat',
      render: () => (
        <Box width={360}>
          <Card>
            <CardHeader>
              <CardTitle>Stock</CardTitle>
            </CardHeader>
            <CardContent>
              <MetricCard label="Hoodies in stock" value="1,240" />
            </CardContent>
          </Card>
        </Box>
      ),
      static: () => (
        <Box width={360}>
          <Markup
            html={`<div class="ud-card"><div class="ud-card-header"><h3>Stock</h3></div>${staticMetricCard({ label: 'Hoodies in stock', value: '1,240', lang: 'en' })}</div>`}
          />
        </Box>
      ),
    },
    {
      name: 'A long label and figure',
      render: () => (
        <Box width={343}>
          <Group
            label="This month"
            metrics={[
              { label: 'Embroidered pieces shipped to every client this month', value: '$12,480,000.00', tone: 'positive', change: '+$1,920', detail: 'from last month' },
              { label: 'Clients', value: '38' },
            ]}
          />
        </Box>
      ),
      static: () => (
        <Box width={343}>
          <Static
            label="This month"
            metrics={[
              { label: 'Embroidered pieces shipped to every client this month', value: '$12,480,000.00', tone: 'positive', change: '+$1,920', detail: 'from last month' },
              { label: 'Clients', value: '38' },
            ]}
          />
        </Box>
      ),
    },
  ],
  notInMatrix: {
    'Hover and pressed': 'A MetricGroup is not a control. A figure that opens something is a Pressable around its MetricCard, and that Pressable is the cell.',
    'Tone': 'A group has no tone. Each figure\'s change carries its own (DESIGN.md "Metric roles").',
  },
  staticLabel: 'Static ud-metric-group',
  staticClasses: () => 'ud-card ud-metric-group',
});
