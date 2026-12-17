import { defineConfig, type Connect } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import fs from 'fs';
import { approvalsMiddleware } from './showcase/src/approvals/server';
import { projectsMiddleware, projectsOptionsFromEnv } from './showcase/src/projects/server';

const CONTENT_TYPES: Record<string, string> = {
  '.css': 'text/css',
  '.json': 'application/json',
  '.md': 'text/markdown; charset=utf-8',
};

// Where dist/, history/ and proposals/ are read from: the repository, or under the browser tests the
// copy scripts/e2e-server.mjs takes when a run starts, so a build or an edit during the run cannot
// change what the suite reads.
const filesRoot = process.env.UD_E2E_FILES || __dirname;

// Proposal overlays (proposals/<slug>/tokens.css) and their index, read by the showcase's Proposal
// picker. A proposal that is not written yet answers 404, so its <link> fails soft instead of
// receiving the page's HTML. The path stays inside proposals/.
function serveProposal(urlPath: string, res: import('http').ServerResponse): boolean {
  const root = path.resolve(filesRoot, 'proposals');
  let relative: string;
  try {
    relative = decodeURIComponent(urlPath.slice('/proposals/'.length));
  } catch {
    return false;
  }
  const filePath = path.resolve(root, relative);
  if (!filePath.startsWith(root + path.sep)) return false;
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Not written yet');
    return true;
  }
  res.setHeader('Content-Type', CONTENT_TYPES[path.extname(filePath)] ?? 'application/octet-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.end(fs.readFileSync(filePath));
  return true;
}

// Repository files the showcase pages ask for at runtime, read from disk on every request: the tokens
// in dist/, release snapshots in history/, proposals, and Swiper's bundle. The dev server and
// `vite preview` both use it; the browser tests serve a build through preview (scripts/e2e-server.mjs).
const serveRepoFiles: Connect.NextHandleFunction = (req, res, next) => {
  // Remove query params (like cache busters) for file path mapping
  const urlPath = req.url ? req.url.split('?')[0] : '';

  if (urlPath.startsWith('/dist/')) {
    const filePath = path.resolve(filesRoot, 'dist', urlPath.slice(6));
    if (fs.existsSync(filePath)) {
      res.setHeader('Content-Type', filePath.endsWith('.js') ? 'text/javascript' : 'text/css');
      res.end(fs.readFileSync(filePath));
      return;
    }
  }
  // Swiper's bundle, as a page without a build vendors it (showcase/static-gallery.html).
  if (urlPath.startsWith('/vendor/swiper/')) {
    const filePath = path.resolve(__dirname, 'node_modules/swiper', path.basename(urlPath));
    if (fs.existsSync(filePath)) {
      res.setHeader('Content-Type', filePath.endsWith('.js') ? 'text/javascript' : 'text/css');
      res.end(fs.readFileSync(filePath));
      return;
    }
  }
  if (urlPath.startsWith('/history/')) {
    const filePath = path.resolve(filesRoot, 'history', urlPath.slice(9));
    if (fs.existsSync(filePath)) {
      res.setHeader('Content-Type', 'text/css');
      res.end(fs.readFileSync(filePath));
      return;
    }
  }
  if (urlPath.startsWith('/proposals/') && serveProposal(urlPath, res)) return;
  next();
};

// The approval tool (ECH-527, approvals/README.md): its sets, answers and pictures under /approvals/.
// The sets are always the repository's approvals/. The dev server saves answers there, or in
// UD_APPROVALS_DIR when set; `vite preview` saves only in UD_APPROVALS_DIR and refuses otherwise.
const approvalsDir = path.resolve(__dirname, 'approvals');
const approvalsEnv = () => process.env.UD_APPROVALS_DIR;

// The projects gallery (ECH-580, projects/README.md): the manifests in projects/ and the screenshots
// from UD_PROJECTS_SHOTS_DIR (C:/Users/Kaleb/WEBDEV/_review by default), outside the repository.
const projects = projectsOptionsFromEnv(__dirname);

export default defineConfig({
  resolve: {
    alias: {
      '@/components/ui': path.resolve(__dirname, 'registry/new-york/ui'),
      '@/lib/utils': path.resolve(__dirname, 'registry/test-support/utils.ts'),
    },
  },
  plugins: [
    react(),
    // Tailwind 4 compiles the showcase CSS, as the products compile the registry. Its sources and theme
    // are in showcase/src/index.css; there is no tailwind.config.js and no PostCSS config.
    tailwindcss(),
    {
      name: 'serve-tokens',
      configureServer(server) {
        server.middlewares.use(serveRepoFiles);
        server.middlewares.use(approvalsMiddleware({ setsDir: approvalsDir, mode: 'dev', answersDirEnv: approvalsEnv }));
        server.middlewares.use(projectsMiddleware(projects));
      },
      configurePreviewServer(server) {
        server.middlewares.use(serveRepoFiles);
        server.middlewares.use(approvalsMiddleware({ setsDir: approvalsDir, mode: 'preview', answersDirEnv: approvalsEnv }));
        server.middlewares.use(projectsMiddleware(projects));
      },
    }
  ],
  root: path.resolve(__dirname, 'showcase'),
  // Swiper is only reached from pages Vite does not scan at start (fixtures.html): bundle it up
  // front, so its first request does not re-optimize and reload the page under a test.
  optimizeDeps: { include: ['swiper', 'swiper/modules'] },
  build: {
    outDir: path.resolve(__dirname, 'dist-showcase'),
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    fs: {
      allow: ['..']
    }
  }
});
