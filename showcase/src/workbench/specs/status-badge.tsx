import type { BadgeVariant, UDesignTone } from '@/components/ui/badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { TONES, toneWord as word } from '../tones';
import type { ComponentSpec } from '../types';
import { badgeClasses } from './badge';

// A tone grid: rows are the seven tones, blocks the three variants (D-72). The icon variant draws
// the tone's fixed icon; no status brings its own. The Pending column is the real busy prop: a
// spinner before the word in the tag, in the icon's place in the icon variant, and aria-busy.
const VARIANTS = ['subtle', 'solid', 'icon'] as const satisfies readonly BadgeVariant[];

export default {
  name: 'status-badge',
  title: 'StatusBadge',
  group: 'Status',
  useWhen:
    'A record\'s status in words and one tone: the tag by default, or the tone\'s fixed icon beside the word. The word carries the state. busy shows a status that is still working.',
  source: 'registry/new-york/ui/status-badge.tsx',
  rules: [
    'D-72: the tag, or the tone\'s fixed icon; no icon per status',
    'W0-09: busy draws a Spinner',
    'Rule 4: motion roles',
    'Ban 11: never colour alone',
    'Ban 23: motion is never the only signal',
    'Ban 29: no content past its container',
    'D-47: a badge holds one line; wrap in a narrow card',
    'DESIGN.md Contrast: normal text needs 4.5:1, an icon 3:1',
  ],
  axes: [
    { name: 'tone', label: 'Tone', values: TONES },
    { name: 'variant', label: 'Variant', values: VARIANTS },
  ],
  states: ['rest', 'pending'],
  notInMatrix: {
    Busy: 'Shown in the Pending column: the busy prop draws a spinner and sets aria-busy.',
    'Hover, pressed, focus, disabled': 'StatusBadge is a label, not a control: it has no interactive state.',
  },
  label: 'Status',
  render: (cell) => (
    <StatusBadge
      tone={cell.values.tone as UDesignTone}
      variant={cell.values.variant as BadgeVariant}
      busy={cell.state === 'pending'}
    >
      {word(cell.values.tone)}
    </StatusBadge>
  ),
  // tests/component-css.test.mjs: ".ud-badge covers the labels generators wrote".
  staticTwin: {
    label: 'Static ud-badge',
    classes: (values) => badgeClasses(values.tone, values.variant),
    render: (cell) =>
      cell.state === 'pending' ? (
        <span className={badgeClasses(cell.values.tone, cell.values.variant)} aria-busy="true">
          <span className="ud-spinner ud-spinner-sm" aria-hidden="true" />
          {word(cell.values.tone)}
        </span>
      ) : (
        <span className={badgeClasses(cell.values.tone, cell.values.variant)}>{word(cell.values.tone)}</span>
      ),
  },
  measure: '[data-slot="badge"], .ud-badge',
} satisfies ComponentSpec;
