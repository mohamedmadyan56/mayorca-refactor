import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

window.onerror = (msg) => console.error('[Global]', msg);
window.onunhandledrejection = (e) => console.error('[Global] Unhandled:', e.reason);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
