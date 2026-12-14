// Builds dist/ud-static.js (wave 2, W2-25, D-83): the static parts' script modules (js/static/*.ts)
// and the cores they share with the React registry, as one readable IIFE for pages without a build.
// The build-gallery.mjs model: a Vite library build, minify off, es2019, a banner from the source's
// opening comment. An optional argument writes the file elsewhere (tests/static-build.test.mjs builds
// into a temporary folder and compares).
//
// It also builds dist/ud-static.min.js, the same code minified, with its source map
// (dist/ud-static.min.js.map), for a page that wants the smaller file. The readable file stays the
// reference: it carries the documentation, and the minified one exposes the same udStatic. The map
// names its sources from the repository root (js/static/index.ts) and holds their text, so it reads
// the same wherever a page copies it and wherever it is built.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const entry = path.join(root, 'js/static/index.ts');
const outDir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(root, 'dist');
const header = fs.readFileSync(entry, 'utf8').replace(/\r\n/g, '\n').match(/^\/\*[\s\S]*?\*\//)[0];
const banner = `${header}\n/* Built from js/static/*.ts and registry/new-york/ui/choice-group-core.ts, undo-core.ts and copy-core.ts by npm run build. Do not edit. */`;
const minBanner =
  '/* UDesign static parts, minified: the same code and the same window.udStatic as ud-static.js, whose opening comment documents it. Source map: ud-static.min.js.map. Built by npm run build. Do not edit. */';

/** One IIFE build of the entry: readable, or minified with its source map. */
const buildOne = ({ fileName, minify, sourcemap, text }) =>
  build({
    configFile: false,
    root,
    publicDir: false,
    logLevel: 'warn',
    build: {
      outDir,
      emptyOutDir: false,
      minify,
      sourcemap,
      target: 'es2019',
      lib: { entry, formats: ['iife'], name: 'udStatic', fileName: () => fileName },
      rolldownOptions: {
        output: {
          // The minifier drops comments, so the minified file's banner is added after it.
          ...(minify ? { postBanner: text } : { banner: text }),
          // A source's path from the repository root, not from the output folder, so the map is the
          // same bytes wherever it is built.
          sourcemapPathTransform: (source, mapPath) =>
            path.relative(root, path.resolve(path.dirname(mapPath), source)).split(path.sep).join('/'),
        },
      },
    },
  });

await buildOne({ fileName: 'ud-static.js', minify: false, sourcemap: false, text: banner });
await buildOne({ fileName: 'ud-static.min.js', minify: true, sourcemap: true, text: minBanner });
