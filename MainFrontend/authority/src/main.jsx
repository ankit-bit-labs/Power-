import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Detect Google Maps Platform quota / auth failures at runtime and notify the app UI.
(function registerGoogleMapsQuotaGuard() {
  if (typeof window === 'undefined') return;
  let dispatched = false;
  const emitQuotaExceeded = () => {
    if (dispatched) return;
    dispatched = true;
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };

  const prevAuthFailure = window.gm_authFailure;
  window.gm_authFailure = () => {
    emitQuotaExceeded();
    if (typeof prevAuthFailure === 'function') {
      prevAuthFailure();
    }
  };

  const origConsoleError = console.error.bind(console);
  console.error = (...args) => {
    try {
      const text = args
        .map((item) => (typeof item === 'string' ? item : item?.message || String(item || '')))
        .join(' ');
      if (/OverQuotaMapError|QuotaExceededError|OVER_QUERY_LIMIT/i.test(text)) {
        emitQuotaExceeded();
      }
    } catch {
      // Ignore inspection errors
    }
    origConsoleError(...args);
  };
})();

createRoot(document.getElementById('root')).render(<App />);

