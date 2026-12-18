import { Slider } from '@/components/ui/slider';
import type { ComponentSpec } from '../types';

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
} satisfies ComponentSpec;
