import { Lockup } from '@/components/ui/lockup';
import { examplePage, Markup, STATIC_LOCKUP, STATIC_LOCKUP_MARK } from '../example-kit';
import type { ComponentSpec } from '../types';

// The static twin is the markup of examples/static-catalog.html, the shipped static reference screen.
const sized = (svg: string, height: string) => svg.replace('<svg class="ud-lockup"', `<svg class="ud-lockup" style="height: ${height}"`);

export default examplePage({
  name: 'lockup',
  title: 'Lockup',
  group: 'Media and identity',
  useWhen:
    'The UDesign logo: the brand tile with its three black bars and the outlined name, one SVG sized by its height. Use it as the screen\'s signature, at the left of a page header or at the top of the sidebar; variant "mark" where the name cannot be read.',
  source: 'registry/new-york/ui/lockup.tsx',
  rules: [
    'D-62, DESIGN.md "Components": "drawn as one SVG from the official UDesignText.svg, never typed in a face"',
    'D-62: "The name takes the text colour (currentColor), because the official tan name is 2.4:1 on a light page"',
    'D-62: "variant=\\"mark\\" is the tile alone, for a corner too tight to read the name"',
    'D-62: "It is the main signature element, so surrounding navigation remains visually restrained."',
  ],
  examples: [
    {
      name: 'Full, 32px',
      render: () => <Lockup />,
      static: () => <Markup html={STATIC_LOCKUP} />,
    },
    {
      name: 'Sidebar, 24px',
      render: () => <Lockup className="h-6" />,
      static: () => <Markup html={sized(STATIC_LOCKUP, '1.5rem')} />,
    },
    {
      name: 'Mark only',
      render: () => <Lockup variant="mark" />,
      static: () => <Markup html={STATIC_LOCKUP_MARK} />,
    },
    {
      name: 'Named by the text beside it',
      render: () => (
        <div className="flex items-center gap-2">
          <Lockup variant="mark" title="" className="h-6" />
          <span className="font-semibold">UDesign</span>
        </div>
      ),
      static: 'The static markup has no hidden form: drop role and aria-label and add aria-hidden="true" by hand.',
    },
  ],
  staticLabel: 'Static ud-lockup',
  staticClasses: () => 'ud-lockup',
  measure: 'svg',
}) satisfies ComponentSpec;
