/**
 * Audience Gateway Block
 * Full-screen audience selector overlay shown on first visit.
 * Forces user to select HCP or Patient before accessing site content.
 * No close/dismiss option -- selection is required.
 */

import { setAudience } from '../../scripts/audience.js';

/**
 * Creates a focus trap within the given container.
 * @param {HTMLElement} container The element to trap focus within
 * @returns {{ destroy: Function }} Object with destroy method to clean up
 */
function createFocusTrap(container) {
  function getFocusable() {
    return container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
  }

  function handleKeydown(e) {
    if (e.key !== 'Tab') return;

    const focusable = getFocusable();
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  container.addEventListener('keydown', handleKeydown);

  // Focus the first focusable element
  requestAnimationFrame(() => {
    const focusable = getFocusable();
    if (focusable.length > 0) focusable[0].focus();
  });

  return {
    destroy() {
      container.removeEventListener('keydown', handleKeydown);
    },
  };
}

/**
 * Handles audience selection.
 * @param {string} audience 'hcp' or 'patient'
 * @param {HTMLElement} overlay The overlay element
 * @param {{ destroy: Function }} trap The focus trap instance
 */
function selectAudience(audience, overlay, trap) {
  setAudience(audience);
  trap.destroy();

  // Re-enable body scroll
  document.body.style.overflow = '';
  document.body.style.position = '';
  document.body.style.width = '';

  // Animate out
  overlay.classList.add('audience-gateway--closing');
  overlay.addEventListener('animationend', () => {
    overlay.remove();
  }, { once: true });

  // Fallback removal if animation doesn't fire
  setTimeout(() => {
    if (overlay.parentNode) overlay.remove();
  }, 500);
}

export default async function decorate(block) {
  // Build overlay
  block.innerHTML = '';

  const overlay = document.createElement('div');
  overlay.className = 'audience-gateway-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'audience-gateway-title');

  const card = document.createElement('div');
  card.className = 'audience-gateway-card';

  const title = document.createElement('h2');
  title.id = 'audience-gateway-title';
  title.className = 'audience-gateway-title';
  title.textContent = 'Welcome to Serostim.com';

  const subtitle = document.createElement('p');
  subtitle.className = 'audience-gateway-subtitle';
  subtitle.textContent = 'Please select which best describes you:';

  const btnContainer = document.createElement('div');
  btnContainer.className = 'audience-gateway-buttons';

  const hcpBtn = document.createElement('button');
  hcpBtn.className = 'audience-gateway-btn audience-gateway-btn--hcp';
  hcpBtn.type = 'button';
  hcpBtn.textContent = 'I am a Healthcare Professional';

  const patientBtn = document.createElement('button');
  patientBtn.className = 'audience-gateway-btn audience-gateway-btn--patient';
  patientBtn.type = 'button';
  patientBtn.textContent = 'I am a Patient';

  btnContainer.append(hcpBtn, patientBtn);
  card.append(title, subtitle, btnContainer);
  overlay.appendChild(card);
  block.appendChild(overlay);

  // Lock body scroll
  document.body.style.overflow = 'hidden';
  document.body.style.position = 'fixed';
  document.body.style.width = '100%';

  // Set up focus trap
  const trap = createFocusTrap(overlay);

  // Event handlers
  hcpBtn.addEventListener('click', () => selectAudience('hcp', overlay, trap));
  patientBtn.addEventListener('click', () => selectAudience('patient', overlay, trap));
}
