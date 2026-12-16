import { Slider } from '@/components/ui/slider';
import { v4CompareBlock } from '../example-kit';
import type { ComponentSpec } from '../types';
import { Slider as V4Slider } from '../v4/slider';

// The v4 compare block (W5-05, W5-07): one thumb, a range of two and a disabled one, on Radix and on
// Base UI. The arrows move a step, Page Up and Page Down ten, Home and End to the ends, in both.
const COMPARE = [
  { label: 'One value', value: [40], disabled: false },
  { label: 'A range', value: [20, 80], disabled: false },
  { label: 'Disabled', value: [40], disabled: true },
] as const;

function CompareSliders({ version }: { version: 'v4' | 'v5' }) {
  const Part = version === 'v4' ? V4Slider : Slider;
  return COMPARE.map((item) => (
    <div key={item.label} className="wbx-compare-item">
      <span className="min-w-[6rem]">{item.label}</span>
      <Part aria-label={`${item.label}, ${version}`} defaultValue={[...item.value]} disabled={item.disabled} style={{ inlineSize: '10rem' }} />
    </div>
  ));
}

// Rows: where the real value sits on the track.
const VALUE = ['start', 'middle', 'end'] as const;
const AT = { start: 0, middle: 40, end: 100 } as const;

export default {
  name: 'slider',
  title: 'Slider',
  group: 'Fields',
  useWhen:
    'A value picked on a range. Its thumb is the 44px target. DESIGN.md has no use-when line for it yet.',
  source: 'registry/new-york/ui/slider.tsx',
  rules: [
    'Rule 2: a pressed state',
    'Ban 9: no native range outside components/ui',
    'Ban 16: no control without a pressed state',
    'Ban 20: 44px targets on touch',
    'Ban 21: no shadow off an overlay in operations',
  ],
  axes: [{ name: 'value', label: 'Value', values: VALUE }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'Slider has no pending state.',
    'Static row': 'No static slider ships: Base UI behaviour, and a native range is ban 9 (tests/component-css.test.mjs).',
  },
  label: 'Thread tension',
  render: (cell) => (
    <Slider
      aria-label={cell.label}
      defaultValue={[AT[cell.values.value as (typeof VALUE)[number]]]}
      disabled={cell.state === 'disabled'}
      // Where the specimen sits: the track takes its parent's width, and a matrix cell has none.
      style={{ inlineSize: '8rem' }}
    />
  ),
  // Base UI's thumb holds the range input that takes the role (W5-07): the thumb is the 44px target.
  measure: '[data-slot="slider-thumb"]',
  blocks: [v4CompareBlock('Slider', () => <CompareSliders version="v4" />, () => <CompareSliders version="v5" />)],
} satisfies ComponentSpec;
