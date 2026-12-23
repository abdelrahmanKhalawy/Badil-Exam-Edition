import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import AuthScreen from './pages/AuthScreen';
import MarketplacePage from './pages/MarketplacePage';
import MyListingsPage from './pages/MyListingsPage';
import RequestsPage from './pages/RequestsPage';
import {
  clearSession,
  fullName,
  initials,
  readSession,
  saveSession,
} from './utils/formatters';

const PAGE_TITLES = {
  marketplace: 'Marketplace',
  listings: 'My listings',
  requests: 'Requests',
};

/**
 * Root application shell for Badil Exam Edition.
 * Manages JWT session state, active workspace view, and auto-dismissing toast feedback.
 */
export default function App() {
  const [session, setSession] = useState(readSession);
  const [page, setPage] = useState('marketplace');
  const [toast, setToast] = useState('');

  // Auto-dismiss transient toast notifications after 4 seconds.
  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleLogin = (data) => {
    setSession(saveSession(data));
  };

  const handleLogout = () => {
    clearSession();
    setSession(null);
    setPage('marketplace');
    setToast('');
  };

  if (!session) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  return (
    <div className="app-shell">
      <Sidebar page={page} setPage={setPage} user={session.user} onLogout={handleLogout} />

      <main className="main-area">
        <header className="topbar">
          <div>
            <div className="eyebrow">INDUSTRIAL SYMBIOSIS NETWORK</div>
            <h1>{PAGE_TITLES[page] || 'Marketplace'}</h1>
          </div>

          <div className="topbar-user">
            <div className="avatar">{initials(session.user)}</div>
            <div className="topbar-user-copy">
              <strong>{fullName(session.user)}</strong>
              <span>Factory account</span>
            </div>
          </div>
        </header>

        {toast && (
          <div className="toast" role="status">
            <span>{toast}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => setToast('')}
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        {page === 'marketplace' && <MarketplacePage onToast={setToast} />}
        {page === 'listings' && <MyListingsPage onToast={setToast} />}
        {page === 'requests' && <RequestsPage onToast={setToast} />}

        <footer className="footer">
          Badil · Turning industrial leftovers into useful resources
        </footer>
      </main>
    </div>
  );
}
