import { Save } from 'lucide-react';
import type { ButtonProps } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import type { ComponentSpec } from '../types';

const VARIANTS = ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const satisfies readonly NonNullable<
  ButtonProps['variant']
>[];

// The static twin of IconButton is ud-btn-icon on a ud-btn with an aria-label (W0-26): a square
// touch target, as Button size="icon" is, with the four ud-btn variants.
const STATIC_CLASS: Partial<Record<(typeof VARIANTS)[number], string>> = {
  default: 'ud-btn ud-btn-primary ud-btn-icon',
  secondary: 'ud-btn ud-btn-secondary ud-btn-icon',
  outline: 'ud-btn ud-btn-outline ud-btn-icon',
  ghost: 'ud-btn ud-btn-ghost ud-btn-icon',
};

const icon = <Save aria-hidden="true" className="size-4" />;

export default {
  name: 'icon-button',
  title: 'IconButton',
  group: 'Actions',
  useWhen:
    'An action shown by its icon alone, in a toolbar or a row. The label prop becomes its accessible name. It takes every Button variant: ghost in a dense toolbar or table row, the accent only for the one action that commits work.',
  source: 'registry/new-york/ui/icon-button.tsx',
  rules: [
    'Rule 2: a pressed state',
    'Rule 3: the clicked button shows pending',
    'Rule 5: one accent per screen',
    'Ban 13: an icon-only control has a name',
    'Ban 16: no control without a pressed state',
    'Ban 20: 44px targets on touch',
    'D-33: compact on a fine pointer from md',
    'D-39: a pending button keeps its name',
  ],
  axes: [{ name: 'variant', label: 'Variant', values: VARIANTS }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled', 'pending'],
  notInMatrix: {
    Size: 'IconButton has one size: Button size="icon", held at --touch-target-min in both directions.',
    Selected: 'IconButton has no toggle look: aria-pressed changes nothing on screen.',
    Error: 'IconButton is not a field.',
  },
  label: 'Save',
  render: (cell) => (
    <IconButton
      variant={cell.values.variant as ButtonProps['variant']}
      icon={icon}
      label={cell.label}
      disabled={cell.state === 'disabled'}
      pending={cell.state === 'pending'}
    />
  ),
  staticTwin: {
    label: 'Static ud-btn-icon with an aria-label',
    classes: (values) => STATIC_CLASS[values.variant as (typeof VARIANTS)[number]] ?? null,
    rowNotApplicable: (values) =>
      STATIC_CLASS[values.variant as (typeof VARIANTS)[number]]
        ? null
        : `No static class ships for ${values.variant}: ud-btn has primary, secondary, outline and ghost.`,
    notApplicable: (cell) => (cell.state === 'pending' ? 'ud-btn has no pending state: aria-busy changes nothing.' : null),
    render: (cell) => (
      <button
        type="button"
        className={STATIC_CLASS[cell.values.variant as (typeof VARIANTS)[number]]}
        aria-label={cell.label}
        disabled={cell.state === 'disabled'}
      >
        {icon}
      </button>
    ),
  },
  measure: ':scope > button',
} satisfies ComponentSpec;
