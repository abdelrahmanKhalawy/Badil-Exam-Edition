import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { CATEGORIES } from '../utils/formatters';
import ListingCard from '../components/ListingCard';
import { ListingDetailsModal, RequestModal } from '../components/ListingModals';
import { EmptyState, ErrorPanel, Loading } from '../components/UiPrimitives';

/**
 * Marketplace browse view: lists available materials from all factories with live search,
 * category filtering, detail preview, and purchase request submission.
 */
export default function MarketplacePage({ onToast }) {
  const [listings, setListings] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [requesting, setRequesting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);

      const query = params.toString();
      const data = await api(query ? `/mvp/listings?${query}` : '/mvp/listings');
      setListings(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRequestComplete = () => {
    setRequesting(null);
    setSelected(null);
    onToast('Purchase request sent successfully.');
  };

  return (
    <section className="page-content">
      {/* Hero banner */}
      <div className="welcome-banner">
        <div>
          <div className="banner-kicker">THE RESOURCE MARKET</div>
          <h2>
            Give materials a <em>second life.</em>
          </h2>
          <p>Discover industrial by-products available from factories across the network.</p>
        </div>
        <div className="banner-orbit" aria-hidden="true">
          <div className="orbit-ring ring-one" />
          <div className="orbit-ring ring-two" />
          <div className="orbit-core">↗</div>
          <span className="orbit-dot dot-a" />
          <span className="orbit-dot dot-b" />
        </div>
      </div>

      {/* Section header & search toolbar */}
      <div className="section-heading">
        <div>
          <div className="eyebrow">AVAILABLE MATERIALS</div>
          <h2>Explore the marketplace</h2>
        </div>
        <span className="result-count">{listings.length} listings</span>
      </div>

      <div className="toolbar">
        <div className="search-wrap">
          <span>⌕</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search materials or descriptions…"
          />
        </div>
        <div className="category-select">
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <ErrorPanel message={error} onRetry={load} />}

      {loading ? (
        <Loading />
      ) : listings.length === 0 ? (
        <EmptyState
          title="No materials found"
          text="Try another search, or check back later for new listings."
        />
      ) : (
        <div className="listing-grid">
          {listings.map((item) => (
            <ListingCard key={item.id} item={item} onClick={() => setSelected(item)} />
          ))}
        </div>
      )}

      {selected && (
        <ListingDetailsModal
          item={selected}
          onClose={() => setSelected(null)}
          onRequest={() => setRequesting(selected)}
        />
      )}

      {requesting && (
        <RequestModal
          listing={requesting}
          onClose={() => setRequesting(null)}
          onComplete={handleRequestComplete}
        />
      )}
    </section>
  );
}
