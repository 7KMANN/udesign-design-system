import { Pressable } from '@/components/ui/pressable';
import { renderBlock } from '../example-kit';
import type { ComponentSpec } from '../types';

// Pressable has no padding or width of its own: the row or card it becomes sets them. The specimen
// gives it a list row's, from the spacing roles, the same on the React and the static row.
const ROW = { inlineSize: '12rem', padding: 'var(--space-2) var(--space-3)' };

export default {
  name: 'pressable',
  title: 'Pressable',
  group: 'Content',
  useWhen:
    'A clickable card, row or list item. It renders a real button, so Enter, Space, focus and the name come from the platform, never a div with onClick. It presses with the subtle scale of a wide surface.',
  source: 'registry/new-york/ui/pressable.tsx',
  rules: [
    'Rule 2: a clickable row, card or item is Pressable',
    'Rule 4: motion roles',
    'Ban 16: no control without a pressed state',
    'Ban 20: 44px targets on touch',
    'DESIGN.md Interaction states: opacity alone is not a disabled treatment',
  ],
  axes: [],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'Pressable has no pending prop.',
    Selected: 'Pressable has no selected state: the queue page draws its own bar on data-selected (inventory, Pressable).',
  },
  label: 'Order UD-1042',
  render: (cell) => (
    <Pressable type="button" disabled={cell.state === 'disabled'} style={ROW}>
      {cell.label}
    </Pressable>
  ),
  staticTwin: {
    label: 'Static ud-pressable',
    classes: () => 'ud-pressable',
    render: (cell) => (
      <button type="button" className="ud-pressable" disabled={cell.state === 'disabled'} style={ROW}>
        {cell.label}
      </button>
    ),
  },
  measure: ':scope > button',
  // W5-04 (D-109, Δ-220): a Pressable row drawn as a link through render.
  blocks: [
    renderBlock('Pressable', () => [
      { label: '<Pressable>', node: <Pressable type="button" style={ROW}>Order UD-1042</Pressable> },
      { label: 'render={<a href />}', node: <Pressable render={<a href="#order" />} style={ROW}>Order UD-1042</Pressable> },
      { label: 'render={(props) => <a {...props} />}', node: <Pressable render={(props) => <a {...props} href="#order" />} style={ROW}>Order UD-1042</Pressable> },
    ]),
  ],
} satisfies ComponentSpec;
