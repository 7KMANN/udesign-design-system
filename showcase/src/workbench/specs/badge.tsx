import { Badge, type BadgeVariant, type UDesignTone } from '@/components/ui/badge';
import { renderBlock } from '../example-kit';
import { TONES, toneWord as word } from '../tones';
import type { ComponentSpec } from '../types';

// A tone grid: rows are the seven tones, blocks the three variants (D-72). subtle is the tag (A),
// icon the tone's fixed icon beside the word (B), solid the one lifecycle state of a record. A
// badge is a label, not a control, so its one state is rest. Each tone carries a word that says
// the state (ban 11).
const VARIANTS = ['subtle', 'solid', 'icon'] as const satisfies readonly BadgeVariant[];

/** The static classes for one tone and variant: ud-badge alone is the neutral tag. */
export function badgeClasses(tone: string, variant: string): string {
  return ['ud-badge', tone === 'neutral' ? null : `ud-badge-${tone}`, variant === 'subtle' ? null : `ud-badge-${variant}`]
    .filter(Boolean)
    .join(' ');
}

export default {
  name: 'badge',
  title: 'Badge',
  group: 'Status',
  useWhen:
    'A short label beside what it describes: a status, a count, a kind. The tag (subtle) by default; icon puts the tone\'s fixed icon beside the word with no box; solid is for the one lifecycle state of a record. The words carry the meaning; a colour never does alone. It holds one line; wrap lets it wrap inside a narrow container.',
  source: 'registry/new-york/ui/badge.tsx',
  rules: [
    'D-72: the tag, or the tone\'s fixed icon; no dot, no border, no outline',
    'Ban 11: never colour alone',
    'Ban 12: rounded-full is for genuine pills',
    'Ban 29: no content past its container',
    'D-47: a badge holds one line; wrap in a narrow card',
    'DESIGN.md Contrast: normal text needs 4.5:1, an icon 3:1',
  ],
  axes: [
    { name: 'tone', label: 'Tone', values: TONES },
    { name: 'variant', label: 'Variant', values: VARIANTS },
  ],
  states: ['rest'],
  notInMatrix: {
    'Hover, pressed, focus, disabled': 'Badge is a label, not a control: it has no interactive state.',
    Busy: 'Shown in the StatusBadge matrix, whose Pending column is the same busy prop.',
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
    classes: (values) => badgeClasses(values.tone, values.variant),
    render: (cell) => <span className={badgeClasses(cell.values.tone, cell.values.variant)}>{word(cell.values.tone)}</span>,
  },
  measure: '[data-slot="badge"], .ud-badge',
  // W5-04 (D-109, Δ-220): a Badge drawn as a <time> or a link through render; the mark stays first.
  blocks: [
    renderBlock('Badge', () => [
      { label: '<Badge>', node: <><Badge tone="warning" variant="icon">Overdue</Badge><Badge tone="success">Paid</Badge></> },
      { label: 'render={<time dateTime />}', node: <Badge tone="warning" variant="icon" render={<time dateTime="2026-12-09" />}>Overdue</Badge> },
      { label: 'render={(props) => <a {...props} />}', node: <Badge tone="success" render={(props) => <a {...props} href="#invoice" />}>Paid</Badge> },
    ]),
  ],
} satisfies ComponentSpec;
