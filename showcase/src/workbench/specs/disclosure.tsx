import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Static batch 1 (W1-25, D-74, roadmap spec 22): ud-disclosure ships before its React twin, which
// comes in wave 3 under this page's name. A <details> and its <summary>: the browser gives it the
// keyboard and the open state, and the chevron turns on --motion-duration-fast.
const REACT_LATER = () => <Note>No React twin yet: it comes in wave 3 (D-74). The row below is the static pattern.</Note>;
const ANSWER = 'Compare with a garment you already wear. Each article lists its measurements.';

export default examplePage({
  name: 'disclosure',
  title: 'Disclosure',
  group: 'Content',
  useWhen:
    'A heading that shows or hides the text under it, for detail most people skip, such as a question and its answer: <details class="ud-disclosure"> with its <summary>. Several in a row separate by space, never by lines. A group of navigation links is NavGroup. Static only for now; the React twin comes in wave 3.',
  source: 'css/components.css',
  rules: [
    'D-74: static batch 1, CSS only, its React twin in wave 3',
    'Roadmap spec 22: "ud-disclosure on <details> with the chevron turning on fast"',
    'Rule 2: the summary hovers, presses and shows its focus ring',
    'D-70: lists draw no lines between their rows',
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible'],
  examples: [
    {
      name: 'Closed',
      render: REACT_LATER,
      static: () => (
        <details className="ud-disclosure">
          <summary>How to choose a size</summary>
          <p>{ANSWER}</p>
        </details>
      ),
    },
    {
      name: 'Open',
      render: REACT_LATER,
      static: () => (
        <details className="ud-disclosure" open>
          <summary>How to choose a size</summary>
          <p>{ANSWER}</p>
        </details>
      ),
    },
  ],
  staticLabel: 'Static ud-disclosure',
  staticClasses: () => 'ud-disclosure',
  notInMatrix: {
    Disabled: 'A <summary> cannot be disabled: leave the text out instead.',
  },
  measure: '.ud-disclosure > summary',
}) satisfies ComponentSpec;
