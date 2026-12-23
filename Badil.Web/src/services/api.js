/**
 * Centralized HTTP client for the Badil ASP.NET Core API.
 * Reads the base URL from VITE_API_BASE_URL (configured in .env or Vercel environment variables).
 */

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5269/api').replace(/\/$/, '');

/**
 * Sends a JSON request to the Badil API with automatic JWT Bearer token attachment.
 *
 * @param {string} path - API route relative to API_BASE (e.g. "/mvp/listings").
 * @param {object} [options] - Optional fetch settings: method, body, headers, token.
 * @returns {Promise<any>} Parsed JSON response body, or null for HTTP 204 No Content.
 */
export async function api(path, options = {}) {
  const token = Object.prototype.hasOwnProperty.call(options, 'token')
    ? options.token
    : localStorage.getItem('badil.token');

  const headers = { ...(options.headers || {}) };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new Error(`Cannot reach Badil API at ${API_BASE}. Make sure the ASP.NET Core API is running.`);
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const validationErrors = payload?.errors
      ? Object.values(payload.errors).flat().join(' ')
      : '';
    const message =
      payload?.message ||
      payload?.title ||
      validationErrors ||
      (typeof payload === 'string' ? payload : 'Request failed.');

    throw new Error(message);
  }

  return payload;
}
