import type { UDesignTone } from '@/components/ui/badge';
import { Alert, AlertActions, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { TONES, toneWord as word } from '../tones';
import type { ComponentSpec } from '../types';

// A tone grid: rows are the seven tones. Alert has no variant prop, so the blocks are its layouts:
// words alone; the tone's fixed icon first (Badge B's, D-72, Δ-115); actions under the text; a
// dismiss in the corner; and flush, edge to edge and square. The static twin, ud-alert (W1-25,
// W2-33), sits under each row: the same tone classes, ud-alert-icon, ud-alert-actions,
// ud-alert-dismiss and ud-alert-flush.
const LAYOUTS = ['text', 'icon', 'actions', 'dismiss', 'flush'] as const;

/** The static classes for one tone and layout: ud-alert alone is the neutral tone. */
const alertClasses = (tone: string, layout?: string) =>
  [tone === 'neutral' ? 'ud-alert' : `ud-alert ud-alert-${tone}`, layout === 'flush' ? 'ud-alert-flush' : null].filter(Boolean).join(' ');
const DESCRIPTION = 'The order changed state. Check it before the next step.';
// Where the specimen sits: an alert takes its parent's width, and a matrix cell has none.
// A flush alert fills its container edge to edge; its rows' long static label narrows the column,
// so its specimen is narrower and stays whole in a quadrant.
const widthOf = (layout: string) => ({ inlineSize: layout === 'flush' ? '16rem' : '22rem' }) as const;
const keep = () => {};

export default {
  name: 'alert',
  title: 'Alert',
  group: 'Status',
  useWhen:
    'A notice in the page, in one tone family: a title that says what happened, and a line on what to do. It is not a live region by default; live reads it out when it appears. One or two actions go under the text; a notice the person may put away gets a dismiss.',
  source: 'registry/new-york/ui/alert.tsx',
  rules: [
    'Ban 11: never colour alone',
    'Ban 29: no content past its container',
    'Rule 5: an action in an alert is secondary or ghost, never the accent',
    'D-72: one fixed icon per tone, as Badge B and the toast',
    'DESIGN.md Contrast: normal text needs 4.5:1, a boundary 3:1',
  ],
  axes: [
    { name: 'tone', label: 'Tone', values: TONES },
    { name: 'layout', label: 'Layout', values: LAYOUTS },
  ],
  states: ['rest'],
  notInMatrix: {
    Variant: 'Alert has no variant prop: tone is its one look axis.',
    'Hover, pressed, focus, disabled':
      'The alert itself is a notice, not a control. Its actions and its dismiss are Buttons (secondary or ghost, compact; the dismiss a ghost icon square), whose states are on the Button page.',
    Live: 'live sets role="status" or role="alert" for a screen reader; nothing changes on screen. A static page writes the role itself.',
  },
  label: 'Notice',
  render: (cell) => {
    const { layout, tone } = cell.values;
    return (
      <Alert
        tone={tone as UDesignTone}
        icon={layout !== 'text'}
        flush={layout === 'flush'}
        onDismiss={layout === 'dismiss' || layout === 'flush' ? keep : undefined}
        lang="en"
        style={widthOf(layout)}
      >
        <AlertTitle>{word(tone)}</AlertTitle>
        <AlertDescription>{DESCRIPTION}</AlertDescription>
        {layout === 'actions' ? (
          <AlertActions>
            <Button size="compact" variant="secondary">Review</Button>
            <Button size="compact" variant="ghost">Later</Button>
          </AlertActions>
        ) : null}
      </Alert>
    );
  },
  staticTwin: {
    label: 'Static ud-alert',
    classes: (values) => alertClasses(values.tone, values.layout),
    render: (cell) => {
      const { layout, tone } = cell.values;
      return (
        <div className={alertClasses(tone, layout)} style={widthOf(layout)}>
          {layout !== 'text' ? <span className="ud-alert-icon" aria-hidden="true" /> : null}
          <p className="ud-alert-title">{word(tone)}</p>
          <p className="ud-alert-description">{DESCRIPTION}</p>
          {layout === 'actions' ? (
            <div className="ud-alert-actions">
              <button className="ud-btn ud-btn-secondary" type="button">Review</button>
              <button className="ud-btn ud-btn-ghost" type="button">Later</button>
            </div>
          ) : null}
          {layout === 'dismiss' || layout === 'flush' ? <button className="ud-alert-dismiss" type="button" aria-label="Close" /> : null}
        </div>
      );
    },
  },
  measure: '[data-slot="alert"], .ud-alert',
} satisfies ComponentSpec;
