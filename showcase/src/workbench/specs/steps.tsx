import { Steps } from '@/components/ui/steps';
import { examplePage } from '../example-kit';
import type { ComponentSpec } from '../types';

// Static batch 1 (W1-25, D-74, roadmap spec 22) shipped ud-steps before its React twin; wave 4 slice 4
// (W4-25, Δ-208 proposed) brings Steps, which renders the same markup. The current step carries
// aria-current="step"; the steps before it are done and show a check, the steps after it show their
// number.
const STEPS = ['Articles', 'Sizes', 'Quote', 'Order'] as const;

const StaticSteps = ({ current }: { current: number }) => (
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
    'Where someone stands in a short sequence they go through once, such as an order from the choice of articles to its approval: an ordered list, the current step marked aria-current="step". Not a control. A step one may go back to is a link ({ label, href }).',
  source: 'registry/new-york/ui/steps.tsx',
  rules: [
    'D-74: static batch 1 shipped ud-steps first; Δ-208 (proposed): Steps renders the same markup, in core',
    'Ban 11: a done step shows a check, the current one a 600 label in ink, never a colour alone',
    'Ban 12: a step\'s mark is the tag shape (--badge-radius), not a pill',
    'Rule 5: never the accent',
  ],
  examples: [
    { name: 'First step', render: () => <Steps aria-label="Order steps" steps={STEPS} current={0} />, static: () => <StaticSteps current={0} /> },
    { name: 'Second step, one done', render: () => <Steps aria-label="Order steps" steps={STEPS} current={1} />, static: () => <StaticSteps current={1} /> },
    { name: 'Last step, three done', render: () => <Steps aria-label="Order steps" steps={STEPS} current={3} />, static: () => <StaticSteps current={3} /> },
    {
      name: 'A done step one may go back to',
      render: () => <Steps aria-label="Order steps" steps={[{ label: 'Articles', href: '#articles' }, { label: 'Sizes', href: '#sizes' }, 'Quote', 'Order']} current={2} />,
      static: () => (
        <ol className="ud-steps" aria-label="Order steps">
          <li>
            <a href="#articles">Articles</a>
          </li>
          <li>
            <a href="#sizes">Sizes</a>
          </li>
          <li aria-current="step">Quote</li>
          <li>Order</li>
        </ol>
      ),
    },
  ],
  staticLabel: 'Static ud-steps',
  staticClasses: () => 'ud-steps',
  notInMatrix: {
    'Hover, pressed, focus, disabled': 'Steps report where someone stands; they are not controls.',
  },
  measure: '.ud-steps',
}) satisfies ComponentSpec;
