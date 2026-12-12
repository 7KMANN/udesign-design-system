import { DescriptionDetails, DescriptionList, DescriptionTerm } from '@/components/ui/description-list';
import { examplePage } from '../example-kit';
import type { ComponentSpec } from '../types';

// Specifications as UDesign Pages sets them (showcase/src/fixtures-main.tsx, "specs"). Placeholder product.
const LONG = 'Lavage-à-froid-avec-des-couleurs-semblables-et-séchage-par-culbutage-à-basse-température';

export default examplePage({
  name: 'description-list',
  title: 'DescriptionList',
  group: 'Content',
  useWhen:
    "Labels and their values read at a glance, such as a product's specifications: each label semibold beside its muted value, the labels' column as wide as the longest. Use it for label and value pairs; a line without a label is a list.",
  source: 'registry/new-york/ui/description-list.tsx',
  rules: [
    'D-57, DESIGN.md "Listing specifications": "A long value wraps inside its column. A line without a label is a list, not a description."',
    'D-57: --space-3 between rows, --space-4 between the columns, within 72 characters',
    'D-50: spacing from the roles only (ban 33)',
  ],
  examples: [
    {
      name: 'Specifications',
      render: () => (
        <DescriptionList>
          <DescriptionTerm>Tissu</DescriptionTerm>
          <DescriptionDetails>Coton épais, 6,5 oz</DescriptionDetails>
          <DescriptionTerm>Coupe</DescriptionTerm>
          <DescriptionDetails>Ample</DescriptionDetails>
          <DescriptionTerm>Décoration</DescriptionTerm>
          <DescriptionDetails>Broderie poitrine</DescriptionDetails>
        </DescriptionList>
      ),
      static: () => (
        <dl className="ud-description-list">
          <dt>Tissu</dt>
          <dd>Coton épais, 6,5 oz</dd>
          <dt>Coupe</dt>
          <dd>Ample</dd>
          <dt>Décoration</dt>
          <dd>Broderie poitrine</dd>
        </dl>
      ),
    },
    {
      name: 'A pair grouped in a div',
      render: () => (
        <DescriptionList>
          <DescriptionTerm>Tissu</DescriptionTerm>
          <DescriptionDetails>Coton épais, 6,5 oz</DescriptionDetails>
          <div>
            <DescriptionTerm>Coupe</DescriptionTerm>
            <DescriptionDetails>Ample</DescriptionDetails>
          </div>
        </DescriptionList>
      ),
      static: () => (
        <dl className="ud-description-list">
          <dt>Tissu</dt>
          <dd>Coton épais, 6,5 oz</dd>
          <div>
            <dt>Coupe</dt>
            <dd>Ample</dd>
          </div>
        </dl>
      ),
    },
    {
      name: 'A value too long for a phone',
      render: () => (
        <DescriptionList>
          <DescriptionTerm>Entretien</DescriptionTerm>
          <DescriptionDetails>{LONG}</DescriptionDetails>
        </DescriptionList>
      ),
      static: () => (
        <dl className="ud-description-list">
          <dt>Entretien</dt>
          <dd>{LONG}</dd>
        </dl>
      ),
    },
  ],
  staticLabel: 'Static ud-description-list',
  staticClasses: () => 'ud-description-list',
  measure: 'dl',
}) satisfies ComponentSpec;
