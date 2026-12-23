import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import ListingCard from '../components/ListingCard';
import { ListingFormModal } from '../components/ListingModals';
import { EmptyState, ErrorPanel, Loading, Summary } from '../components/UiPrimitives';

/**
 * Seller inventory dashboard for creating, updating, and deleting the signed-in factory's listings.
 */
export default function MyListingsPage({ onToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      setItems((await api('/mvp/listings/mine')) || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (item) => {
    if (!window.confirm(`Delete ${item.materialType}?`)) return;

    try {
      await api(`/mvp/listings/${item.id}`, { method: 'DELETE' });
      onToast('Listing deleted.');
      load();
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleFormComplete = (message) => {
    setShowForm(false);
    setEditing(null);
    onToast(message);
    load();
  };

  return (
    <section className="page-content">
      <div className="section-heading page-heading-row">
        <div>
          <div className="eyebrow">YOUR INVENTORY</div>
          <h2>Manage your listings</h2>
          <p className="muted">Keep your available materials up to date.</p>
        </div>
        <button
          className="button button-primary"
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
        >
          ＋ Add a listing
        </button>
      </div>

      {/* Inventory summary metrics */}
      <div className="summary-strip">
        <Summary label="Total listings" value={items.length} icon="▤" />
        <Summary
          label="Available"
          value={items.filter((x) => x.status === 'Available').length}
          icon="◉"
        />
        <Summary
          label="Sold out"
          value={items.filter((x) => x.status === 'Sold').length}
          icon="✓"
        />
      </div>

      {error && <ErrorPanel message={error} onRetry={load} />}

      {loading ? (
        <Loading />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your inventory is empty"
          text="Create your first material listing and make it available to other factories."
          action={
            <button className="button button-primary" onClick={() => setShowForm(true)}>
              ＋ Create first listing
            </button>
          }
        />
      ) : (
        <div className="listing-grid">
          {items.map((item) => (
            <ListingCard
              key={item.id}
              item={item}
              mine
              onClick={() => {
                setEditing(item);
                setShowForm(true);
              }}
              onEdit={() => {
                setEditing(item);
                setShowForm(true);
              }}
              onDelete={() => remove(item)}
            />
          ))}
        </div>
      )}

      {showForm && (
        <ListingFormModal
          item={editing}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onComplete={handleFormComplete}
        />
      )}
    </section>
  );
}
