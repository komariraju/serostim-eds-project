import { getAudience, setAudience } from '../../scripts/audience.js';

const NAV_LINKS = [
  { text: 'About', href: '/about' },
  { text: 'HIV Wasting', href: '/hiv-wasting' },
  { text: 'How It Works', href: '/how-it-works' },
  { text: 'Getting Started', href: '/getting-started' },
  { text: 'Resources', href: '/resources' },
];

/**
 * Builds the brand logo element.
 * @returns {HTMLElement}
 */
function buildLogo() {
  const logo = document.createElement('a');
  logo.className = 'header-logo';
  logo.href = '/';
  logo.setAttribute('aria-label', 'Serostim home');

  const brandLine = document.createElement('span');
  brandLine.className = 'header-logo-brand';
  brandLine.textContent = 'EMD Serono';

  const productName = document.createElement('span');
  productName.className = 'header-logo-product';
  productName.textContent = 'SEROSTIM';

  const sub = document.createElement('span');
  sub.className = 'header-logo-sub';
  sub.textContent = '(somatropin) for injection';

  logo.append(brandLine, productName, sub);
  return logo;
}

/**
 * Builds the primary navigation list.
 * @param {Array} links Navigation link data
 * @returns {HTMLElement}
 */
function buildNav(links) {
  const nav = document.createElement('nav');
  nav.className = 'header-nav';
  nav.setAttribute('aria-label', 'Primary navigation');

  const ul = document.createElement('ul');
  ul.className = 'header-nav-list';
  ul.setAttribute('role', 'menubar');

  links.forEach((link) => {
    const li = document.createElement('li');
    li.setAttribute('role', 'none');

    const a = document.createElement('a');
    a.href = link.href;
    a.textContent = link.text;
    a.className = 'header-nav-link';
    a.setAttribute('role', 'menuitem');

    // Mark active link
    const current = window.location.pathname;
    if (current === link.href || current.startsWith(`${link.href}/`)) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }

    li.append(a);
    ul.append(li);
  });

  nav.append(ul);
  return nav;
}

/**
 * Builds the audience toggle pill (Patient | HCP).
 * @returns {HTMLElement}
 */
function buildAudienceToggle() {
  const toggle = document.createElement('div');
  toggle.className = 'header-audience-toggle';
  toggle.setAttribute('role', 'radiogroup');
  toggle.setAttribute('aria-label', 'Select audience');

  const audiences = [
    { value: 'patient', label: 'Patient' },
    { value: 'hcp', label: 'HCP' },
  ];

  const current = getAudience() || 'patient';

  audiences.forEach((aud) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'header-audience-btn';
    btn.textContent = aud.label;
    btn.dataset.audience = aud.value;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', current === aud.value ? 'true' : 'false');

    if (current === aud.value) {
      btn.classList.add('active');
    }

    btn.addEventListener('click', () => {
      setAudience(aud.value);
      toggle.querySelectorAll('.header-audience-btn').forEach((b) => {
        const isActive = b.dataset.audience === aud.value;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-checked', isActive ? 'true' : 'false');
      });
    });

    toggle.append(btn);
  });

  // Listen for external audience changes
  window.addEventListener('audience-change', (e) => {
    const { audience } = e.detail;
    toggle.querySelectorAll('.header-audience-btn').forEach((b) => {
      const isActive = b.dataset.audience === audience;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-checked', isActive ? 'true' : 'false');
    });
  });

  return toggle;
}

/**
 * Builds the hamburger button for mobile.
 * @returns {HTMLButtonElement}
 */
function buildHamburger() {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'header-hamburger';
  btn.setAttribute('aria-label', 'Open menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'header-mobile-menu');

  for (let i = 0; i < 3; i += 1) {
    const bar = document.createElement('span');
    bar.className = 'header-hamburger-bar';
    btn.append(bar);
  }

  return btn;
}

/**
 * Builds the mobile slide-in panel.
 * @param {Array} links Navigation link data
 * @returns {HTMLElement}
 */
function buildMobileMenu(links) {
  const panel = document.createElement('div');
  panel.className = 'header-mobile-menu';
  panel.id = 'header-mobile-menu';
  panel.setAttribute('aria-hidden', 'true');

  const inner = document.createElement('div');
  inner.className = 'header-mobile-menu-inner';

  // Close button
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'header-mobile-close';
  closeBtn.setAttribute('aria-label', 'Close menu');
  closeBtn.innerHTML = '<span aria-hidden="true">&times;</span>';

  // Navigation
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Mobile navigation');
  const ul = document.createElement('ul');
  ul.className = 'header-mobile-nav-list';

  links.forEach((link) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = link.href;
    a.textContent = link.text;
    a.className = 'header-mobile-nav-link';

    const current = window.location.pathname;
    if (current === link.href || current.startsWith(`${link.href}/`)) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    }

    li.append(a);
    ul.append(li);
  });

  nav.append(ul);

  // Audience toggle for mobile
  const mobileToggle = buildAudienceToggle();
  mobileToggle.classList.add('header-audience-toggle-mobile');

  inner.append(closeBtn, nav, mobileToggle);
  panel.append(inner);
  return panel;
}

