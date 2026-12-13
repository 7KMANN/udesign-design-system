import { Button } from '@/components/ui/button';
import { Lockup } from '@/components/ui/lockup';
import { ContactFooter, PageHeader, PageSection } from '@/components/ui/page-canvas';
import { PresentationOrder } from '../../../../examples/presentation-order';
import { examplePage, FramedExample, Markup, STATIC_CATALOG_BODY, STATIC_CATALOG_SCRIPTS, STATIC_LOCKUP, StaticFrame } from '../example-kit';
import type { ComponentSpec } from '../types';

// The shell is sized by the viewport (min-h-svh), so the whole page is a frame: the reference screen
// of examples/presentation-order.tsx, and examples/static-catalog.html for the static twin. Its
// parts sit in a cell on their own. Placeholder business data, as in the examples.
const ADDRESS = 'Entreprise exemple, 1 rue Exemple, Ville QC A1A 1A1';

export default examplePage({
  name: 'page-canvas',
  title: 'PageCanvas',
  group: 'Shells',
  useWhen:
    'The presentation shell: the page scrolls, content sits in a centred column, and a section may run edge to edge as a band. With PageSection, PageHeader and ContactFooter. Use it for every screen presented to someone: marketing, proposals, client portals. The frames pin the presentation profile; the parts below them take the profile of the page, since the tokens scope only operations to an element, so set Profile to Presentation to judge them.',
  source: 'registry/new-york/ui/page-canvas.tsx',
  rules: [
    'Rule 6: "Presented to someone: presentation in PageCanvas."',
    'Ban 27: a presentation screen is never composed in AppShell',
    'D-52, DESIGN.md "Components": "the lockup at left and at most one action at right ... in one row at least --touch-target-min high"',
    'D-56: "A short section that leads into the next ... meets it at --space-8 on each side"',
    'D-53, D-60: the contact footer, over one rule; after a band that ends the page, the band\'s border is the rule',
    'Rule 5: presentation may spend one accent per viewport',
  ],
  examples: [
    {
      name: 'Desktop, 1280px',
      render: () => (
        <FramedExample component="page-canvas" example="Desktop, 1280px" title="PageCanvas, the presentation reference screen at 1280px" pin="presentation" width={1280} height="50rem">
          <PresentationOrder />
        </FramedExample>
      ),
      static: () => (
        <StaticFrame
          title="ud-page-canvas, examples/static-catalog.html at 1280px"
          pin="presentation"
          width={1280}
          height="50rem"
          html={{ body: STATIC_CATALOG_BODY, bodyClass: 'ud-page-canvas', scripts: STATIC_CATALOG_SCRIPTS }}
        />
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="page-canvas" example="Phone, 375px" title="PageCanvas at 375px" pin="presentation" width={375} height="44rem">
          <PresentationOrder />
        </FramedExample>
      ),
      static: () => (
        <StaticFrame
          title="ud-page-canvas at 375px"
          pin="presentation"
          width={375}
          height="44rem"
          html={{ body: STATIC_CATALOG_BODY, bodyClass: 'ud-page-canvas', scripts: STATIC_CATALOG_SCRIPTS }}
        />
      ),
    },
    {
      name: 'Page header with its one action',
      render: () => (
        // The lockup is the signature (D-62), so the action beside it stays quiet: ghost.
        <PageHeader action={<Button variant="ghost">Mes commandes</Button>}>
          <Lockup />
        </PageHeader>
      ),
      static: () => (
        <header className="ud-page-header">
          <Markup html={STATIC_LOCKUP} />
          <button type="button" className="ud-btn ud-btn-ghost">
            Mes commandes
          </button>
        </header>
      ),
    },
    {
      name: 'A band section',
      render: () => (
        <PageSection variant="band" aria-label="Articles">
          <h2 className="ud-h2">Les vêtements choisis</h2>
          <p className="mt-4 max-w-[52ch] text-[var(--muted-foreground)]">A band runs a raised surface edge to edge; its content stays on the column.</p>
        </PageSection>
      ),
      static: () => (
        <section className="ud-page-section ud-page-section-band" aria-label="Articles, static">
          <h2 className="ud-h2">Les vêtements choisis</h2>
          <p className="ud-label">A band runs a raised surface edge to edge; its content stays on the column.</p>
        </section>
      ),
    },
    {
      name: 'Contact footer',
      render: () => (
        <ContactFooter
          address={ADDRESS}
          phone={{ label: '819 555-0100', href: 'tel:+18195550100' }}
          email={{ label: 'contact@example.com', href: 'mailto:contact@example.com' }}
        />
      ),
      static: () => (
        <footer className="ud-contact-footer">
          <p className="ud-label">{ADDRESS}</p>
          <p className="ud-label">
            <a href="tel:+18195550100">819 555-0100</a> · <a href="mailto:contact@example.com">contact@example.com</a>
          </p>
        </footer>
      ),
    },
  ],
  staticLabel: 'Static ud-page-canvas',
  staticClasses: (example) =>
    example === 'Page header with its one action'
      ? 'ud-page-header'
      : example === 'A band section'
        ? 'ud-page-section-band'
        : example === 'Contact footer'
          ? 'ud-contact-footer'
          : 'ud-page-canvas',
}) satisfies ComponentSpec;
