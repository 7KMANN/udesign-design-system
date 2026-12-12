import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Static batch 1 (W1-25, D-74, roadmap spec 22): ud-steps ships before its React twin, which comes in
// wave 3 under this page's name. The current step carries aria-current="step"; the steps before it
// are done and show a check, the steps after it show their number.
const REACT_LATER = () => <Note>No React twin yet: it comes in wave 3 (D-74). The row below is the static pattern.</Note>;
const STEPS = ['Articles', 'Sizes', 'Quote', 'Order'] as const;

const Steps = ({ current }: { current: number }) => (
  <ol className="ud-steps" aria-label="Order steps">
    {STEPS.map((step, index) => (
      <li key={step} aria-current={index === current ? 'step' : undefined}>
        {step}
      </li>
    ))}
  </ol>
);

export default examplePage({
  name: 'steps',
  title: 'Steps',
  group: 'Navigation',
  useWhen:
    'Where someone stands in a short sequence they go through once, such as an order from the choice of articles to its approval: an ordered list, the current step marked aria-current="step". Not a control. Static only for now; the React twin comes in wave 3.',
  source: 'css/components.css',
  rules: [
    'D-74: static batch 1, CSS only, its React twin in wave 3',
    'Ban 11: a done step shows a check, the current one a 600 label in ink, never a colour alone',
    'Ban 12: a step\'s mark is the tag shape (--badge-radius), not a pill',
    'Rule 5: never the accent',
  ],
  examples: [
    { name: 'First step', render: REACT_LATER, static: () => <Steps current={0} /> },
    { name: 'Second step, one done', render: REACT_LATER, static: () => <Steps current={1} /> },
    { name: 'Last step, three done', render: REACT_LATER, static: () => <Steps current={3} /> },
  ],
  staticLabel: 'Static ud-steps',
  staticClasses: () => 'ud-steps',
  notInMatrix: {
    'Hover, pressed, focus, disabled': 'Steps report where someone stands; they are not controls.',
  },
  measure: '.ud-steps',
}) satisfies ComponentSpec;
