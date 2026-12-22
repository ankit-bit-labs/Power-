import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { NotificationProvider } from './context/NotificationContext.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

/**
 * Unified Power Monitor frontend entry tree:
 * BrowserRouter → AuthProvider (unified demo session) → NotificationProvider
 * (toasts + inbox) → AppRoutes (protected role-based workspaces).
 */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppRoutes />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
