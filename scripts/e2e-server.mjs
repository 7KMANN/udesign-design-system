// The server the browser tests run against (playwright.config.ts starts it): the showcase built once,
// then served by `vite preview`. `npm run dev` stays the server for people.
//
// Why not the dev server: it compiles each module on the first request and serves every page as a few
// hundred separate module requests, all through one Node process, so with Playwright's parallel
// workers a page could take longer than a test's 30s wait to draw. It also watches the files: an edit
// to registry/ or showcase/ during a run pushed a hot update into every open page (Tailwind rebuilt
// the showcase CSS on any edit), and a half-saved file answered 500 until it was saved again. A build
// is compiled before the first test and does not change while the suite runs.
//
// What the build keeps from the dev server:
// - React's development build (NODE_ENV=development), so its warnings still reach the console checks;
// - no minifying, so the CSS is the dev server's CSS;
// - every page in showcase/*.html;
// - dist/, history/, proposals/ and Swiper's bundle served at the same addresses, by the same
//   middleware as the dev server (vite.config.ts serveRepoFiles). Links to them stay as written.
//
// The run reads one state of the repository: the build compiles the code as it is at the start, and
// dist/, history/ and proposals/ are copied then and served from the copy (UD_E2E_FILES), so an
// `npm run build` or an edit made while the suite runs reaches the next run, not this one.
//
// E2E_PORT sets the port (default 4173), so two runs on one machine do not clash; each port has its
// own folders under dist-e2e/.
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

process.env.NODE_ENV = "development"
const { build, preview } = await import("vite")

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const configFile = path.join(root, "vite.config.ts")
const port = Number(process.env.E2E_PORT || 4173)
const outDir = path.join(root, "dist-e2e", String(port))
const pages = fs.readdirSync(path.join(root, "showcase")).filter((file) => file.endsWith(".html"))

// Tags whose file the server reads at request time: tell Vite to leave them as written, as the dev
// server does, instead of bundling a copy of the tokens into the page.
const RUNTIME_URL = /<(link|script)(\s[^>]*?\b(?:href|src)="(?:\.\.)?\/(?:dist|history|proposals|vendor)\/)/g
const keepRuntimeUrls = {
  name: "e2e-keep-runtime-urls",
  transformIndexHtml: { order: "pre", handler: (html) => html.replace(RUNTIME_URL, "<$1 vite-ignore$2") },
}

const started = Date.now()
const files = path.join(root, "dist-e2e", `${port}-files`)
fs.rmSync(files, { recursive: true, force: true })
for (const folder of ["dist", "history", "proposals"]) fs.cpSync(path.join(root, folder), path.join(files, folder), { recursive: true })
process.env.UD_E2E_FILES = files

await build({
  configFile,
  logLevel: "warn",
  plugins: [keepRuntimeUrls],
  build: {
    outDir,
    emptyOutDir: true,
    minify: false,
    cssMinify: false,
    reportCompressedSize: false,
    rolldownOptions: { input: Object.fromEntries(pages.map((page) => [path.basename(page, ".html"), path.join(root, "showcase", page)])) },
  },
})
console.log(`e2e: copied dist, history and proposals, built ${pages.length} pages, in ${((Date.now() - started) / 1000).toFixed(1)}s`)

const server = await preview({
  configFile,
  build: { outDir },
  preview: { host: "127.0.0.1", port, strictPort: true, open: false },
})
server.printUrls()
