import { useId } from 'react';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Static batch 1 (W1-25, D-74, roadmap spec 22): ud-progress ships before its React twin, which comes
// in wave 3 under this page's name. Its track and fill are the Slider's roles, so the Slider's
// contrast pairs hold for it (tests/contrast.test.mjs).
const REACT_LATER = () => <Note>No React twin yet: it comes in wave 3 (D-74). The row below is the static pattern.</Note>;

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
    'How far a known amount of work has gone, as a bar, with the value in words beside it and for a screen reader (role="progressbar", aria-valuetext). A wait of unknown length is a spinner in the control that waits, never a bar. Static only for now; the React twin comes in wave 3.',
  source: 'css/components.css',
  rules: [
    'D-74: static batch 1, CSS only, its React twin in wave 3',
    'Ban 11: never colour alone, the value is also in words',
    'DESIGN.md Contrast: the fill 3:1 on its track and on the page (the Slider\'s roles)',
    'Rule 4: the fill moves on --motion-duration-standard',
  ],
  examples: [
    { name: 'Started, 6 of 24', render: REACT_LATER, static: () => <Bar now={6} max={24} words="6 sizes received of 24" /> },
    { name: 'Most of the way, 18 of 24', render: REACT_LATER, static: () => <Bar now={18} max={24} words="18 sizes received of 24" /> },
    { name: 'Done, 24 of 24', render: REACT_LATER, static: () => <Bar now={24} max={24} words="24 sizes received of 24" /> },
    {
      name: 'With its words',
      render: REACT_LATER,
      static: () => <WithWords />,
    },
  ],
  staticLabel: 'Static ud-progress',
  staticClasses: () => 'ud-progress',
  notInMatrix: {
    'Hover, pressed, focus, disabled': 'A progress bar reports; it is not a control.',
  },
  measure: '.ud-progress',
}) satisfies ComponentSpec;
