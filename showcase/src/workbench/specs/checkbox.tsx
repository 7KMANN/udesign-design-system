import { Checkbox } from '@/components/ui/checkbox';
import type { ComponentSpec } from '../types';

// Rows: the real checked value, as Radix takes it. Indeterminate is a "select all" over a partial
// selection, so it must read as neither checked nor unchecked.
const CHECKED = ['unchecked', 'checked', 'indeterminate'] as const;
const VALUE = { unchecked: false, checked: true, indeterminate: 'indeterminate' } as const;

export default {
  name: 'checkbox',
  title: 'Checkbox',
  group: 'Fields',
  useWhen:
    'An option a person ticks, alone or as one of several: several choices are checkboxes, one choice of a few is ChoiceGroup (D-49). Its 20px box sits in a 44px target.',
  source: 'registry/new-york/ui/checkbox.tsx',
  rules: [
    'Rule 2: a pressed state',
    'Ban 9: no native checkbox outside components/ui',
    'Ban 16: no control without a pressed state',
    'Ban 20: 44px targets on touch',
    'DESIGN.md Contrast: a boundary needs 3:1',
    'DESIGN.md Interaction states: selected is more than a colour shift',
  ],
  axes: [{ name: 'checked', label: 'Checked', values: CHECKED }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'A checkbox has no pending state: what it saves shows the wait.',
    'Static row': 'No static checkbox ships: Radix behaviour, and a native checkbox is ban 9 (tests/component-css.test.mjs).',
  },
  label: 'Ship together',
  render: (cell) => (
    <Checkbox
      aria-label={cell.label}
      defaultChecked={VALUE[cell.values.checked as (typeof CHECKED)[number]]}
      disabled={cell.state === 'disabled'}
    />
  ),
  measure: ':scope > button',
} satisfies ComponentSpec;
