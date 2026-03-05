/**
 * Audience management for Serostim.com
 * Manages HCP/Patient audience state via cookies and custom events.
 */

const AUDIENCE_COOKIE = 'serostim-audience';
const AUDIENCE_EVENT = 'audience-change';
const COOKIE_EXPIRY_DAYS = 30;
const VALID_AUDIENCES = ['hcp', 'patient'];

/**
 * Gets a cookie value by name.
 * @param {string} name Cookie name
 * @returns {string|null} Cookie value or null
 */
function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : null;
}

/**
 * Sets a cookie.
 * @param {string} name Cookie name
 * @param {string} value Cookie value
 * @param {number} days Expiry in days
 */
function setCookie(name, value, days) {
  const date = new Date();
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${date.toUTCString()};path=/;SameSite=Lax`;
}

/**
 * Gets the current audience selection.
 * @returns {string|null} 'hcp', 'patient', or null if not set
 */
export function getAudience() {
  return getCookie(AUDIENCE_COOKIE);
}

/**
 * Sets the audience and dispatches change event.
 * @param {string} audience 'hcp' or 'patient'
 */
export function setAudience(audience) {
  if (!VALID_AUDIENCES.includes(audience)) return;

  const previous = getAudience();
  setCookie(AUDIENCE_COOKIE, audience, COOKIE_EXPIRY_DAYS);

  // Update body class
  document.body.classList.remove(...VALID_AUDIENCES.map((a) => `audience-${a}`));
  document.body.classList.add(`audience-${audience}`);

  // Dispatch custom event
  window.dispatchEvent(new CustomEvent(AUDIENCE_EVENT, {
    detail: { audience, previous },
  }));
}

/**
 * Registers a listener for audience changes.
 * @param {Function} callback Called with { audience, previous }
 * @returns {Function} Unsubscribe function
 */
export function onAudienceChange(callback) {
  const handler = (e) => callback(e.detail);
  window.addEventListener(AUDIENCE_EVENT, handler);
  return () => window.removeEventListener(AUDIENCE_EVENT, handler);
}

/**
 * Initializes audience state on page load.
 * Applies body class if audience cookie exists.
 */
export function initAudience() {
  const audience = getAudience();
  if (audience && VALID_AUDIENCES.includes(audience)) {
    document.body.classList.add(`audience-${audience}`);
  }
}

/**
 * Checks whether the audience gateway should be shown.
 * @returns {boolean} True if no audience cookie is set
 */
export function shouldShowGateway() {
  return !getAudience();
}
