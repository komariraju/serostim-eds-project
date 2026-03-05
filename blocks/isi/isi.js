/**
 * ISI Block
 * Inline Important Safety Information block rendered within the page content.
 * Serves as the full ISI display and as the observation target for the ISI tray
 * (when this block scrolls into view, the sticky tray auto-hides).
 */

export default async function decorate(block) {
  // The block's data-block-name is set automatically by EDS decorateBlock().
  // The ISI tray's IntersectionObserver watches for [data-block-name="isi"].
  // We also add an explicit class for additional query flexibility.
  block.classList.add('isi-inline');

  // Wrap existing content in a semantic container for styling
  const wrapper = document.createElement('div');
  wrapper.className = 'isi-content';
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('aria-label', 'Important Safety Information');

  // Move all authored rows into the content wrapper
  while (block.firstChild) {
    wrapper.appendChild(block.firstChild);
  }

  block.appendChild(wrapper);
}
