import { Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { examplePage } from '../example-kit';
import type { ComponentSpec } from '../types';

export default examplePage({
  name: 'empty-state',
  title: 'EmptyState',
  group: 'Content',
  useWhen:
    'What a list or a search shows when it has nothing: a title, a line of help and at most one way forward, on the sunken surface. Use it wherever a collection can be empty, so the space says why it is empty.',
  source: 'registry/new-york/ui/empty-state.tsx',
  rules: [
    'DESIGN.md "Showcase acceptance": "Empty, loading, error, and populated examples where relevant."',
    'Ban 18: a fallback that renders nothing communicates nothing',
    'Rule 5: its action is secondary; the screen spends its accent elsewhere',
    'css/components.css: "a title (.ud-h3), a line of help (.ud-label), and at most one action"',
  ],
  examples: [
    {
      name: 'With an action',
      render: () => (
        <EmptyState
          title="No matching records"
          description="EmptyState keeps recovery guidance beside the empty result."
          action={<Button variant="secondary">Reset filters</Button>}
        />
      ),
      static: () => (
        <div className="ud-empty-state">
          <h3 className="ud-h3">No matching records</h3>
          <p className="ud-label">EmptyState keeps recovery guidance beside the empty result.</p>
          <button type="button" className="ud-btn ud-btn-secondary">
            Reset filters
          </button>
        </div>
      ),
    },
    {
      name: 'With an icon',
      render: () => (
        <EmptyState
          icon={<Inbox className="size-5" aria-hidden="true" />}
          title="Nothing to review"
          description="New proofs show up here as soon as a client sends a change."
        />
      ),
      static: 'ud-empty-state has no icon slot: a static page writes the title, the help and one action.',
    },
    {
      name: 'Title only',
      render: () => <EmptyState title="No orders yet" />,
      static: () => (
        <div className="ud-empty-state">
          <h3 className="ud-h3">No orders yet</h3>
        </div>
      ),
    },
  ],
  staticLabel: 'Static ud-empty-state',
  staticClasses: () => 'ud-empty-state',
}) satisfies ComponentSpec;
