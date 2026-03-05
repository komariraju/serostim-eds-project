/**
 * Fallback footer content used when /footer.plain.html is unavailable.
 */
const FALLBACK_LINKS = [
  { text: 'Privacy Policy', href: '/privacy-policy' },
  { text: 'Terms of Use', href: '/terms-of-use' },
  { text: 'Contact Us', href: '/contact-us' },
];

const PRESCRIBING_INFO = {
  text: 'Prescribing Information',
  href: '/prescribing-information',
};

const COPYRIGHT = '\u00A9 2024 EMD Serono, Inc. All rights reserved.';

/**
 * Decorates links within a container, marking external links.
 * @param {HTMLElement} container The container with links to decorate
 */
function decorateLinks(container) {
  container.querySelectorAll('a').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href) return;
    try {
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      }
    } catch (e) {
      // invalid URL
    }
  });
}

/**
 * Builds the footer brand column.
 * @returns {HTMLElement}
 */
function buildBrand() {
  const col = document.createElement('div');
  col.className = 'footer-brand';

  const logoText = document.createElement('div');
  logoText.className = 'footer-logo-text';

  const brand = document.createElement('span');
  brand.className = 'footer-logo-brand';
  brand.textContent = 'EMD Serono';

  const product = document.createElement('span');
  product.className = 'footer-logo-product';
  product.textContent = 'SEROSTIM';

  logoText.append(brand, product);

  const tagline = document.createElement('p');
  tagline.className = 'footer-tagline';
  tagline.textContent = 'A business of Merck KGaA, Darmstadt, Germany';

  col.append(logoText, tagline);
  return col;
}

/**
 * Builds the legal links column.
 * @param {Array} links Array of { text, href } objects
 * @returns {HTMLElement}
 */
function buildLegalLinks(links) {
  const col = document.createElement('div');
  col.className = 'footer-legal';

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Legal links');

  const ul = document.createElement('ul');
  ul.className = 'footer-legal-list';

  links.forEach((link) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = link.href;
    a.textContent = link.text;
    a.className = 'footer-legal-link';
    li.append(a);
    ul.append(li);
  });

  nav.append(ul);
  col.append(nav);
  return col;
}

/**
 * Builds the prescribing information column.
 * @param {{ text: string, href: string }} info Prescribing information link data
 * @returns {HTMLElement}
 */
function buildPrescribingInfo(info) {
  const col = document.createElement('div');
  col.className = 'footer-prescribing';

  const a = document.createElement('a');
  a.href = info.href;
  a.textContent = info.text;
  a.className = 'footer-prescribing-link';

  col.append(a);
  return col;
}

/**
 * Builds the copyright row.
 * @param {string} text Copyright text
 * @returns {HTMLElement}
 */
function buildCopyright(text) {
  const row = document.createElement('div');
  row.className = 'footer-copyright';

  const p = document.createElement('p');
  p.textContent = text;
  row.append(p);
  return row;
}

/**
 * Attempts to extract footer structure from fetched HTML.
 * Returns a populated container or null if parsing fails.
 * @param {string} html Raw HTML from /footer.plain.html
 * @returns {HTMLElement|null}
 */
function parseFooterContent(html) {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const body = doc.querySelector('body');
    if (body && body.children.length > 0) {
      const container = document.createElement('div');
      container.className = 'footer-fetched';
      container.innerHTML = body.innerHTML;
      return container;
    }
  } catch (e) {
    // fall through
  }
  return null;
}

/**
 * Footer block entry point.
 * @param {HTMLElement} block The footer block element
 */
export default async function decorate(block) {
  block.textContent = '';

  // Attempt to fetch authored footer
  let fetchedContent = null;
  try {
    const resp = await fetch('/footer.plain.html');
    if (resp.ok) {
      const html = await resp.text();
      fetchedContent = parseFooterContent(html);
    }
  } catch (e) {
    // use fallback
  }

  const wrapper = document.createElement('div');
  wrapper.className = 'footer-inner';

  if (fetchedContent) {
    // Use authored content and decorate its links
    decorateLinks(fetchedContent);
    wrapper.append(fetchedContent);
  } else {
    // Build fallback footer
    const columns = document.createElement('div');
    columns.className = 'footer-columns';

    columns.append(
      buildBrand(),
      buildLegalLinks(FALLBACK_LINKS),
      buildPrescribingInfo(PRESCRIBING_INFO),
    );

    wrapper.append(columns);
  }

  // Always append copyright
  wrapper.append(buildCopyright(COPYRIGHT));

  block.append(wrapper);
  decorateLinks(block);
}
