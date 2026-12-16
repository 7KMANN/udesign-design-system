import { useId } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { v4CompareBlock } from '../example-kit';
import type { ComponentSpec } from '../types';
import { Checkbox as V4Checkbox } from '../v4/checkbox';

// The static twin (W2-30, D-84 proposed): a native checkbox wearing ud-checkbox, as
// udStatic.markup.checkbox writes it. "Some" is a property HTML cannot write; dist/ud-static.js sets
// it from data-indeterminate, and this ref does the same here.
const StaticBox = ({ label, checked, disabled }: { label: string; checked: (typeof CHECKED)[number]; disabled: boolean }) => (
  <input
    className="ud-checkbox"
    type="checkbox"
    aria-label={label}
    defaultChecked={checked === 'checked'}
    disabled={disabled}
    data-indeterminate={checked === 'indeterminate' ? 'true' : undefined}
    ref={(input) => {
      if (input) input.indeterminate = checked === 'indeterminate';
    }}
  />
);

// The v4 compare block (W5-05, W5-06): the same boxes on Radix and on Base UI, each named by a
// <label htmlFor>, so a press on the words toggles it in both.
const COMPARE = [
  { label: 'Unchecked', checked: false, disabled: false },
  { label: 'Checked', checked: true, disabled: false },
  { label: 'Some (indeterminate)', checked: 'indeterminate', disabled: false },
  { label: 'Checked, disabled', checked: true, disabled: true },
] as const;

function CompareBoxes({ version }: { version: 'v4' | 'v5' }) {
  const base = useId();
  const Box = version === 'v4' ? V4Checkbox : Checkbox;
  return COMPARE.map((item, index) => (
    <div key={item.label} className="wbx-compare-item">
      <Box id={`${base}-${index}`} defaultChecked={item.checked} disabled={item.disabled} />
      <label htmlFor={`${base}-${index}`}>{item.label}</label>
    </div>
  ));
}

// Rows: the real checked value, as Base UI takes it through the v4 props. Indeterminate is a "select all" over a partial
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
    'Ban 9: no native checkbox outside components/ui; on a static page one wearing ud-checkbox is allowed, a bare one is not (D-84, proposed)',
    'Ban 16: no control without a pressed state',
    'Ban 20: 44px targets on touch',
    'DESIGN.md Contrast: a boundary needs 3:1',
    'DESIGN.md Interaction states: selected is more than a colour shift',
  ],
  axes: [{ name: 'checked', label: 'Checked', values: CHECKED }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'A checkbox has no pending state: what it saves shows the wait.',
    'Static label line': 'ud-checkbox-field puts the box in its label, the whole line the press target: examples/static-catalog.html shows it.',
  },
  label: 'Ship together',
  render: (cell) => (
    <Checkbox
      aria-label={cell.label}
      defaultChecked={VALUE[cell.values.checked as (typeof CHECKED)[number]]}
      disabled={cell.state === 'disabled'}
    />
  ),
  staticTwin: {
    label: 'Static ud-checkbox',
    classes: () => 'ud-checkbox',
    render: (cell) => <StaticBox label={cell.label} checked={cell.values.checked as (typeof CHECKED)[number]} disabled={cell.state === 'disabled'} />,
  },
  measure: ':scope > button, :scope > .ud-checkbox',
  blocks: [v4CompareBlock('Checkbox', () => <CompareBoxes version="v4" />, () => <CompareBoxes version="v5" />)],
} satisfies ComponentSpec;
