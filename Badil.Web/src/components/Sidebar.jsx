import { fullName, initials } from '../utils/formatters';

/**
 * Left navigation sidebar with workspace tabs, signed-in factory summary, and sign-out action.
 */
export default function Sidebar({ page, setPage, user, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="brand-lockup">
        <div className="brand-mark">B</div>
        <div>
          <strong>badil</strong>
          <span>بديل · INDUSTRIAL EXCHANGE</span>
        </div>
      </div>

      <div className="side-section-label">WORKSPACE</div>

      <nav className="side-nav">
        <button
          className={page === 'marketplace' ? 'nav-item active' : 'nav-item'}
          onClick={() => setPage('marketplace')}
        >
          <span>▦</span> Marketplace
        </button>
        <button
          className={page === 'listings' ? 'nav-item active' : 'nav-item'}
          onClick={() => setPage('listings')}
        >
          <span>◫</span> My listings
        </button>
        <button
          className={page === 'requests' ? 'nav-item active' : 'nav-item'}
          onClick={() => setPage('requests')}
        >
          <span>⇄</span> Requests
        </button>
      </nav>

      <div className="sidebar-bottom">
        <div className="side-user-card">
          <div className="avatar avatar-small">{initials(user)}</div>
          <div className="side-user-copy">
            <strong>{fullName(user)}</strong>
            <span>{user.email}</span>
          </div>
        </div>

        <button className="logout-button" onClick={onLogout}>
          ↪ <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
