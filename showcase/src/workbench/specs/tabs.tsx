import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ComponentSpec } from '../types';

// Rows: the real selection. Blocks: the look (W3-21, D-92): the filled track (deprecated in v5.2.0), and the
// underline bar for a page's sections. Each cell is a TabsList holding one TabsTrigger, so the forced
// state lands on that trigger alone; the list's muted fill, or the bar's hairline, is what it sits on.
const SELECTED = ['active', 'inactive'] as const;
const VARIANTS = ['track', 'underline'] as const;

export default {
  name: 'tabs',
  title: 'Tabs',
  group: 'Navigation',
  useWhen:
    'Views of one thing, side by side, one shown at a time. Two looks: underline (the default since v5.2.0), the sections of a page or a record, the current tab in ink at 600 over a 2px --interactive-selected-border bar, its width held so nothing moves; track (deprecated, goes in v6.0.0), a filled list on --muted, the active tab on the selected roles with a border. A choice of a few views of the same data is ChoiceGroup variant="segmented". Sections that are pages of their own are LinkTabs.',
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
    {
      id: 'default',
      title: 'With no variant',
      note: 'What a TabsList with no variant draws: the look every tool gets when it names none.',
      render: (where) => (
        <Tabs defaultValue="apercu">
          <TabsList aria-label={where ? `Sections, no variant, ${where}` : 'Sections, no variant'}>
            <TabsTrigger value="apercu">Aperçu</TabsTrigger>
            <TabsTrigger value="fichiers">Fichiers</TabsTrigger>
            <TabsTrigger value="historique">Historique</TabsTrigger>
          </TabsList>
          <TabsContent value="apercu" hidden />
          <TabsContent value="fichiers" hidden />
          <TabsContent value="historique" hidden />
        </Tabs>
      ),
    },
  ],
} satisfies ComponentSpec;
