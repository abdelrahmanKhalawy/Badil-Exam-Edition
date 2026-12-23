import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  MATERIAL_ICONS,
  categoryOf,
  dateLabel,
  formatQty,
  money,
} from '../utils/formatters';
import { EmptyState, ErrorPanel, Loading, StatusBadge } from '../components/UiPrimitives';

/**
 * Purchase requests inbox/outbox allowing sellers to Accept or Reject incoming offers
 * and buyers to track the live status of requests they have sent.
 */
export default function RequestsPage({ onToast }) {
  const [scope, setScope] = useState('incoming');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      setItems((await api(`/mvp/requests?scope=${scope}`)) || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (request, decision) => {
    try {
      await api(`/mvp/requests/${request.id}/decision`, {
        method: 'PATCH',
        body: { decision },
      });
      onToast(`Request ${decision.toLowerCase()}.`);
      load();
    } catch (err) {
      onToast(err.message);
    }
  };

  return (
    <section className="page-content">
      <div className="section-heading">
        <div>
          <div className="eyebrow">PURCHASE ACTIVITY</div>
          <h2>Requests</h2>
          <p className="muted">
            Review offers from other factories and track the requests you have sent.
          </p>
        </div>
      </div>

      <div className="request-tabs">
        <button
          className={scope === 'incoming' ? 'active' : ''}
          onClick={() => setScope('incoming')}
        >
          Incoming requests
        </button>
        <button
          className={scope === 'outgoing' ? 'active' : ''}
          onClick={() => setScope('outgoing')}
        >
          Sent by me
        </button>
      </div>

      {error && <ErrorPanel message={error} onRetry={load} />}

      {loading ? (
        <Loading />
      ) : items.length === 0 ? (
        <EmptyState
          title={scope === 'incoming' ? 'No incoming requests' : 'No sent requests'}
          text={
            scope === 'incoming'
              ? 'When another factory requests your material, it will appear here.'
              : 'Requests you send from the marketplace will appear here.'
          }
        />
      ) : (
        <div className="request-list">
          {items.map((request) => (
            <RequestCard
              key={request.id}
              item={request}
              incoming={scope === 'incoming'}
              onDecision={decide}
            />
          ))}
        </div>
      )}
    </section>
  );
}

/** Single incoming or outgoing purchase request row with optional seller action buttons. */
function RequestCard({ item, incoming, onDecision }) {
  return (
    <article className="request-card">
      <div className="request-material-icon">
        {MATERIAL_ICONS[categoryOf(item.listingTitle)] || '♻️'}
      </div>

      <div className="request-main">
        <div className="request-topline">
          <strong>{item.listingTitle}</strong>
          <StatusBadge status={item.status} />
        </div>
        <p>
          {incoming ? `From ${item.buyerName}` : `To ${item.sellerName}`} ·{' '}
          {dateLabel(item.createdAt)}
        </p>

        {item.message && <blockquote>{item.message}</blockquote>}

        <div className="request-details">
          <span>
            <b>{formatQty(item.quantity)} kg</b> requested
          </span>
          <span>
            <b>{money(item.agreedPrice)}</b> offered
          </span>
          {item.isSampleRequest && <span className="sample-tag">Sample requested</span>}
        </div>
      </div>

      {incoming && item.status === 'Pending' && (
        <div className="request-actions">
          <button
            className="button button-quiet"
            onClick={() => onDecision(item, 'Rejected')}
          >
            Reject
          </button>
          <button
            className="button button-primary"
            onClick={() => onDecision(item, 'Accepted')}
          >
            Accept
          </button>
        </div>
      )}
    </article>
  );
}
