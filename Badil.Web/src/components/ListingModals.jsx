import { useState } from 'react';
import { api } from '../services/api';
import {
  CATEGORIES,
  MATERIAL_ICONS,
  categoryOf,
  formatQty,
  money,
} from '../utils/formatters';
import { Field, Modal } from './UiPrimitives';

/**
 * Full-width modal displaying a material listing's description, quantity, asking price,
 * and the primary action to open the purchase request form.
 */
export function ListingDetailsModal({ item, onClose, onRequest }) {
  const category = categoryOf(item.materialType);

  return (
    <Modal onClose={onClose} wide>
      <div className="detail-layout">
        <div className={`detail-art art-${category.toLowerCase()}`}>
          <span className="art-index">BADIL / MATERIAL</span>
          <span className="art-symbol">{MATERIAL_ICONS[category] || '♻️'}</span>
          <span className="art-category">{category.toUpperCase()}</span>
        </div>

        <div className="detail-copy">
          <div className="eyebrow">MATERIAL LISTING</div>
          <h2>{item.materialType}</h2>
          <div className="seller-line">
            Offered by <strong>{item.sellerName}</strong>
          </div>
          <p>{item.description}</p>

          <div className="detail-stats">
            <div>
              <span>AVAILABLE</span>
              <strong>{formatQty(item.quantity)} kg</strong>
            </div>
            <div>
              <span>PRICE / KG</span>
              <strong>{money(item.suggestedPrice)}</strong>
            </div>
          </div>

          <button className="button button-primary button-full" onClick={onRequest}>
            Send purchase request ↗
          </button>
          <p className="tiny-note">
            Your request is sent to the seller for review. No payment is processed in this exam MVP.
          </p>
        </div>
      </div>
    </Modal>
  );
}

/**
 * Create / Edit form modal for a factory's material listings.
 * Preserves custom material names (such as seeded listings) when editing.
 */
export function ListingFormModal({ item, onClose, onComplete }) {
  const [form, setForm] = useState({
    materialType: item?.materialType || 'Plastic',
    quantity: item?.quantity ?? '',
    suggestedPrice: item?.suggestedPrice ?? '',
    description: item?.description || '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const baseCategories = CATEGORIES.filter((category) => category !== 'All');
  const categoryOptions =
    item?.materialType && !CATEGORIES.includes(item.materialType)
      ? [item.materialType, ...baseCategories]
      : baseCategories;

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');

    const body = {
      materialType: form.materialType,
      quantity: Number(form.quantity),
      suggestedPrice: Number(form.suggestedPrice),
      description: form.description,
    };

    try {
      if (item) {
        await api(`/mvp/listings/${item.id}`, { method: 'PUT', body });
        onComplete('Listing updated.');
      } else {
        await api('/mvp/listings', { method: 'POST', body });
        onComplete('Listing published to the marketplace.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal onClose={onClose}>
      <div className="modal-heading">
        <div className="eyebrow">{item ? 'EDIT MATERIAL' : 'NEW MATERIAL'}</div>
        <h2>{item ? 'Update your listing' : 'Add a listing'}</h2>
        <p className="muted">Share accurate details so other factories know what is available.</p>
      </div>

      <form onSubmit={submit} className="stack-form">
        <Field
          label="Material category"
          as="select"
          value={form.materialType}
          onChange={(value) => update('materialType', value)}
          options={categoryOptions}
        />

        <div className="form-grid two">
          <Field
            label="Available quantity (kg)"
            type="number"
            min="0.01"
            step="0.01"
            value={form.quantity}
            onChange={(value) => update('quantity', value)}
            required
          />
          <Field
            label="Suggested price (EGP / kg)"
            type="number"
            min="0"
            step="0.01"
            value={form.suggestedPrice}
            onChange={(value) => update('suggestedPrice', value)}
            required
          />
        </div>

        <Field
          label="Description"
          as="textarea"
          value={form.description}
          onChange={(value) => update('description', value)}
          placeholder="Describe the material quality, condition, and possible use…"
          required
        />

        <div className="form-note">
          Listings are published as available. You can update the quantity or details later.
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="modal-actions">
          <button type="button" className="button button-quiet" onClick={onClose}>
            Cancel
          </button>
          <button className="button button-primary" disabled={busy}>
            {busy ? 'Saving…' : item ? 'Save changes' : 'Publish listing'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Modal form allowing a buyer factory to submit a purchase offer for a marketplace listing.
 */
export function RequestModal({ listing, onClose, onComplete }) {
  const [form, setForm] = useState({
    quantity: '',
    agreedPrice: '',
    message: '',
    isSampleRequest: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');

    try {
      await api('/mvp/requests', {
        method: 'POST',
        body: {
          listingId: listing.id,
          quantity: Number(form.quantity),
          agreedPrice: Number(form.agreedPrice),
          message: form.message,
          isSampleRequest: form.isSampleRequest,
        },
      });
      onComplete();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal onClose={onClose}>
      <div className="modal-heading">
        <div className="eyebrow">CONTACT THE SELLER</div>
        <h2>Request {listing.materialType}</h2>
        <p className="muted">
          Available: {formatQty(listing.quantity)} kg · {money(listing.suggestedPrice)} / kg
        </p>
      </div>

      <form onSubmit={submit} className="stack-form">
        <div className="form-grid two">
          <Field
            label="Requested quantity (kg)"
            type="number"
            min="0.01"
            max={listing.quantity}
            step="0.01"
            value={form.quantity}
            onChange={(value) => update('quantity', value)}
            required
          />
          <Field
            label="Your total offer (EGP)"
            type="number"
            min="0"
            step="0.01"
            value={form.agreedPrice}
            onChange={(value) => update('agreedPrice', value)}
            required
          />
        </div>

        <Field
          label="Message to seller (optional)"
          as="textarea"
          value={form.message}
          onChange={(value) => update('message', value)}
          placeholder="Tell the seller what you plan to use this material for…"
        />

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={form.isSampleRequest}
            onChange={(e) => update('isSampleRequest', e.target.checked)}
          />
          <span>I'm requesting a small sample first</span>
        </label>

        {error && <div className="form-error">{error}</div>}

        <div className="modal-actions">
          <button type="button" className="button button-quiet" onClick={onClose}>
            Cancel
          </button>
          <button className="button button-primary" disabled={busy}>
            {busy ? 'Sending…' : 'Send request ↗'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
