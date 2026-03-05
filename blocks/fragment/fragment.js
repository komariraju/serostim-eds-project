/**
 * Fragment Block
 * Loads and renders content from a fragment path.
 *
 * Block structure:
 *   The block content should contain a link whose href points to the fragment path.
 *   The fragment is fetched as .plain.html, decorated, and its blocks are loaded.
 */

import {
  decorateMain,
  loadBlocks,
} from '../../scripts/aem.js';

/**
 * Extracts the fragment path from the block.
 * @param {HTMLElement} block The block element
 * @returns {string|null} The fragment path or null
 */
function getFragmentPath(block) {
  const link = block.querySelector('a[href]');
  if (link) return link.getAttribute('href');

  // Fallback: check for plain text path
  const text = block.textContent.trim();
  if (text.startsWith('/')) return text;

  return null;
}

/**
 * Fetches fragment HTML from the given path.
 * @param {string} path The fragment path (without .plain.html)
 * @returns {Promise<string|null>} The HTML string or null on error
 */
async function fetchFragment(path) {
  // Normalize path: ensure it ends with .plain.html
  const fragmentPath = path.endsWith('.plain.html') ? path : `${path}.plain.html`;

  try {
    const resp = await fetch(fragmentPath);
    if (!resp.ok) {
      // eslint-disable-next-line no-console
      console.error(`Fragment: failed to fetch ${fragmentPath} (${resp.status})`);
      return null;
    }
    return resp.text();
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(`Fragment: error fetching ${fragmentPath}`, err);
    return null;
  }
}

export default async function decorate(block) {
  const path = getFragmentPath(block);
  if (!path) {
    // eslint-disable-next-line no-console
    console.warn('Fragment block: no fragment path found');
    block.textContent = '';
    return;
  }

  const html = await fetchFragment(path);
  if (!html) {
    block.textContent = '';
    return;
  }

  // Create a temporary main element to hold and decorate the fragment
  const fragmentMain = document.createElement('main');
  fragmentMain.innerHTML = html;

  // Decorate the fragment content (sections, blocks, buttons, icons)
  decorateMain(fragmentMain);

  // Replace block content with decorated fragment
  block.textContent = '';
  while (fragmentMain.firstElementChild) {
    block.appendChild(fragmentMain.firstElementChild);
  }

  // Load any blocks within the fragment
  await loadBlocks(block);
}
