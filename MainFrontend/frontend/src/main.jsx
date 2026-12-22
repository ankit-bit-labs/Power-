import { createRoot } from 'react-dom/client';
import App from './App.jsx';

// Shared styles first; module dashboards import their own scoped CSS when they
// mount. Responsive overrides come last so they win at each breakpoint.
import './styles/variables.css';
import './styles/global.css';
import './styles/pages.css';
import './styles/embedded.css';
import './styles/responsive.css';

createRoot(document.getElementById('root')).render(<App />);
