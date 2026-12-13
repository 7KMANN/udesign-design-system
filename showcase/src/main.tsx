import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { Toaster } from '@/components/ui/toaster';
// Swiper's own stylesheet, beside the tokens, for the registry Gallery.
import 'swiper/css/bundle';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
    {/* W2-19: the one Toaster of the app, mounted once at its root. */}
    <Toaster />
  </React.StrictMode>,
);
