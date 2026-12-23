import { useEffect } from 'react';

/**
 * Reusable accessible modal dialog with Escape-key and backdrop-click dismissal.
 */
export function Modal({ children, onClose, wide = false }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true">
        {children}
        <button className="modal-close" onClick={onClose} aria-label="Close dialog">
          ×
        </button>
      </div>
    </div>
  );
}

/**
 * Unified form input wrapper supporting text/number/email/password inputs, textareas, and selects.
 */
export function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder = '',
  required = false,
  min,
  max,
  step,
  as = 'input',
  options = [],
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {as === 'textarea' ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          rows="4"
        />
      ) : as === 'select' ? (
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          min={min}
          max={max}
          step={step}
        />
      )}
    </label>
  );
}

/** Numeric metric card displayed at the top of the My Listings inventory view. */
export function Summary({ label, value, icon }) {
  return (
    <div className="summary-card">
      <span className="summary-icon">{icon}</span>
      <div>
        <strong>{value}</strong>
        <small>{label}</small>
      </div>
    </div>
  );
}

/** Colored pill badge displaying a request's Pending / Accepted / Rejected state. */
export function StatusBadge({ status }) {
  return <span className={`status-badge status-${String(status).toLowerCase()}`}>{status}</span>;
}

/** Centered loading spinner while API requests are in flight. */
export function Loading() {
  return (
    <div className="loading-state">
      <span className="spinner" />
      <span>Loading marketplace data…</span>
    </div>
  );
}

/** Inline error banner with an optional Retry button. */
export function ErrorPanel({ message, onRetry }) {
  return (
    <div className="error-panel">
      <span>⚠</span>
      <div>
        <strong>Something went wrong</strong>
        <p>{message}</p>
      </div>
      {onRetry && <button onClick={onRetry}>Retry</button>}
    </div>
  );
}

/** Empty-state placeholder when a list has no matching records. */
export function EmptyState({ title, text, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">◇</div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
