/**
 * Accordion Block
 *
 * Each authored row: first column = header, second column = content panel.
 * Only one panel can be open at a time (default behaviour).
 * Full keyboard support (Enter / Space) and ARIA attributes.
 */
export default async function decorate(block) {
  const rows = [...block.children];
  const accordionId = `accordion-${Math.random().toString(36).substring(2, 9)}`;

  const wrapper = document.createElement('div');
  wrapper.classList.add('accordion-wrapper');
  wrapper.setAttribute('role', 'presentation');

  rows.forEach((row, index) => {
    const cols = [...row.children];
    if (cols.length < 2) return;

    const headerContent = cols[0];
    const panelContent = cols[1];

    const itemId = `${accordionId}-item-${index}`;
    const headerId = `${itemId}-header`;
    const panelId = `${itemId}-panel`;

    // --- Accordion item ---
    const item = document.createElement('div');
    item.classList.add('accordion-item');

    // --- Header / trigger ---
    const header = document.createElement('button');
    header.classList.add('accordion-header');
    header.setAttribute('type', 'button');
    header.setAttribute('id', headerId);
    header.setAttribute('aria-expanded', 'false');
    header.setAttribute('aria-controls', panelId);

    // Header label
    const label = document.createElement('span');
    label.classList.add('accordion-header-label');
    label.innerHTML = headerContent.innerHTML;

    // Chevron icon
    const chevron = document.createElement('span');
    chevron.classList.add('accordion-chevron');
    chevron.setAttribute('aria-hidden', 'true');

    header.appendChild(label);
    header.appendChild(chevron);

    // --- Panel ---
    const panel = document.createElement('div');
    panel.classList.add('accordion-panel');
    panel.setAttribute('id', panelId);
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', headerId);
    panel.hidden = true;

    const panelInner = document.createElement('div');
    panelInner.classList.add('accordion-panel-inner');
    panelInner.innerHTML = panelContent.innerHTML;
    panel.appendChild(panelInner);

    // --- Click handler ---
    header.addEventListener('click', () => {
      togglePanel(wrapper, item, header, panel);
    });

    // --- Keyboard handler ---
    header.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        togglePanel(wrapper, item, header, panel);
      }
    });

    item.appendChild(header);
    item.appendChild(panel);
    wrapper.appendChild(item);
  });

  // Replace block content
  block.textContent = '';
  block.appendChild(wrapper);
}

/**
 * Toggle a panel open/closed.  Closes all other panels first (single-open mode).
 */
function togglePanel(wrapper, item, header, panel) {
  const isExpanded = header.getAttribute('aria-expanded') === 'true';

  // Close all panels
  wrapper.querySelectorAll('.accordion-item').forEach((otherItem) => {
    const otherHeader = otherItem.querySelector('.accordion-header');
    const otherPanel = otherItem.querySelector('.accordion-panel');

    otherHeader.setAttribute('aria-expanded', 'false');
    otherPanel.hidden = true;
    otherItem.classList.remove('accordion-item-active');
  });

  // If the clicked panel was closed, open it
  if (!isExpanded) {
    header.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    item.classList.add('accordion-item-active');
  }
}
