import { useId } from 'react';
import { Progress } from '@/components/ui/progress';
import { examplePage } from '../example-kit';
import type { ComponentSpec } from '../types';

// Static batch 1 (W1-25, D-74, roadmap spec 22) shipped ud-progress; wave 3 (W3-34, D-95 proposed)
// adds its React twin, Progress, which renders the same classes. Its track and fill are the Slider's
// roles, so the Slider's contrast pairs hold for it (tests/contrast.test.mjs).
const REACT_WIDTH = { maxInlineSize: '16rem' } as const;

/** The React bar named by the words above it, as the static row below it. */
function ReactWithWords() {
  const id = useId();
  return (
    <div style={{ display: 'grid', gap: 'var(--space-2)', maxInlineSize: '16rem' }}>
      <p id={id} style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
        18 sizes received of 24
      </p>
      <Progress aria-labelledby={id} value={18} max={24} />
    </div>
  );
}

function Bar({ now, max, words }: { now: number; max: number; words: string }) {
  return (
    <div
      className="ud-progress"
      role="progressbar"
      aria-label="Sizes received"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={now}
      aria-valuetext={words}
      style={{ maxInlineSize: '16rem' }}
    >
      <div className="ud-progress-indicator" style={{ inlineSize: `${(now / max) * 100}%` }} />
    </div>
  );
}

/** The bar named by the words above it: one id per cell, so the four quadrants never share one. */
function WithWords() {
  const id = useId();
  return (
    <div style={{ display: 'grid', gap: 'var(--space-2)', maxInlineSize: '16rem' }}>
      <p id={id} style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
        18 sizes received of 24
      </p>
      <div className="ud-progress" role="progressbar" aria-labelledby={id} aria-valuemin={0} aria-valuemax={24} aria-valuenow={18}>
        <div className="ud-progress-indicator" style={{ inlineSize: '75%' }} />
      </div>
    </div>
  );
}

export default examplePage({
  name: 'progress',
  title: 'Progress',
  group: 'Status',
  useWhen:
    'How far an amount of work has gone, as a bar, with the value in words beside it and for a screen reader (role="progressbar", aria-valuetext): an upload, sizes received. Without a value it is indeterminate, while the amount is not known yet. A wait inside a control is a spinner in that control, never a bar.',
  source: 'registry/new-york/ui/progress.tsx',
  rules: [
    'D-74: static batch 1 shipped ud-progress; D-95 (proposed): Progress, its React twin, in core, no Base UI, renders the same classes',
    'D-95: value, max, label, valueText; indeterminate without a value (aria-busy, no aria-valuenow), resting full and faded under reduced motion',
    'Ban 11: never colour alone, the value is also in words',
    'DESIGN.md Contrast: the fill 3:1 on its track and on the page (the Slider\'s roles)',
    'Rule 4: the fill moves on --motion-duration-standard',
  ],
  examples: [
    { name: 'Started, 6 of 24', render: () => <Progress style={REACT_WIDTH} label="Sizes received" value={6} max={24} valueText="6 sizes received of 24" />, static: () => <Bar now={6} max={24} words="6 sizes received of 24" /> },
    { name: 'Most of the way, 18 of 24', render: () => <Progress style={REACT_WIDTH} label="Sizes received" value={18} max={24} valueText="18 sizes received of 24" />, static: () => <Bar now={18} max={24} words="18 sizes received of 24" /> },
    { name: 'Done, 24 of 24', render: () => <Progress style={REACT_WIDTH} label="Sizes received" value={24} max={24} valueText="24 sizes received of 24" />, static: () => <Bar now={24} max={24} words="24 sizes received of 24" /> },
    {
      name: 'With its words',
      render: () => <ReactWithWords />,
      static: () => <WithWords />,
    },
    {
      name: 'Indeterminate',
      render: () => <Progress style={REACT_WIDTH} label="Uploading artwork.pdf" />,
      static: () => (
        <div className="ud-progress" role="progressbar" aria-label="Uploading artwork.pdf" aria-busy="true" data-indeterminate="" style={{ maxInlineSize: '16rem' }}>
          <div className="ud-progress-indicator" />
        </div>
      ),
    },
  ],
  staticLabel: 'Static ud-progress',
  staticClasses: () => 'ud-progress',
  notInMatrix: {
    'Hover, pressed, focus, disabled': 'A progress bar reports; it is not a control.',
  },
  measure: '[data-slot="progress"], .ud-progress',
}) satisfies ComponentSpec;
