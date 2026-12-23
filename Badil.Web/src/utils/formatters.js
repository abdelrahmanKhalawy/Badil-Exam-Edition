/**
 * Shared marketplace constants, display formatters, and localStorage session helpers.
 */

export const CATEGORIES = [
  'All',
  'Plastic',
  'Metal',
  'Paper',
  'Wood',
  'Glass',
  'Textile',
  'Chemical',
  'Other',
];

export const MATERIAL_ICONS = {
  Plastic: '♻️',
  Metal: '⚙️',
  Paper: '📦',
  Wood: '🪵',
  Glass: '🫙',
  Textile: '🧵',
  Chemical: '🧪',
  Other: '🔄',
};

const TOKEN_KEY = 'badil.token';
const USER_KEY = 'badil.user';

/** Reads the persisted JWT session from localStorage, or returns null if absent/corrupt. */
export function readSession() {
  try {
    const user = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    const token = localStorage.getItem(TOKEN_KEY);
    return token && user ? { token, user } : null;
  } catch {
    return null;
  }
}

/** Saves the authenticated user's JWT and profile payload to localStorage. */
export function saveSession(data) {
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(USER_KEY, JSON.stringify(data));
  return { token: data.token, user: data };
}

/** Clears authentication state from localStorage on sign-out. */
export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

/** Formats a numeric value in Egyptian Pounds (EGP). */
export function money(value) {
  return new Intl.NumberFormat('en-EG', {
    style: 'currency',
    currency: 'EGP',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

/** Formats an ISO timestamp into a short readable date (e.g. "23 Dec 2026"). */
export function dateLabel(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

/** Formats a material weight quantity with up to 2 decimals. */
export function formatQty(value) {
  return new Intl.NumberFormat('en-EG', { maximumFractionDigits: 2 }).format(Number(value || 0));
}

/** Maps a listing's material name to one of the supported visual categories. */
export function categoryOf(material) {
  const value = String(material || '').toLowerCase();
  if (value.includes('pet') || value.includes('plastic')) return 'Plastic';
  if (value.includes('aluminum') || value.includes('metal') || value.includes('steel')) return 'Metal';
  if (value.includes('cardboard') || value.includes('paper')) return 'Paper';

  return CATEGORIES.find((category) => category !== 'All' && value.includes(category.toLowerCase())) || 'Other';
}

/** Builds a full display name from firstName and lastName. */
export function fullName(user) {
  return `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Factory member';
}

/** Builds two-letter uppercase avatar initials from a user object. */
export function initials(user) {
  return `${user?.firstName?.[0] || 'B'}${user?.lastName?.[0] || 'D'}`.toUpperCase();
}
