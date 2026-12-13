/**
 * The component workbench's registry of pages (ECH-527, workbench plan sections 3 and 4).
 *
 * ADDING A PAGE: add one file, showcase/src/workbench/specs/<name>.tsx, whose default export is a
 * ComponentSpec (types.ts). <name> is the registry item's name in registry.json and the address key,
 * ?component=<name>. A static pattern that ships before its React twin (W1-25, D-74) takes the name
 * the twin will take, with source 'css/components.css' (tests/workbench/coverage.test.ts STATIC_ONLY). Nothing else to edit: this module picks the file up with import.meta.glob, the
 * rail lists it under its group, App routes to it, and tests/e2e/workbench.spec.ts reads its cells.
 *
 * The spec format, field by field (types.ts has the types):
 *
 *   export default {
 *     name: 'button',                    // registry name = file name = ?component=button
 *     title: 'Button',                   // the React name
 *     group: 'Actions',                  // one of GROUPS below
 *     useWhen: '...',                    // the "use when" line from DESIGN.md "Components"
 *     source: 'registry/new-york/ui/button.tsx',
 *     rules: ['rule 2', 'ban 16', ...],  // what governs it, by number
 *     axes: [                            // rows first, then blocks; zero, one or two axes
 *       { name: 'variant', label: 'Variant', values: ['default', 'secondary'] },
 *       { name: 'size', label: 'Size', values: ['default', 'compact', 'icon'] },
 *     ],
 *     states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled', 'pending'],
 *     notInMatrix: { selected: 'why it is left out' },
 *     label: 'Save',                     // the visible text of every cell
 *     notApplicable: (cell) => null,     // or a reason in words: the cell shows "n/a" and it
 *     render: (cell) => <Button variant={cell.values.variant} disabled={cell.state === 'disabled'} />,
 *     staticTwin: { label, classes, rowNotApplicable, notApplicable, render },  // when a ud-* class ships
 *     measure: 'button[data-variant]',  // optional: what measure mode measures in a cell (a Button keeps data-variant when it renders another part)
 *   } satisfies ComponentSpec
 *
 * Rules for a spec:
 * - Render the shipped component: import from '@/components/ui/<name>' and link nothing local. The
 *   static twin uses the shipped ud-* classes from dist/tokens.css, never a showcase class.
 * - Real states come from real props (disabled, pending, aria-invalid, a value). hover, pressed and
 *   focus-visible are forced by the cell, never by the render function.
 * - A state that does not apply is "n/a" with its reason in words, never an empty cell.
 * - The cell label is plain sentence case. No em dashes in any copy.
 */
import type { ComponentSpec } from './types';

/** The rail's groups, in order (plan 3.2). A spec names one of them. */
export const GROUPS = [
  'Actions',
  'Status',
  'Fields',
  'Content',
  'Overlays',
  'Navigation',
  'Media and identity',
  'Shells',
  'Scenario',
] as const;

const modules = import.meta.glob<ComponentSpec>('./specs/*.tsx', { eager: true, import: 'default' });

function load(): ComponentSpec[] {
  const specs = Object.entries(modules).map(([path, spec]) => {
    const file = path.replace(/^.*\/([^/]+)\.tsx$/, '$1');
    if (!spec || spec.name !== file) {
      throw new Error(`workbench: ${path} must default-export a ComponentSpec whose name is "${file}".`);
    }
    if (!(GROUPS as readonly string[]).includes(spec.group)) {
      throw new Error(`workbench: ${path} names the group "${spec.group}", which is not in GROUPS.`);
    }
    return spec;
  });
  return specs.sort(
    (a, b) =>
      GROUPS.indexOf(a.group as (typeof GROUPS)[number]) - GROUPS.indexOf(b.group as (typeof GROUPS)[number]) ||
      a.title.localeCompare(b.title),
  );
}

/** Every component page, in rail order. */
export const COMPONENTS: readonly ComponentSpec[] = load();

export const COMPONENT_NAMES: readonly string[] = COMPONENTS.map((spec) => spec.name);

export const findComponent = (name: string | null | undefined): ComponentSpec | undefined =>
  COMPONENTS.find((spec) => spec.name === name);
