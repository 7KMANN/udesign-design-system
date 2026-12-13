// Builds dist/ud-static.js (wave 2, W2-25, D-83): the static parts' script modules (js/static/*.ts)
// and the cores they share with the React registry, as one readable IIFE for pages without a build.
// The build-gallery.mjs model: a Vite library build, minify off, es2019, a banner from the source's
// opening comment. An optional argument writes the file elsewhere (tests/static-build.test.mjs builds
// into a temporary folder and compares).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const entry = path.join(root, 'js/static/index.ts');
const outDir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(root, 'dist');
const header = fs.readFileSync(entry, 'utf8').replace(/\r\n/g, '\n').match(/^\/\*[\s\S]*?\*\//)[0];
const banner = `${header}\n/* Built from js/static/*.ts and registry/new-york/ui/choice-group-core.ts, undo-core.ts and copy-core.ts by npm run build. Do not edit. */`;

await build({
  configFile: false,
  root,
  publicDir: false,
  logLevel: 'warn',
  build: {
    outDir,
    emptyOutDir: false,
    minify: false,
    target: 'es2019',
    lib: { entry, formats: ['iife'], name: 'udStatic', fileName: () => 'ud-static.js' },
    rolldownOptions: { output: { banner } },
  },
});
