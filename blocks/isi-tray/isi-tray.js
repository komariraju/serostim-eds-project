/**
 * ISI Tray Block
 * Sticky Important Safety Information tray fixed to bottom of viewport.
 * - Collapsed: shows header + first ~3 lines + "See More" button
 * - Expanded: scrollable full ISI content (max-height: 50vh) + "See Less" button
 * - Auto-hides when inline ISI block scrolls into viewport via IntersectionObserver
 */

const ISI_FRAGMENT_PATH = '/isi.plain.html';

/**
 * Fetches the ISI content fragment.
 * @returns {Promise<string>} The ISI HTML content
 */
async function fetchISIContent() {
  try {
    const resp = await fetch(ISI_FRAGMENT_PATH);
    if (!resp.ok) throw new Error(`Failed to fetch ISI: ${resp.status}`);
    return resp.text();
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('ISI tray: could not load ISI content', err);
    return '';
  }
}

/**
 * Sets up the IntersectionObserver to watch for the inline ISI block.
 * When the inline ISI is visible, the tray auto-hides.
 * @param {HTMLElement} tray The tray element
 */
function observeInlineISI(tray) {
  const inlineISI = document.querySelector('.isi.block, [data-block-name="isi"]');
  if (!inlineISI) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          tray.classList.add('isi-tray--hidden');
          tray.setAttribute('aria-hidden', 'true');
        } else {
          tray.classList.remove('isi-tray--hidden');
          tray.removeAttribute('aria-hidden');
        }
      });
    },
    { threshold: 0.05 },
  );

  observer.observe(inlineISI);
}

export default async function decorate(block) {
  const contentId = 'isi-tray-content';
  const html = await fetchISIContent();

  // Build tray structure
  block.innerHTML = '';

  // Header bar
  const header = document.createElement('div');
  header.className = 'isi-tray-header';

  const title = document.createElement('span');
  title.className = 'isi-tray-title';
  title.textContent = 'Important Safety Information';

  const toggleBtn = document.createElement('button');
  toggleBtn.className = 'isi-tray-toggle';
  toggleBtn.setAttribute('aria-expanded', 'false');
  toggleBtn.setAttribute('aria-controls', contentId);
  toggleBtn.textContent = 'See More';
  toggleBtn.type = 'button';

  header.append(title, toggleBtn);

  // Content area
  const content = document.createElement('div');
  content.className = 'isi-tray-content';
  content.id = contentId;
  content.setAttribute('role', 'region');
  content.setAttribute('aria-label', 'Important Safety Information');
  content.innerHTML = html;

  block.append(header, content);

  // Toggle expand/collapse
  toggleBtn.addEventListener('click', () => {
    const isExpanded = block.classList.toggle('isi-tray--expanded');
    toggleBtn.setAttribute('aria-expanded', String(isExpanded));
    toggleBtn.textContent = isExpanded ? 'See Less' : 'See More';

    if (isExpanded) {
      content.focus();
    }
  });

  // Allow content area to receive focus for keyboard users
  content.setAttribute('tabindex', '-1');

  // Watch for inline ISI to auto-hide tray
  // Defer observation so the inline ISI block has time to render
  requestAnimationFrame(() => {
    observeInlineISI(block);
  });

  // Also re-check after all blocks loaded (inline ISI may load later)
  window.addEventListener('load', () => {
    observeInlineISI(block);
  });
}
