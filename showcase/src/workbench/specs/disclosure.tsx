import { useState } from 'react';
import { Disclosure } from '@/components/ui/disclosure';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Static batch 1 (W1-25, D-74, roadmap spec 22) shipped ud-disclosure before its React twin; wave 4
// slice 4 (W4-25, Δ-208 proposed) brings Disclosure, which renders the same markup. A <details> and
// its <summary>: the browser gives it the keyboard and the open state, and the chevron turns on
// --motion-duration-fast. open and onOpenChange read the toggle event.
const ANSWER = 'Compare with a garment you already wear. Each article lists its measurements.';

/** open and onOpenChange: the page keeps the state and says it. */
function Kept() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
      <Disclosure summary="How to choose a size" open={open} onOpenChange={setOpen}>
        <p>{ANSWER}</p>
      </Disclosure>
      <Note>The page keeps the state: {open ? 'open' : 'closed'}.</Note>
    </div>
  );
}

export default examplePage({
  name: 'disclosure',
  title: 'Disclosure',
  group: 'Content',
  useWhen:
    'A heading that shows or hides the text under it, for detail most people skip, such as a question and its answer: a native <details class="ud-disclosure"> with its <summary>. Several in a row separate by space, never by lines. A group of navigation links is NavGroup.',
  source: 'registry/new-york/ui/disclosure.tsx',
  rules: [
    'D-74: static batch 1 shipped ud-disclosure first; Δ-208 (proposed): Disclosure renders the same markup, in core',
    'Roadmap spec 22: "ud-disclosure on <details> with the chevron turning on fast"',
    'Rule 2: the summary hovers, presses and shows its focus ring',
    'D-70: lists draw no lines between their rows',
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible'],
  examples: [
    {
      name: 'Closed',
      render: () => (
        <Disclosure summary="How to choose a size">
          <p>{ANSWER}</p>
        </Disclosure>
      ),
      static: () => (
        <details className="ud-disclosure">
          <summary>How to choose a size</summary>
          <p>{ANSWER}</p>
        </details>
      ),
    },
    {
      name: 'Open',
      render: () => (
        <Disclosure summary="How to choose a size" defaultOpen>
          <p>{ANSWER}</p>
        </Disclosure>
      ),
      static: () => (
        <details className="ud-disclosure" open>
          <summary>How to choose a size</summary>
          <p>{ANSWER}</p>
        </details>
      ),
    },
    {
      name: 'Kept by the page',
      render: () => <Kept />,
      static: 'A static page has no state to keep: the browser holds the open state of the <details>.',
    },
  ],
  staticLabel: 'Static ud-disclosure',
  staticClasses: () => 'ud-disclosure',
  notInMatrix: {
    Disabled: 'A <summary> cannot be disabled: leave the text out instead.',
  },
  measure: '.ud-disclosure > summary',
}) satisfies ComponentSpec;
