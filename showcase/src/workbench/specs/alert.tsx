import type { UDesignTone } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { TONES, toneIcon, toneWord as word } from '../tones';
import type { ComponentSpec } from '../types';

// A tone grid: rows are the seven tones. Alert has no variant prop, so the blocks are its two
// layouts: words alone, and an icon first, which the alert's own [&>svg] rule places. The static
// twin, ud-alert (W1-25), sits under each row: the same tone classes, and its own > svg rule.
const LAYOUTS = ['text', 'icon'] as const;

/** The static classes for one tone: ud-alert alone is the neutral tone. */
const alertClasses = (tone: string) => (tone === 'neutral' ? 'ud-alert' : `ud-alert ud-alert-${tone}`);
const DESCRIPTION = 'The order changed state. Check it before the next step.';

export default {
  name: 'alert',
  title: 'Alert',
  group: 'Status',
  useWhen:
    'A notice in the page, in one tone family: a title that says what happened, and a line on what to do. It is not a live region by default; live reads it out when it appears.',
  source: 'registry/new-york/ui/alert.tsx',
  rules: [
    'Ban 11: never colour alone',
    'Ban 29: no content past its container',
    'DESIGN.md Contrast: normal text needs 4.5:1, a boundary 3:1',
  ],
  axes: [
    { name: 'tone', label: 'Tone', values: TONES },
    { name: 'layout', label: 'Layout', values: LAYOUTS },
  ],
  states: ['rest'],
  notInMatrix: {
    Variant: 'Alert has no variant prop: tone is its one look axis.',
    'Hover, pressed, focus, disabled': 'Alert is a notice, not a control: it has no interactive state, and no slot for an action or a dismiss.',
    Live: 'live sets role="status" or role="alert" for a screen reader; nothing changes on screen. A static page writes the role itself.',
  },
  label: 'Notice',
  render: (cell) => (
    <Alert
      tone={cell.values.tone as UDesignTone}
      // Where the specimen sits: an alert takes its parent's width, and a matrix cell has none.
      style={{ inlineSize: '22rem' }}
    >
      {cell.values.layout === 'icon' ? toneIcon(cell.values.tone, 'size-4') : null}
      <AlertTitle>{word(cell.values.tone)}</AlertTitle>
      <AlertDescription>{DESCRIPTION}</AlertDescription>
    </Alert>
  ),
  staticTwin: {
    label: 'Static ud-alert',
    classes: (values) => alertClasses(values.tone),
    render: (cell) => (
      <div className={alertClasses(cell.values.tone)} style={{ inlineSize: '22rem' }}>
        {cell.values.layout === 'icon' ? toneIcon(cell.values.tone, '') : null}
        <p className="ud-alert-title">{word(cell.values.tone)}</p>
        <p className="ud-alert-description">{DESCRIPTION}</p>
      </div>
    ),
  },
  measure: '[data-slot="alert"], .ud-alert',
} satisfies ComponentSpec;
