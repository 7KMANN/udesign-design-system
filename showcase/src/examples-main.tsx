import React from 'react';
import ReactDOM from 'react-dom/client';
import { AppearanceSettings } from '../../examples/appearance-settings';
import { OperationsQueue } from '../../examples/operations-queue';
import { PresentationOrder } from '../../examples/presentation-order';
import './index.css';
import { fontsLoaded } from './fonts-loaded';

// The Appearance section is a part of a settings page, not a whole screen: it gets the page's padding
// and the page's own heading, as a product's settings page gives it. Presentation reads no density,
// so a presentation product leaves the Densité choice out (D-70, Δ-100). The operations product here
// opens its production table compact until the person chooses (D-11 amended), so it names it.
const Appearance = () => (
  <main className="grid gap-6 p-[var(--surface-padding,1rem)]">
    <h1 className="ud-h1">Réglages</h1>
    <AppearanceSettings density={document.documentElement.dataset.design === 'operations'} compactScreens="le tableau de production" />
  </main>
);
const Screen =
  new URLSearchParams(location.search).get('screen') === 'appearance'
    ? Appearance
    : document.documentElement.dataset.design === 'operations'
      ? OperationsQueue
      : PresentationOrder;

// Render once the local fonts have loaded, so every measurement is taken in Geist.
fontsLoaded().then(() =>
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <Screen />
    </React.StrictMode>,
  ),
);
