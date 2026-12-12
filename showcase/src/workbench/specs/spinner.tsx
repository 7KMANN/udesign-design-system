import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { examplePage } from '../example-kit';
import type { ComponentSpec } from '../types';

export default examplePage({
  name: 'spinner',
  title: 'Spinner',
  group: 'Status',
  useWhen:
    'A busy ring for an action in flight, in the colour of the text around it. Use it inside the control that waits: Button pending draws one for you. With a label it announces the wait; without one it is hidden from assistive technology.',
  source: 'registry/new-york/ui/spinner.tsx',
  rules: [
    'DESIGN.md "Feedback primitives": "Under reduced motion it stops turning and stays visible, because the state has to survive the animation being removed."',
    'Rule 3: "The control that was clicked is the one that shows the wait."',
    'Ban 15: an async control shows its pending',
    'Rule 4: one turn takes --motion-loop-spin',
  ],
  examples: [
    { name: 'Default size', render: () => <Spinner />, static: () => <span className="ud-spinner" aria-hidden="true" /> },
    { name: 'Small', render: () => <Spinner size="sm" />, static: () => <span className="ud-spinner ud-spinner-sm" aria-hidden="true" /> },
    {
      name: 'With a label',
      render: () => (
        <div className="flex items-center gap-2 text-[length:var(--text-sm)]">
          <Spinner label="Saving the order" />
          <span aria-hidden="true">Saving the order</span>
        </div>
      ),
      // A static page names the wait in words beside the ring, which stays hidden.
      static: () => (
        <p role="status" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', margin: 0, fontSize: 'var(--text-sm)' }}>
          <span className="ud-spinner" aria-hidden="true" />
          Saving the order
        </p>
      ),
    },
    {
      name: 'In a pending button',
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          {/* The button that waits shows the wait (rule 3); secondary, the page holds no accent. */}
          <Button variant="secondary" pending>
            Save draft
          </Button>
        </div>
      ),
      // ud-btn draws its own ring while aria-busy is "true" (D-73): no ud-spinner inside it.
      static: () => (
        <button type="button" className="ud-btn ud-btn-secondary" aria-busy="true" aria-disabled="true">
          Save draft
        </button>
      ),
    },
    {
      name: 'In the colour of its text',
      render: () => (
        <p className="m-0 flex items-center gap-2 text-[length:var(--text-sm)] text-[var(--muted-foreground)]">
          <Spinner size="sm" />
          Syncing
        </p>
      ),
      static: () => (
        <p style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', margin: 0, fontSize: 'var(--text-sm)', color: 'var(--muted-foreground)' }}>
          <span className="ud-spinner ud-spinner-sm" aria-hidden="true" />
          Syncing
        </p>
      ),
    },
  ],
  // ud-spinner and ud-spinner-sm (W1-24, Δ-83), for a static page whose script is waiting.
  staticLabel: 'Static ud-spinner',
  staticClasses: (example) => (example === 'In a pending button' ? 'ud-btn ud-btn-secondary [aria-busy]' : example === 'Default size' || example === 'With a label' ? 'ud-spinner' : 'ud-spinner ud-spinner-sm'),
  measure: ':scope > *',
}) satisfies ComponentSpec;
