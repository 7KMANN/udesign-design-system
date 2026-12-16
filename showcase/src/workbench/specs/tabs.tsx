import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { v4CompareBlock } from '../example-kit';
import type { ComponentSpec } from '../types';
import * as V4 from '../v4/tabs';

// The v4 compare block (W5-05, W5-07): both looks with a disabled tab, on Radix and on Base UI. Left
// and Right move and open a tab in both; v5 stops on the disabled tab (it never opens), v4 skipped it.
function CompareTabs({ version }: { version: 'v4' | 'v5' }) {
  return (['track', 'underline'] as const).map((variant) =>
    version === 'v4' ? (
      <V4.Tabs key={variant} defaultValue="notes">
        <V4.TabsList variant={variant} aria-label={`Project views, ${variant}, v4`}>
          <V4.TabsTrigger value="notes">Notes</V4.TabsTrigger>
          <V4.TabsTrigger value="files">Files</V4.TabsTrigger>
          <V4.TabsTrigger value="history" disabled>
            History
          </V4.TabsTrigger>
          <V4.TabsTrigger value="invoices">Invoices</V4.TabsTrigger>
        </V4.TabsList>
        <V4.TabsContent value="notes">The notes panel.</V4.TabsContent>
        <V4.TabsContent value="files">The files panel.</V4.TabsContent>
        <V4.TabsContent value="invoices">The invoices panel.</V4.TabsContent>
      </V4.Tabs>
    ) : (
      <Tabs key={variant} defaultValue="notes">
        <TabsList variant={variant} aria-label={`Project views, ${variant}, v5`}>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
          <TabsTrigger value="history" disabled>
            History
          </TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
        </TabsList>
        <TabsContent value="notes">The notes panel.</TabsContent>
        <TabsContent value="files">The files panel.</TabsContent>
        <TabsContent value="invoices">The invoices panel.</TabsContent>
      </Tabs>
    ),
  );
}

// Rows: the real selection. Blocks: the look (W3-21, D-92 proposed): the filled track, and the
// underline bar for a page's sections. Each cell is a TabsList holding one TabsTrigger, so the forced
// state lands on that trigger alone; the list's muted fill, or the bar's hairline, is what it sits on.
const SELECTED = ['active', 'inactive'] as const;
const VARIANTS = ['track', 'underline'] as const;

export default {
  name: 'tabs',
  title: 'Tabs',
  group: 'Navigation',
  useWhen:
    'Views of one thing, side by side, one shown at a time. Two looks: track (the default), a filled segmented list on --muted, the active tab on the selected roles with a border; underline, the sections of a page or a record, the current tab in ink at 600 over a 2px --interactive-selected-border bar, its width held so nothing moves. Sections that are pages of their own are LinkTabs.',
  source: 'registry/new-york/ui/tabs.tsx',
  rules: [
    'Rule 2: a pressed state',
    'Rule 5: the accent never in navigation',
    'Ban 16: no control without a pressed state',
    'Ban 20: 44px targets on touch',
    'DESIGN.md Interaction states: selected is more than a colour shift',
    'DESIGN.md Interaction states: opacity alone is not a disabled treatment',
    'DESIGN.md Tabs and link tabs: the underline look never uses the accent',
  ],
  axes: [
    { name: 'selected', label: 'Selected', values: SELECTED },
    { name: 'variant', label: 'Variant', values: VARIANTS },
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'Tabs have no pending state.',
    'Static row': 'No static tabs ship: they need script for roving focus (tests/component-css.test.mjs). The underline look ships as ud-link-tabs, links rather than tabs: see the LinkTabs page.',
    'A long bar': 'Past its width the underline bar scrolls sideways and keeps the current tab in view; one trigger per cell cannot show it (tests/components/link-tabs.test.tsx, tests/e2e/filters-and-views.spec.ts).',
  },
  label: 'Notes',
  render: (cell) => (
    <Tabs value={cell.values.selected === 'active' ? 'notes' : 'files'}>
      <TabsList aria-label="Project views" variant={cell.values.variant === 'underline' ? 'underline' : 'track'}>
        <TabsTrigger value="notes" disabled={cell.state === 'disabled'}>
          {cell.label}
        </TabsTrigger>
      </TabsList>
      {/* The panel the trigger controls, so its aria-controls points at a real element. Hidden: the
          matrix judges the trigger, and a forced focus ring on an empty panel would be noise. */}
      <TabsContent value="notes" hidden />
    </Tabs>
  ),
  measure: '[role="tab"]',
  blocks: [
    v4CompareBlock(
      'Tabs',
      () => <CompareTabs version="v4" />,
      () => <CompareTabs version="v5" />,
      'Both looks on Radix (v4.3.0) and on Base UI (v5.0.0), both live. They must look the same. The arrows open the tab they reach in both; v5 stops on the disabled History tab without opening it, where v4 skipped it.',
    ),
  ],
} satisfies ComponentSpec;
