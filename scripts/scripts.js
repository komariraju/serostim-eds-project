import {
  sampleRUM,
  buildBlock,
  loadHeader,
  loadFooter,
  decorateMain,
  loadBlock,
  loadBlocks,
  loadCSS,
  waitForLCP,
  getMetadata,
} from './aem.js';

import { initAudience, shouldShowGateway } from './audience.js';

const LCP_BLOCKS = ['hero'];

/**
 * Builds hero block and prepends to main in a new section.
 * @param {Element} main The container element
 */
function buildHeroBlock(main) {
  const h1 = main.querySelector('h1');
  const picture = main.querySelector('picture');
  // eslint-disable-next-line no-bitwise
  if (h1 && picture && (h1.compareDocumentPosition(picture) & Node.DOCUMENT_POSITION_PRECEDING)) {
    const section = document.createElement('div');
    section.append(buildBlock('hero', { elems: [picture, h1] }));
    main.prepend(section);
  }
}

/**
 * Builds the audience gateway block if no audience cookie is set.
 * @param {Element} main The container element
 */
function buildAudienceGateway(main) {
  if (shouldShowGateway()) {
    const section = document.createElement('div');
    section.append(buildBlock('audience-gateway', ''));
    main.prepend(section);
  }
}

/**
 * Builds the ISI tray block and appends it to main.
 * @param {Element} main The container element
 */
function buildISITray(main) {
  const section = document.createElement('div');
  section.append(buildBlock('isi-tray', ''));
  main.append(section);
}

/**
 * Decorates external links with a leaving-site modal trigger.
 * @param {Element} main The container element
 */
function decorateExternalLinks(main) {
  const defined = ['serostim.com', window.location.hostname];
  main.querySelectorAll('a[href]').forEach((a) => {
    try {
      const url = new URL(a.href, window.location.href);
      const isExternal = url.protocol.startsWith('http')
        && !defined.some((d) => url.hostname.endsWith(d));
      if (isExternal) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
        a.classList.add('external-link');
        a.addEventListener('click', (e) => {
          e.preventDefault();
          window.dispatchEvent(new CustomEvent('show-leaving-modal', {
            detail: { url: a.href },
          }));
        });
      }
    } catch (err) {
      // invalid URL
    }
  });
}

/**
 * Decorates the main element.
 * @param {Element} main The main element
 */
// eslint-disable-next-line import/prefer-default-export
export function decorateTemplateAndTheme() {
  const template = getMetadata('template');
  if (template) document.body.classList.add(`template-${template}`);
  const theme = getMetadata('theme');
  if (theme) document.body.classList.add(`theme-${theme}`);
}

/**
 * Loads everything needed to get to LCP.
 * @param {Document} doc The document
 */
async function loadEager(doc) {
  decorateTemplateAndTheme();
  initAudience();

  const main = doc.querySelector('main');
  if (main) {
    buildAudienceGateway(main);
    buildHeroBlock(main);
    decorateMain(main);
    document.body.classList.add('appear');
    await waitForLCP(LCP_BLOCKS);
  }
}

/**
 * Loads everything that doesn't need to be delayed.
 * @param {Document} doc The document
 */
async function loadLazy(doc) {
  const main = doc.querySelector('main');

  buildISITray(main);
  decorateMain(main);
  await loadBlocks(main);
  decorateExternalLinks(main);

  const { hash } = window.location;
  const element = hash ? doc.getElementById(hash.substring(1)) : false;
  if (hash && element) element.scrollIntoView();

  loadHeader(doc.querySelector('header'));
  loadFooter(doc.querySelector('footer'));

  loadCSS(`${window.hlx.codeBasePath}/styles/lazy-styles.css`);
  loadCSS(`${window.hlx.codeBasePath}/styles/fonts.css`);

  sampleRUM('lazy');
  sampleRUM.observe(main.querySelectorAll('div[data-block-name]'));
  sampleRUM.observe(main.querySelectorAll('picture > img'));
}

/**
 * Loads everything that happens a lot later.
 * @param {Document} doc The document
 */
function loadDelayed() {
  // eslint-disable-next-line import/no-cycle
  window.setTimeout(() => import('./delayed.js'), 3000);
  // load anything that can be postponed to the latest here
}

async function loadPage() {
  await loadEager(document);
  await loadLazy(document);
  loadDelayed();
}

loadPage();
