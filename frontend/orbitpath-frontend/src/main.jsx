import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import App from './App.jsx';

// Register Service Worker for PWA application shell offline caching
registerSW({
  immediate: true,
  onNeedRefresh() {
    console.info('[PWA] New update available, refreshing cache...');
  },
  onOfflineReady() {
    console.info('[PWA] Application shell cached and ready for offline use.');
  }
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
