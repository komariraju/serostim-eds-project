/**
 * Converts a URL path segment to a human-readable label.
 * @param {string} segment URL path segment (e.g., "how-it-works")
 * @returns {string} Formatted label (e.g., "How It Works")
 */
function segmentToLabel(segment) {
  return segment
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Builds a breadcrumb trail from the current URL path.
 * @returns {Array<{ text: string, href: string, current: boolean }>}
 */
function buildTrail() {
  const { pathname } = window.location;
  const segments = pathname.split('/').filter(Boolean);
  const trail = [{ text: 'Home', href: '/', current: false }];

  let path = '';
  segments.forEach((segment, index) => {
    path += `/${segment}`;
    trail.push({
      text: segmentToLabel(segment),
      href: path,
      current: index === segments.length - 1,
    });
  });

  return trail;
}

/**
 * Breadcrumb block entry point.
 * @param {HTMLElement} block The breadcrumb block element
 */
export default async function decorate(block) {
  block.textContent = '';

  const trail = buildTrail();

  // Don't render breadcrumb on homepage
  if (trail.length <= 1) return;

  const nav = document.createElement('nav');
  nav.className = 'breadcrumb-nav';
  nav.setAttribute('aria-label', 'Breadcrumb');

  const ol = document.createElement('ol');
  ol.className = 'breadcrumb-list';

  trail.forEach((item, index) => {
    const li = document.createElement('li');
    li.className = 'breadcrumb-item';

    if (item.current) {
      const span = document.createElement('span');
      span.className = 'breadcrumb-current';
      span.textContent = item.text;
      span.setAttribute('aria-current', 'page');
      li.append(span);
    } else {
      const a = document.createElement('a');
      a.href = item.href;
      a.className = 'breadcrumb-link';
      a.textContent = item.text;
      li.append(a);
    }

    // Add chevron separator between items (not after the last)
    if (index < trail.length - 1) {
      const separator = document.createElement('span');
      separator.className = 'breadcrumb-separator';
      separator.setAttribute('aria-hidden', 'true');
      separator.innerHTML = '&#8250;'; // right single angle quotation mark (chevron)
      li.append(separator);
    }

    ol.append(li);
  });

  nav.append(ol);
  block.append(nav);
}
