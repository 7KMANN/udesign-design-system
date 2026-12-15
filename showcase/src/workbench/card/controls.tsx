import type { CSSProperties, ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { Pressable } from '@/components/ui/pressable';
import { StatusBadge } from '@/components/ui/status-badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

/**
 * What the Card page puts in a card (ECH-527, roadmap 4.2 item 1): every interactive control the
 * roadmap names, as it ships, plus the two labels a quiet card carries its tone in. Each control
 * marks its root with data-wbc-control, which measure mode measures. Widths are the specimen's
 * (a control's own width comes from where it sits), held small so the four states fit beside each
 * other at 1280.
 */

/** The marker measure mode looks for in a cell (spec.measure). */
export const CONTROL_ATTR = 'data-wbc-control';
const marker = { [CONTROL_ATTR]: '' };

/** A field's or a row's width in the specimen. */
const NARROW: CSSProperties = { inlineSize: '9rem' };
/** Pressable has no padding of its own: the row it becomes sets it, from the spacing roles. */
const ROW: CSSProperties = { inlineSize: '10rem', padding: 'var(--space-2) var(--space-3)' };

export interface HeldControl {
  /** The words in the matrix's caption and block control: the React name and its variant. */
  title: string;
  /** False for a label: the cell's hover, pressed and focus are n/a, with the reason. */
  interactive: boolean;
  react: () => ReactNode;
  /** The shipped ud-* markup, or the reason none ships (tests/component-css.test.mjs, MIRROR). */
  static: { classes: string; render: () => ReactNode } | { reason: string };
}

const staticButton = (variant: 'primary' | 'secondary' | 'outline' | 'ghost', label: string) => ({
  classes: `ud-btn ud-btn-${variant}`,
  render: () => (
    <button type="button" className={`ud-btn ud-btn-${variant}`}>
      {label}
    </button>
  ),
});

const NO_STATIC_BUTTON = (variant: string) => ({
  reason: `No static class ships for ${variant}: ud-btn has primary, secondary, outline and ghost.`,
});

/** In the order the block control lists them, after the Q4 exhibit. */
export const HELD = {
  accent: {
    title: 'Button, the accent',
    interactive: true,
    react: () => <Button {...marker}>Save</Button>,
    static: staticButton('primary', 'Save'),
  },
  secondary: {
    title: 'Button, secondary',
    interactive: true,
    react: () => (
      <Button variant="secondary" {...marker}>
        Save
      </Button>
    ),
    static: staticButton('secondary', 'Save'),
  },
  outline: {
    title: 'Button, outline',
    interactive: true,
    react: () => (
      <Button variant="outline" {...marker}>
        Save
      </Button>
    ),
    static: staticButton('outline', 'Save'),
  },
  ghost: {
    title: 'Button, ghost',
    interactive: true,
    react: () => (
      <Button variant="ghost" {...marker}>
        Save
      </Button>
    ),
    static: staticButton('ghost', 'Save'),
  },
  destructive: {
    title: 'Button, destructive',
    interactive: true,
    react: () => (
      <Button variant="destructive" {...marker}>
        Delete
      </Button>
    ),
    static: NO_STATIC_BUTTON('destructive'),
  },
  link: {
    title: 'Button, link',
    interactive: true,
    react: () => (
      <Button variant="link" {...marker}>
        View all
      </Button>
    ),
    static: NO_STATIC_BUTTON('link'),
  },
  input: {
    title: 'Input',
    interactive: true,
    react: () => <Input aria-label="Search jobs" placeholder="Search jobs" style={NARROW} {...marker} />,
    static: {
      classes: 'ud-input',
      render: () => <input className="ud-input" aria-label="Search jobs" placeholder="Search jobs" style={NARROW} />,
    },
  },
  select: {
    title: 'NativeSelect',
    interactive: true,
    react: () => (
      <NativeSelect aria-label="Status" defaultValue="open" style={NARROW} {...marker}>
        <option value="open">Open jobs</option>
        <option value="done">Done</option>
      </NativeSelect>
    ),
    static: { reason: 'No static select ships: no static page has needed one yet (FUTURE-WORK.md).' },
  },
  checkbox: {
    title: 'Checkbox, off and on',
    interactive: true,
    react: () => (
      <span className="wbc-pair">
        <Checkbox aria-label="Rush order" {...marker} />
        <Checkbox aria-label="Paid" defaultChecked />
      </span>
    ),
    static: { reason: 'No static checkbox ships: Radix behaviour, and a native checkbox is ban 9.' },
  },
  switch: {
    title: 'Switch, off and on',
    interactive: true,
    react: () => (
      <span className="wbc-pair">
        <Switch aria-label="Notify the client" {...marker} />
        <Switch aria-label="Ready to ship" defaultChecked />
      </span>
    ),
    static: { reason: 'No static switch ships: Radix behaviour, and no generator wrote one.' },
  },
  tabs: {
    title: 'Tabs, active and not',
    interactive: true,
    react: () => (
      <Tabs defaultValue="notes">
        <TabsList aria-label="Order views" {...marker}>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="files">Files</TabsTrigger>
        </TabsList>
        {/* The panels the triggers control, so each aria-controls points at a real element. Not
            shown: an empty panel would draw its own ring in the focus cell. */}
        <TabsContent value="notes" className="hidden" />
        <TabsContent value="files" className="hidden" />
      </Tabs>
    ),
    static: { reason: 'No static tabs ship: they need script for roving focus.' },
  },
  choices: {
    title: 'ChoiceGroup, one chosen',
    interactive: true,
    react: () => (
      <ChoiceGroup
        aria-label="Delivery"
        defaultValue="pickup"
        choices={[
          { value: 'pickup', label: 'Pickup' },
          { value: 'ship', label: 'Ship' },
        ]}
        {...marker}
      />
    ),
    static: { reason: 'No static ChoiceGroup ships: it needs script for roving focus and its columns.' },
  },
  row: {
    title: 'Pressable row',
    interactive: true,
    react: () => (
      <Pressable type="button" style={ROW} {...marker}>
        <span className="wbc-row-title">Order UD-1042</span>
        <span className="wbc-row-meta">Hoodies, 48</span>
      </Pressable>
    ),
    static: {
      classes: 'ud-pressable',
      render: () => (
        <button type="button" className="ud-pressable" style={ROW}>
          <span className="wbc-row-title">Order UD-1042</span>
          <span className="wbc-row-meta">Hoodies, 48</span>
        </button>
      ),
    },
  },
  badge: {
    title: 'Badge, four tones',
    interactive: false,
    react: () => (
      <span className="wbc-labels" {...marker}>
        <Badge>Draft</Badge>
        <Badge tone="success">Ready</Badge>
        <Badge tone="warning">Waiting</Badge>
        <Badge tone="danger">Late</Badge>
      </span>
    ),
    static: {
      classes: 'ud-badge ud-badge-success ud-badge-warning ud-badge-danger',
      render: () => (
        <span className="wbc-labels">
          <span className="ud-badge">Draft</span>
          <span className="ud-badge ud-badge-success">Ready</span>
          <span className="ud-badge ud-badge-warning">Waiting</span>
          <span className="ud-badge ud-badge-danger">Late</span>
        </span>
      ),
    },
  },
  status: {
    title: 'StatusBadge, the tone\'s icon',
    interactive: false,
    react: () => (
      <span className="wbc-labels" {...marker}>
        <StatusBadge tone="success" variant="icon">
          Shipped
        </StatusBadge>
        <StatusBadge tone="progress" variant="icon">
          In production
        </StatusBadge>
      </span>
    ),
    static: {
      classes: 'ud-badge ud-badge-icon ud-badge-success ud-badge-progress',
      render: () => (
        <span className="wbc-labels">
          <span className="ud-badge ud-badge-icon ud-badge-success">Shipped</span>
          <span className="ud-badge ud-badge-icon ud-badge-progress">In production</span>
        </span>
      ),
    },
  },
  // W4-07 (D-105): CardDescription is a block, so it may hold a list; ud-card-description on any element.
  description: {
    title: 'CardDescription, a block',
    interactive: false,
    react: () => (
      <CardDescription style={NARROW} {...marker}>
        Two boxes, ready Friday.
        <ul style={{ margin: 0, paddingInlineStart: '1.25rem' }}>
          <li>24 caps</li>
          <li>12 hoodies</li>
        </ul>
      </CardDescription>
    ),
    static: {
      classes: 'ud-card-description',
      render: () => (
        <div className="ud-card-description" style={NARROW}>
          Two boxes, ready Friday.
          <ul style={{ margin: 0, paddingInlineStart: '1.25rem' }}>
            <li>24 caps</li>
            <li>12 hoodies</li>
          </ul>
        </div>
      ),
    },
  },
} satisfies Record<string, HeldControl>;

export type Held = keyof typeof HELD;
export const HELD_NAMES = Object.keys(HELD) as Held[];