/**
 * Builds the overlay backdrop for mobile menu.
 * @returns {HTMLElement}
 */
function buildOverlay() {
  const overlay = document.createElement('div');
  overlay.className = 'header-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  return overlay;
}

/**
 * Wires up hamburger, close, and overlay interactions.
 * @param {HTMLElement} hamburger Hamburger button
 * @param {HTMLElement} mobileMenu Mobile menu panel
 * @param {HTMLElement} overlay Overlay element
 */
function setupMobileToggle(hamburger, mobileMenu, overlay) {
  const open = () => {
    mobileMenu.classList.add('open');
    overlay.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Focus first nav link
    const firstLink = mobileMenu.querySelector('.header-mobile-nav-link');
    if (firstLink) firstLink.focus();
  };

  const close = () => {
    mobileMenu.classList.remove('open');
    overlay.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    hamburger.focus();
  };

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('open');
    if (isOpen) close();
    else open();
  });

  const closeBtn = mobileMenu.querySelector('.header-mobile-close');
  if (closeBtn) closeBtn.addEventListener('click', close);

  overlay.addEventListener('click', close);

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      close();
    }
  });

  // Close mobile menu on nav link click
  mobileMenu.querySelectorAll('.header-mobile-nav-link').forEach((link) => {
    link.addEventListener('click', close);
  });
}

/**
 * Sets up sticky header behavior.
 */
function setupStickyHeader() {
  const header = document.querySelector('header');
  if (!header) return;

  let lastScroll = 0;
  const threshold = 5;

  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;

    if (currentScroll <= 0) {
      header.classList.remove('header-hidden');
      header.classList.remove('header-scrolled');
      return;
    }

    header.classList.add('header-scrolled');

    if (Math.abs(currentScroll - lastScroll) < threshold) return;

    if (currentScroll > lastScroll && currentScroll > 80) {
      header.classList.add('header-hidden');
    } else {
      header.classList.remove('header-hidden');
    }

    lastScroll = currentScroll;
  }, { passive: true });
}

/**
 * Attempts to parse nav links from fetched HTML content.
 * @param {string} html Raw HTML string from nav.plain.html
 * @returns {Array|null} Array of { text, href } objects, or null if parsing fails
 */
function parseNavContent(html) {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const anchors = doc.querySelectorAll('a');
    if (anchors.length > 0) {
      const links = [];
      anchors.forEach((a) => {
        const text = a.textContent.trim();
        const href = a.getAttribute('href');
        if (text && href) links.push({ text, href });
      });
      if (links.length > 0) return links;
    }
  } catch (e) {
    // parsing failed, fall through
  }
  return null;
}

/**
 * Header block entry point.
 * @param {HTMLElement} block The header block element
 */
export default async function decorate(block) {
  block.textContent = '';

  // Attempt to fetch nav content from authoring
  let navLinks = NAV_LINKS;
  try {
    const resp = await fetch('/nav.plain.html');
    if (resp.ok) {
      const html = await resp.text();
      const parsed = parseNavContent(html);
      if (parsed) navLinks = parsed;
    }
  } catch (e) {
    // use fallback links
  }

  const wrapper = document.createElement('div');
  wrapper.className = 'header-inner';

  // Logo
  const logo = buildLogo();

  // Desktop navigation
  const nav = buildNav(navLinks);

  // Desktop audience toggle
  const audienceToggle = buildAudienceToggle();

  // Hamburger
  const hamburger = buildHamburger();

  // Mobile menu
  const mobileMenu = buildMobileMenu(navLinks);

  // Overlay
  const overlay = buildOverlay();

  wrapper.append(logo, nav, audienceToggle, hamburger);
  block.append(wrapper, mobileMenu, overlay);

  // Wire up interactions
  setupMobileToggle(hamburger, mobileMenu, overlay);
  setupStickyHeader();
}
