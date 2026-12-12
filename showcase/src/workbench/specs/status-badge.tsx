import type { BadgeVariant, UDesignTone } from '@/components/ui/badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { TONES, toneIcon, toneWord as word } from '../tones';
import type { ComponentSpec } from '../types';

// A tone grid: rows are the seven tones, blocks the three variants. Rest shows the icon a status
// may carry beside its words; the Pending column is the real busy prop, which puts a spinner in
// the icon's place and sets aria-busy.
const VARIANTS = ['subtle', 'solid', 'outline'] as const satisfies readonly BadgeVariant[];

export default {
  name: 'status-badge',
  title: 'StatusBadge',
  group: 'Status',
  useWhen:
    'A status in one complete tone family with a readable label. A dot or icon may reinforce the meaning, but the label carries the state. busy shows a status that is still working.',
  source: 'registry/new-york/ui/status-badge.tsx',
  rules: [
    'Rule 4: motion roles',
    'Ban 11: never colour alone',
    'Ban 23: motion is never the only signal',
    'Ban 29: no content past its container',
    'D-47: a badge holds one line; wrap in a narrow card',
    'DESIGN.md Contrast: normal text needs 4.5:1',
  ],
  axes: [
    { name: 'tone', label: 'Tone', values: TONES },
    { name: 'variant', label: 'Variant', values: VARIANTS },
  ],
  states: ['rest', 'pending'],
  notInMatrix: {
    Busy: 'Shown in the Pending column: the busy prop puts a spinner in the icon\'s place and sets aria-busy.',
    'Hover, pressed, focus, disabled': 'StatusBadge is a label, not a control: it has no interactive state.',
  },
  label: 'Status',
  render: (cell) => (
    <StatusBadge
      tone={cell.values.tone as UDesignTone}
      variant={cell.values.variant as BadgeVariant}
      icon={toneIcon(cell.values.tone, 'size-3')}
      busy={cell.state === 'pending'}
    >
      {word(cell.values.tone)}
    </StatusBadge>
  ),
  // tests/component-css.test.mjs: ".ud-badge covers the labels generators wrote".
  staticTwin: {
    label: 'Static ud-badge',
    classes: (values) => (values.tone === 'neutral' && values.variant === 'subtle' ? 'ud-badge' : null),
    rowNotApplicable: (values) => {
      if (values.variant !== 'subtle') return `ud-badge ships no ${values.variant} variant: neutral subtle only.`;
      if (values.tone !== 'neutral') return `ud-badge ships no ${values.tone} tone: neutral subtle only.`;
      return null;
    },
    notApplicable: (cell) => (cell.state === 'pending' ? 'ud-badge has no busy state.' : null),
    render: (cell) => (
      <span className="ud-badge">
        {toneIcon(cell.values.tone, 'size-3')}
        {word(cell.values.tone)}
      </span>
    ),
  },
  measure: '[data-slot="badge"], .ud-badge',
} satisfies ComponentSpec;
