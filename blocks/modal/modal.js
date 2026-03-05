/**
 * Modal Block
 * Generic modal dialog with a leaving-site variant.
 *
 * - Triggered programmatically via custom events
 * - Leaving-site variant: listens for 'show-leaving-modal' event
 * - Focus trap, ESC to close, backdrop click to close
 * - ARIA: role="dialog", aria-modal="true", aria-labelledby
 */

/**
 * Creates a focus trap within the modal.
 * @param {HTMLElement} modal The modal element
 * @returns {{ destroy: Function }}
 */
function createFocusTrap(modal) {
  function getFocusable() {
    return modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      modal.dispatchEvent(new CustomEvent('modal-close'));
      return;
    }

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

  modal.addEventListener('keydown', handleKeydown);

  return {
    destroy() {
      modal.removeEventListener('keydown', handleKeydown);
    },
  };
}

/**
 * Opens a modal with the provided content.
 * @param {object} options Modal options
 * @param {string} options.title Modal title
 * @param {string} options.body Modal body HTML or text
 * @param {Array<{text: string, action: Function, variant?: string}>} options.buttons Buttons
 * @returns {{ close: Function }} Modal control object
 */
function openModal({ title, body, buttons = [] }) {
  // Store reference to previously focused element
  const previouslyFocused = document.activeElement;

  // Create backdrop
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  // Create modal
  const dialog = document.createElement('div');
  dialog.className = 'modal-dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'modal-title');
  dialog.setAttribute('tabindex', '-1');

  // Close button
  const closeBtn = document.createElement('button');
  closeBtn.className = 'modal-close-btn';
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Close dialog');
  closeBtn.innerHTML = '&times;';

  // Title
  const titleEl = document.createElement('h2');
  titleEl.id = 'modal-title';
  titleEl.className = 'modal-title';
  titleEl.textContent = title;

  // Body
  const bodyEl = document.createElement('div');
  bodyEl.className = 'modal-body';
  if (typeof body === 'string') {
    bodyEl.innerHTML = body;
  } else {
    bodyEl.appendChild(body);
  }

  // Buttons
  const btnContainer = document.createElement('div');
  btnContainer.className = 'modal-buttons';

  buttons.forEach(({ text, action, variant }) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `modal-btn ${variant ? `modal-btn--${variant}` : ''}`.trim();
    btn.textContent = text;
    btn.addEventListener('click', () => {
      if (action) action();
    });
    btnContainer.appendChild(btn);
  });

  dialog.append(closeBtn, titleEl, bodyEl, btnContainer);
  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);

  // Focus trap
  const trap = createFocusTrap(dialog);

  // Close function
  function close() {
    trap.destroy();
    backdrop.classList.add('modal-backdrop--closing');
    backdrop.addEventListener('animationend', () => {
      backdrop.remove();
    }, { once: true });
    // Fallback removal
    setTimeout(() => {
      if (backdrop.parentNode) backdrop.remove();
    }, 400);
    // Restore focus
    if (previouslyFocused && previouslyFocused.focus) {
      previouslyFocused.focus();
    }
  }

  // Close on backdrop click
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  // Close on close button click
  closeBtn.addEventListener('click', close);

  // Close on custom event from focus trap (ESC key)
  dialog.addEventListener('modal-close', close);

  // Focus the dialog
  requestAnimationFrame(() => {
    dialog.focus();
  });

  return { close };
}

export default async function decorate(block) {
  // The modal block itself is invisible; it just registers the event listener
  block.style.display = 'none';

  // Listen for leaving-site modal events
  window.addEventListener('show-leaving-modal', (e) => {
    const { url } = e.detail || {};
    if (!url) return;

    const modal = openModal({
      title: 'You are now leaving Serostim.com',
      body: '<p>You are about to leave the Serostim.com website. The site you are being directed to is not owned or controlled by EMD Serono. EMD Serono is not responsible for the content or services of the linked site.</p>',
      buttons: [
        {
          text: 'Continue',
          variant: 'primary',
          action: () => {
            window.open(url, '_blank', 'noopener,noreferrer');
            modal.close();
          },
        },
        {
          text: 'Cancel',
          variant: 'secondary',
          action: () => {
            modal.close();
          },
        },
      ],
    });
  });
}
