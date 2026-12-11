import { useEffect, useState } from 'react';
import { Analytics } from './pages/Analytics';
import { Dashboard } from './pages/Dashboard';
import { KitchenSink } from './pages/KitchenSink';
import { Login } from './pages/Login';
import { Print } from './pages/Print';
import { TaskTool } from './pages/TaskTool';
import { OpsFloor } from './pages/ops/OpsFloor';
import { OpsQueue } from './pages/ops/OpsQueue';
import { OpsRecord } from './pages/ops/OpsRecord';
import { OpsTable } from './pages/ops/OpsTable';

type Page =
  | 'system'
  | 'login'
  | 'dashboard'
  | 'analytics'
  | 'task'
  | 'print'
  | 'ops-queue'
  | 'ops-record'
  | 'ops-table'
  | 'ops-floor';

// Real operations screens (ECH-527): they live in the operations profile.
const OPERATIONS_PAGES: Page[] = ['task', 'ops-queue', 'ops-record', 'ops-table', 'ops-floor'];
type Viewport = 'desktop' | 'tablet' | 'mobile';
type Design = 'presentation' | 'operations';
type Theme = 'light' | 'dark';

declare global {
  interface Window {
    UD_VERSIONS?: string[];
  }
}

const VIEWPORT_WIDTHS: Record<Viewport, string> = {
  desktop: '1200px',
  tablet: '768px',
  mobile: '375px',
};

const getInitialViewport = (): Viewport => {
  if (window.innerWidth <= 480) return 'mobile';
  if (window.innerWidth <= 900) return 'tablet';
  return 'desktop';
};

export default function App() {
  const [activePage, setActivePage] = useState<Page>('system');
  const [viewport, setViewport] = useState<Viewport>(getInitialViewport);
  const [versions, setVersions] = useState<string[]>([]);
  const [selectedVersionPath, setSelectedVersionPath] = useState('../dist/tokens.css');
  const [design, setDesign] = useState<Design>('presentation');
  const [theme, setTheme] = useState<Theme>('light');

  // v1.x snapshots only know the pre-D-07 names, so a comparison must speak their language.
  const legacyTokens = selectedVersionPath.includes('/history/v1.');

  useEffect(() => {
    // design-ok: a documentation surface that shows both profiles (AGENTS.md rule 6).
    document.documentElement.dataset.design = legacyTokens
      ? { presentation: 'brand', operations: 'functional' }[design]
      : design;
    document.documentElement.dataset.theme = theme;
    // Pinned "on", not a showcase control: the showcase's job is to
    // demonstrate the gamification layer, so it always declares the
    // attribute the way a real consuming app would - see DESIGN.md
    // "data-game". This is not a toggle (ADR-0001 bans that).
    document.documentElement.dataset.game = 'on';
  }, [design, theme, legacyTokens]);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'versions.js';
    script.onload = () => setVersions(window.UD_VERSIONS ?? []);
    script.onerror = () => console.warn('Failed to load versions.js');
    document.head.appendChild(script);
    return () => script.remove();
  }, []);

  const handleVersionChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const path = event.target.value;
    setSelectedVersionPath(path);
    const stylesheet = document.getElementById('tokens-link') as HTMLLinkElement | null;
    if (stylesheet) stylesheet.href = path;
  };

  return (
    <div className="showcase-shell">
      <header className="showcase-toolbar">
        <div className="showcase-lockup">
          <span className="showcase-mark" aria-hidden="true">U</span>
          <span>
            <strong>UDesign</strong>
            <small>Semantic system preview</small>
          </span>
        </div>

        <div className="showcase-controls" aria-label="Preview controls">
          <button
            type="button"
            className="showcase-toggle"
            data-testid="profile-toggle"
            aria-label={`Switch to ${design === 'presentation' ? 'operations' : 'presentation'} profile`}
            onClick={() => setDesign(design === 'presentation' ? 'operations' : 'presentation')}
          >
            <span>Profile</span>
            <strong>{design === 'presentation' ? 'Presentation' : 'Operations'}</strong>
          </button>

          <button
            type="button"
            className="showcase-toggle"
            data-testid="theme-toggle"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          >
            <span>Theme</span>
            <strong>{theme === 'light' ? 'Light' : 'Dark'}</strong>
          </button>

          <label className="showcase-field">
            <span>Page</span>
            <select
              value={activePage}
              onChange={(event) => {
                const next = event.target.value as Page;
                setActivePage(next);
                // The task tool scenario (D-65) and the operations screens live
                // inside the operations profile.
                if (OPERATIONS_PAGES.includes(next)) setDesign('operations');
              }}
            >
              <option value="system">System matrix</option>
              <option value="login">Form and focus</option>
              <option value="dashboard">Metrics and collection</option>
              <option value="analytics">Charts and entities</option>
              <option value="task">Task tool</option>
              <option value="print">Print</option>
              <optgroup label="Operations screens">
                <option value="ops-queue">Job queue and peek</option>
                <option value="ops-record">Project record</option>
                <option value="ops-table">Table and density</option>
                <option value="ops-floor">Shop floor, press screen</option>
              </optgroup>
            </select>
          </label>

          <label className="showcase-field">
            <span>Viewport</span>
            <select value={viewport} onChange={(event) => setViewport(event.target.value as Viewport)}>
              <option value="desktop">Desktop, 1200px</option>
              <option value="tablet">Tablet, 768px</option>
              <option value="mobile">Mobile, 375px</option>
            </select>
          </label>

          <label className="showcase-field">
            <span>Tokens</span>
            <select value={selectedVersionPath} onChange={handleVersionChange}>
              <option value="../dist/tokens.css">Current worktree</option>
              {versions.map((version) => (
                <option key={version} value={`../history/${version}/tokens.css`}>{version}</option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <main className="showcase-workspace">
        <p className="showcase-context" aria-live="polite">
          {design} profile, {theme} theme, {VIEWPORT_WIDTHS[viewport]} preview,{' '}
          {legacyTokens ? selectedVersionPath.split('/')[2] : 'current'} tokens
        </p>
        <div
          className="showcase-preview"
          data-preview-viewport={viewport}
          style={{ maxInlineSize: VIEWPORT_WIDTHS[viewport] }}
        >
          {activePage === 'system' && <KitchenSink />}
          {activePage === 'login' && <Login />}
          {activePage === 'dashboard' && <Dashboard />}
          {activePage === 'analytics' && <Analytics />}
          {activePage === 'task' && <TaskTool />}
          {activePage === 'print' && <Print />}
          {activePage === 'ops-queue' && <OpsQueue />}
          {activePage === 'ops-record' && <OpsRecord />}
          {activePage === 'ops-table' && <OpsTable />}
          {activePage === 'ops-floor' && <OpsFloor />}
        </div>
      </main>
    </div>
  );
}
