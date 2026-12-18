import { Switch } from '@/components/ui/switch';
import type { ComponentSpec } from '../types';

// Rows: the real checked value.
const CHECKED = ['off', 'on'] as const;

export default {
  name: 'switch',
  title: 'Switch',
  group: 'Fields',
  useWhen:
    'An on or off setting, drawn as a track and a thumb in a 44px target. DESIGN.md has no use-when line for it yet.',
  source: 'registry/new-york/ui/switch.tsx',
  rules: [
    'Rule 2: a pressed state',
    'Ban 16: no control without a pressed state',
    'Ban 20: 44px targets on touch',
    'Ban 21: no shadow off an overlay in operations',
    'DESIGN.md Contrast: a boundary needs 3:1',
    'DESIGN.md Interaction states: selected is more than a colour shift',
  ],
  axes: [{ name: 'checked', label: 'Checked', values: CHECKED }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'Switch has no pending state: a setting that saves shows the wait elsewhere.',
    'Static row': 'No static switch ships: Base UI behaviour; no generator wrote one (tests/component-css.test.mjs).',
  },
  label: 'Email me when it ships',
  render: (cell) => (
    <Switch aria-label={cell.label} defaultChecked={cell.values.checked === 'on'} disabled={cell.state === 'disabled'} />
  ),
  measure: ':scope > button',
} satisfies ComponentSpec;
