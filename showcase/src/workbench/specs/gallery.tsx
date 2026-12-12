import { Gallery } from '@/components/ui/gallery';
import type { GalleryPhoto } from '@/components/ui/gallery';
import { examplePage } from '../example-kit';
import type { ComponentSpec } from '../types';

// Placeholder photos (showcase/public/gallery), as the System matrix and the fixtures use them.
const photos = (ids: number[], views: string[], product: string): GalleryPhoto[] =>
  ids.map((id, i) => ({
    src: `gallery/photo-${id}.svg?w=640`,
    srcSet: [160, 640, 1200].map((w) => `gallery/photo-${id}.svg?w=${w} ${w}w`).join(', '),
    thumb: `gallery/photo-${id}.svg?w=160`,
    alt: `${views[i]}, ${product}`,
    label: views[i],
  }));

const STATIC_REASON =
  'The static gallery is ud-gallery drawn by dist/ud-gallery.js, a script this cell does not run: showcase/static-gallery.html shows it, and tests/e2e/components.spec.ts holds both builds to one behaviour.';

export default examplePage({
  name: 'gallery',
  title: 'Gallery',
  group: 'Media and identity',
  useWhen:
    "A product's photos to swipe, with thumbnails named by their view, on Swiper. Use it for every product photo set, in React or, on a page without a build, with dist/ud-gallery.js. Not in core: it adds swiper.",
  source: 'registry/new-york/ui/gallery.tsx',
  rules: [
    'D-54, DESIGN.md "Showing photos": "Build no other carousel or thumbnail swapper."',
    'D-55: "The arrow keys move only the gallery that has the focus, else the one under the pointer"',
    'D-63: "A photo with a background of its own fills the square edge to edge, and so does its thumbnail"',
    'D-61: every photo has its own alt text and its thumbnail is named by its view',
  ],
  examples: [
    {
      name: 'Contained photos',
      render: () => (
        <div className="max-w-md">
          <Gallery sizes="(min-width: 768px) 28rem, 100vw" photos={photos([1, 2, 3], ['Front', 'Back', 'Detail'], 'sample tee, natural')} />
        </div>
      ),
      static: STATIC_REASON,
    },
    {
      name: 'Covered photos',
      render: () => {
        const [dark, light, cutOut] = photos([5, 6, 1], ['Photo 1', 'Photo 2', 'Front'], 'sample tee');
        return (
          <div className="max-w-md">
            <Gallery sizes="28rem" photos={[{ ...dark, fit: 'cover' }, { ...light, fit: 'cover', focus: '50% 0%' }, cutOut]} />
          </div>
        );
      },
      static: STATIC_REASON,
    },
  ],
  staticLabel: 'Static ud-gallery',
  staticClasses: () => 'ud-gallery',
  measure: '.ud-gallery',
}) satisfies ComponentSpec;
