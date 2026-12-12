import { Badge, type BadgeVariant, type UDesignTone } from '@/components/ui/badge';
import { TONES, toneWord as word } from '../tones';
import type { ComponentSpec } from '../types';

// A tone grid: rows are the seven tones, blocks the three variants. A badge is a label, not a
// control, so its one state is rest. Each tone carries a word that says the state (ban 11).
const VARIANTS = ['subtle', 'solid', 'outline'] as const satisfies readonly BadgeVariant[];

export default {
  name: 'badge',
  title: 'Badge',
  group: 'Status',
  useWhen:
    'A short label beside what it describes: a status, a count, a kind. One complete tone family, and the words carry the meaning; a colour or dot never does alone. It holds one line; wrap lets it wrap inside a narrow container.',
  source: 'registry/new-york/ui/badge.tsx',
  rules: [
    'Ban 11: never colour alone',
    'Ban 12: rounded-full is for genuine pills',
    'Ban 29: no content past its container',
    'D-47: a badge holds one line; wrap in a narrow card',
    'DESIGN.md Contrast: normal text needs 4.5:1',
  ],
  axes: [
    { name: 'tone', label: 'Tone', values: TONES },
    { name: 'variant', label: 'Variant', values: VARIANTS },
  ],
  states: ['rest'],
  notInMatrix: {
    'Hover, pressed, focus, disabled': 'Badge is a label, not a control: it has no interactive state.',
    Wrap: 'wrap changes a label only when it is wider than its container (D-47); every badge here has room.',
  },
  label: 'Status',
  render: (cell) => (
    <Badge tone={cell.values.tone as UDesignTone} variant={cell.values.variant as BadgeVariant}>
      {word(cell.values.tone)}
    </Badge>
  ),
  staticTwin: {
    label: 'Static ud-badge',
    classes: (values) => (values.tone === 'neutral' && values.variant === 'subtle' ? 'ud-badge' : null),
    rowNotApplicable: (values) => {
      if (values.variant !== 'subtle') return `ud-badge ships no ${values.variant} variant: neutral subtle only.`;
      if (values.tone !== 'neutral') return `ud-badge ships no ${values.tone} tone: neutral subtle only.`;
      return null;
    },
    render: (cell) => <span className="ud-badge">{word(cell.values.tone)}</span>,
  },
  measure: '[data-slot="badge"], .ud-badge',
} satisfies ComponentSpec;
