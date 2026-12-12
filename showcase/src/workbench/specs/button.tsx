import { Save } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';
import type { ComponentSpec, MatrixCell } from '../types';

const VARIANTS = ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const satisfies readonly NonNullable<
  ButtonProps['variant']
>[];
const SIZES = ['default', 'compact', 'icon'] as const satisfies readonly NonNullable<ButtonProps['size']>[];

// The static twin in dist/tokens.css (css/components.css): one size, four variants, no pending.
const STATIC_CLASS: Partial<Record<(typeof VARIANTS)[number], string>> = {
  default: 'ud-btn ud-btn-primary',
  secondary: 'ud-btn ud-btn-secondary',
  outline: 'ud-btn ud-btn-outline',
  ghost: 'ud-btn ud-btn-ghost',
};

const content = (cell: MatrixCell) =>
  cell.values.size === 'icon' ? <Save aria-hidden="true" className="size-4" /> : cell.label;

export default {
  name: 'button',
  title: 'Button',
  group: 'Actions',
  useWhen:
    'The accent (default) marks the one action that commits work on a screen. A repeated action is secondary, ghost in a dense toolbar or table row. Destructive deletes or cannot be undone. Link navigates and reads as text.',
  source: 'registry/new-york/ui/button.tsx',
  rules: [
    'Rule 2: a pressed state',
    'Rule 3: the clicked button shows pending',
    'Rule 4: motion roles',
    'Rule 5: one accent per screen',
    'Ban 13: an icon-only button has a name',
    'Ban 16: no control without a pressed state',
    'Ban 20: 44px targets on touch',
    'Ban 26: uniform emphasis',
    'D-33: compact on a fine pointer from md',
    'D-39: a pending button keeps its name',
  ],
  axes: [
    { name: 'variant', label: 'Variant', values: VARIANTS },
    { name: 'size', label: 'Size', values: SIZES },
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled', 'pending'],
  notInMatrix: {
    Selected: 'Button has no toggle look: aria-pressed changes nothing on screen.',
    Error: 'Button is not a field.',
  },
  label: 'Save',
  render: (cell) => (
    <Button
      variant={cell.values.variant as ButtonProps['variant']}
      size={cell.values.size as ButtonProps['size']}
      disabled={cell.state === 'disabled'}
      pending={cell.state === 'pending'}
      aria-label={cell.values.size === 'icon' ? cell.label : undefined}
    >
      {content(cell)}
    </Button>
  ),
  staticTwin: {
    label: 'Static ud-btn',
    classes: (values) => STATIC_CLASS[values.variant as (typeof VARIANTS)[number]] ?? null,
    rowNotApplicable: (values) => {
      if (values.size !== 'default') return `ud-btn ships one size; there is no static ${values.size} size.`;
      if (!STATIC_CLASS[values.variant as (typeof VARIANTS)[number]]) {
        return `No static class ships for ${values.variant}: ud-btn has primary, secondary, outline and ghost.`;
      }
      return null;
    },
    notApplicable: (cell) =>
      cell.state === 'pending' ? 'ud-btn has no pending state: aria-busy changes nothing.' : null,
    render: (cell) => (
      <button
        type="button"
        className={STATIC_CLASS[cell.values.variant as (typeof VARIANTS)[number]]}
        disabled={cell.state === 'disabled'}
      >
        {cell.label}
      </button>
    ),
  },
  measure: ':scope > button',
} satisfies ComponentSpec;
