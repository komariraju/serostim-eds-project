/**
 * Callout Block
 *
 * Variants:
 *   - default: left-bordered box with content
 *   - callout info:    blue/info themed with info icon area
 *   - callout warning: amber/warning themed
 *   - callout cta:     teal/primary themed with prominent CTA button
 */
export default async function decorate(block) {
  const isInfo = block.classList.contains('info');
  const isWarning = block.classList.contains('warning');
  const isCta = block.classList.contains('cta');

  const rows = [...block.children];

  // Create the callout structure
  const callout = document.createElement('div');
  callout.classList.add('callout-container');

  // Add icon area for info and warning variants
  if (isInfo || isWarning) {
    const iconArea = document.createElement('div');
    iconArea.classList.add('callout-icon');
    iconArea.setAttribute('aria-hidden', 'true');

    const icon = document.createElement('span');
    icon.classList.add('callout-icon-symbol');

    if (isInfo) {
      icon.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
    } else {
      icon.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    }

    iconArea.appendChild(icon);
    callout.appendChild(iconArea);
  }

  // Content area
  const content = document.createElement('div');
  content.classList.add('callout-content');

  rows.forEach((row) => {
    [...row.children].forEach((col) => {
      while (col.firstChild) {
        content.appendChild(col.firstChild);
      }
    });
  });

  // Style headings
  const headings = content.querySelectorAll('h1, h2, h3, h4, h5, h6');
  headings.forEach((heading) => {
    heading.classList.add('callout-title');
  });

  // Style links as CTA buttons in the CTA variant
  if (isCta) {
    const links = content.querySelectorAll('a');
    links.forEach((link) => {
      link.classList.add('callout-cta-button');
    });
  }

  callout.appendChild(content);

  // Replace block content
  block.textContent = '';
  block.appendChild(callout);
}
