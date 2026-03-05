/**
 * Columns Block
 *
 * Supports 2, 3, and 4 column layouts, auto-detected from the number of
 * children in each row.  Images and text are supported in any column.
 * Stacks to a single column on mobile (<768 px).
 */
export default async function decorate(block) {
  const rows = [...block.children];

  rows.forEach((row) => {
    row.classList.add('columns-row');
    const cols = [...row.children];
    const colCount = cols.length;

    // Attach a data attribute so CSS can size columns accordingly
    row.dataset.columns = colCount;

    cols.forEach((col) => {
      col.classList.add('columns-col');

      // Mark image-only vs text-only vs mixed columns for optional styling
      const hasPicture = col.querySelector('picture');
      const textContent = col.textContent.trim();

      if (hasPicture && !textContent) {
        col.classList.add('columns-col-image');
      } else if (hasPicture && textContent) {
        col.classList.add('columns-col-mixed');
      } else {
        col.classList.add('columns-col-text');
      }

      // Make images responsive
      const images = col.querySelectorAll('img');
      images.forEach((img) => {
        img.classList.add('columns-img');
      });
    });
  });
}
