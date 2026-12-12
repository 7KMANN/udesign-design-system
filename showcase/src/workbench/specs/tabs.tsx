import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ComponentSpec } from '../types';

// Rows: the real selection. Each cell is a TabsList holding one TabsTrigger, so the forced state
// lands on that trigger alone; the list's muted fill around it is what the trigger sits on.
const SELECTED = ['active', 'inactive'] as const;

export default {
  name: 'tabs',
  title: 'Tabs',
  group: 'Navigation',
  useWhen:
    'Views of one thing, side by side, one shown at a time. One look ships: a filled segmented list on --muted, the active tab on the selected roles with a border.',
  source: 'registry/new-york/ui/tabs.tsx',
  rules: [
    'Rule 2: a pressed state',
    'Rule 5: the accent never in navigation',
    'Ban 16: no control without a pressed state',
    'Ban 20: 44px targets on touch',
    'DESIGN.md Interaction states: selected is more than a colour shift',
    'DESIGN.md Interaction states: opacity alone is not a disabled treatment',
  ],
  axes: [{ name: 'selected', label: 'Selected', values: SELECTED }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'Tabs have no pending state.',
    'Static row': 'No static tabs ship: they need script for roving focus; no generator wrote one (tests/component-css.test.mjs).',
  },
  label: 'Notes',
  render: (cell) => (
    <Tabs value={cell.values.selected === 'active' ? 'notes' : 'files'}>
      <TabsList aria-label="Project views">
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
} satisfies ComponentSpec;
