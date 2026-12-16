import { Save } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { renderBlock } from '../example-kit';
import type { ComponentSpec, MatrixCell } from '../types';

const VARIANTS = ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const satisfies readonly NonNullable<
  ButtonProps['variant']
>[];
// The real sizes, then two forms of the default size (W4-07, D-105): an icon beside the label, sized
// 16px by the Button itself (the icon carries no size class), and wrap, a label on two lines.
const SIZES = ['default', 'compact', 'icon', 'icon and label', 'wrap'] as const;
type SizeValue = (typeof SIZES)[number];
const sizeProp = (size: string): ButtonProps['size'] => (size === 'compact' || size === 'icon' ? size : 'default');
const WRAP_LABEL = 'Marquer comme payé';
const WRAP_WIDTH = { maxInlineSize: '8.5rem' } as const;

// The static twin in dist/tokens.css (css/components.css): one size, the six variants, and
// pending through aria-busy (D-73). Its icon square is the IconButton matrix's static row.
const STATIC_CLASS: Record<(typeof VARIANTS)[number], string> = {
  default: 'ud-btn ud-btn-primary',
  secondary: 'ud-btn ud-btn-secondary',
  outline: 'ud-btn ud-btn-outline',
  ghost: 'ud-btn ud-btn-ghost',
  destructive: 'ud-btn ud-btn-destructive',
  link: 'ud-btn ud-btn-link',
};

const content = (cell: MatrixCell) => {
  const size = cell.values.size as SizeValue;
  if (size === 'icon') return <Save aria-hidden="true" className="size-4" />;
  if (size === 'icon and label') return <><Save aria-hidden="true" />{cell.label}</>;
  if (size === 'wrap') return WRAP_LABEL;
  return cell.label;
};

export default {
  name: 'button',
  title: 'Button',
  group: 'Actions',
  useWhen:
    'The accent (default) marks the one action that commits work on a screen. A repeated action is secondary, ghost in a dense toolbar or table row. Destructive deletes or cannot be undone. Link navigates and reads as text.',
  source: 'registry/new-york/ui/button.tsx',
  rules: [
    'Rule 2: a pressed state',
    'Rule 3: the clicked button shows pending',
    'Rule 4: motion roles',
    'Rule 5: one accent per screen',
    'Ban 13: an icon-only button has a name',
    'Ban 16: no control without a pressed state',
    'Ban 20: 44px targets on touch',
    'Ban 26: uniform emphasis',
    'D-69: one height, 32 on a mouse from md, 44 on touch and below md',
    'D-39: a pending button keeps its name',
    'D-73: a pending button keeps focus and ignores clicks',
    'D-105 (proposed): wrap lets a label take two lines (Boutique Q8); an icon is 16px unless it sets a size-* class (GlobalVision Q8)',
  ],
  axes: [
    { name: 'variant', label: 'Variant', values: VARIANTS },
    { name: 'size', label: 'Size', values: SIZES },
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled', 'pending'],
  notInMatrix: {
    Selected: 'Button has no toggle look: aria-pressed changes nothing on screen.',
    Error: 'Button is not a field.',
  },
  label: 'Save',
  render: (cell) => (
    <Button
      variant={cell.values.variant as ButtonProps['variant']}
      size={sizeProp(cell.values.size)}
      wrap={cell.values.size === 'wrap'}
      style={cell.values.size === 'wrap' ? WRAP_WIDTH : undefined}
      disabled={cell.state === 'disabled'}
      pending={cell.state === 'pending'}
      aria-label={cell.values.size === 'icon' ? cell.label : undefined}
    >
      {content(cell)}
    </Button>
  ),
  staticTwin: {
    label: 'Static ud-btn',
    classes: (values) => {
      const base = STATIC_CLASS[values.variant as (typeof VARIANTS)[number]];
      if (values.size === 'wrap') return `${base} ud-btn-wrap`;
      return values.size === 'default' || values.size === 'icon and label' ? base : null;
    },
    rowNotApplicable: (values) => {
      if (values.size === 'compact') return 'ud-btn ships one padding; compact narrows only the React padding.';
      if (values.size === 'icon') return 'The static icon square is ud-btn-icon: see the IconButton matrix.';
      return null;
    },
    render: (cell) => (
      <button
        type="button"
        className={`${STATIC_CLASS[cell.values.variant as (typeof VARIANTS)[number]]}${cell.values.size === 'wrap' ? ' ud-btn-wrap' : ''}`}
        style={cell.values.size === 'wrap' ? WRAP_WIDTH : undefined}
        disabled={cell.state === 'disabled'}
        aria-busy={cell.state === 'pending' || undefined}
        aria-disabled={cell.state === 'pending' || undefined}
      >
        {cell.values.size === 'icon and label' ? <><Save aria-hidden="true" />{cell.label}</> : cell.values.size === 'wrap' ? WRAP_LABEL : cell.label}
      </button>
    ),
  },
  measure: ':scope > button',
  // W5-04 (D-109, Δ-220): a Button drawn as a link through render, an element and a function.
  blocks: [
    renderBlock('Button', () => [
      { label: '<Button>', node: <><Button>Open the quote</Button><Button variant="secondary">Open the quote</Button></> },
      { label: 'render={<a href />}', node: <><Button render={<a href="#quote" />}>Open the quote</Button><Button variant="secondary" render={<a href="#quote" />}>Open the quote</Button></> },
      { label: 'render={(props) => <a {...props} />}', node: <Button variant="outline" render={(props) => <a {...props} href="#quote" />}>Open the quote</Button> },
      { label: 'render, pending', node: <Button pending render={<a href="#quote" />}>Open the quote</Button> },
    ]),
  ],
} satisfies ComponentSpec;
