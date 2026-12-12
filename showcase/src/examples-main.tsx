import React from 'react';
import ReactDOM from 'react-dom/client';
import { OperationsQueue } from '../../examples/operations-queue';
import { PresentationOrder } from '../../examples/presentation-order';
import './index.css';
import { fontsLoaded } from './fonts-loaded';

const Screen = document.documentElement.dataset.design === 'operations' ? OperationsQueue : PresentationOrder;

// Render once the local fonts have loaded, so every measurement is taken in Geist.
fontsLoaded().then(() =>
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <Screen />
    </React.StrictMode>,
  ),
);
