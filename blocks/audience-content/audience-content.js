/**
 * Audience Content Block
 * Conditionally shows/hides content based on the selected audience.
 *
 * Block structure (from document):
 *   Row 1, Col 1: audience value ("hcp" or "patient")
 *   Remaining rows: content to conditionally show/hide
 *
 * Uses body.audience-hcp / body.audience-patient classes (set by audience.js)
 * to toggle visibility via CSS.
 */

export default async function decorate(block) {
  const rows = [...block.children];
  if (rows.length === 0) return;

  // First row, first column contains the audience target
  const audienceRow = rows[0];
  const audienceValue = audienceRow.textContent.trim().toLowerCase();

  // Remove the config row from display
  audienceRow.remove();

  // Set data attribute for CSS targeting
  block.dataset.audience = audienceValue;

  // Wrap remaining content rows in a semantic container
  const contentWrapper = document.createElement('div');
  contentWrapper.className = 'audience-content-inner';

  while (block.firstChild) {
    contentWrapper.appendChild(block.firstChild);
  }

  block.appendChild(contentWrapper);
}
