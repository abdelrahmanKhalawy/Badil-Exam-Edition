import {
  MATERIAL_ICONS,
  categoryOf,
  dateLabel,
  formatQty,
  initials,
  money,
} from '../utils/formatters';

/**
 * Material listing card shared between the Marketplace browse grid and My Listings management grid.
 * When `mine` is true, renders Edit/Delete buttons instead of the view-details arrow.
 */
export default function ListingCard({ item, onClick, mine = false, onEdit, onDelete }) {
  const category = categoryOf(item.materialType);
  const sellerParts = (item.sellerName || '').split(' ');

  return (
    <article className="listing-card">
      <button
        className={`listing-art art-${category.toLowerCase()}`}
        onClick={onClick}
        aria-label={`View ${item.materialType}`}
      >
        <span className="art-index">BADIL / MATERIAL</span>
        <span className="art-symbol">{MATERIAL_ICONS[category] || '♻️'}</span>
        <span className="art-category">{category.toUpperCase()}</span>
      </button>

      <div className="listing-card-body">
        <div className="listing-card-meta">
          <span className="category-tag">{category}</span>
          <span className="status-dot">
            <i /> {item.status}
          </span>
        </div>

        <button className="listing-title" onClick={onClick}>
          {item.materialType}
        </button>
        <p className="listing-description">{item.description}</p>

        <div className="listing-specs">
          <div>
            <span>AVAILABLE</span>
            <strong>{formatQty(item.quantity)} kg</strong>
          </div>
          <div>
            <span>ASKING PRICE</span>
            <strong>
              {money(item.suggestedPrice)} <small>/ kg</small>
            </strong>
          </div>
        </div>

        <div className="listing-card-footer">
          <div className="seller-meta">
            <div className="seller-avatar">
              {initials({
                firstName: sellerParts[0],
                lastName: sellerParts.slice(1).join(' '),
              })}
            </div>
            <div>
              <strong>{item.sellerName || 'Factory member'}</strong>
              <span>Listed {dateLabel(item.createdAt)}</span>
            </div>
          </div>

          {mine ? (
            <div className="card-actions">
              <button onClick={onEdit} title="Edit listing" aria-label="Edit listing">
                ✎
              </button>
              <button onClick={onDelete} title="Delete listing" aria-label="Delete listing">
                ⌫
              </button>
            </div>
          ) : (
            <button className="round-arrow" onClick={onClick} aria-label="View listing details">
              ↗
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
