/**
 * Hero Block
 *
 * Variants:
 *   - default: full-width background image with gradient overlay, centered text, CTA
 *   - hero split: side-by-side image + text (50/50)
 *   - hero small: shorter height, smaller text
 */
export default async function decorate(block) {
  const isSplit = block.classList.contains('split');
  const isSmall = block.classList.contains('small');

  // Collect all child rows
  const rows = [...block.children];

  // Find the first picture element (used as background in default/small)
  const picture = block.querySelector('picture');

  if (isSplit) {
    decorateSplit(block, rows);
  } else {
    decorateDefault(block, rows, picture, isSmall);
  }
}

/**
 * Default and small hero: full-width background with overlay.
 */
function decorateDefault(block, rows, picture, isSmall) {
  // Create background container
  const bgContainer = document.createElement('div');
  bgContainer.classList.add('hero-background');

  if (picture) {
    // Clone picture into background container and remove from original location
    const bgPicture = picture.cloneNode(true);
    bgContainer.appendChild(bgPicture);
    picture.closest('div')?.remove() || picture.remove();
  }

  // Create overlay
  const overlay = document.createElement('div');
  overlay.classList.add('hero-overlay');

  // Create content wrapper
  const content = document.createElement('div');
  content.classList.add('hero-content');

  // Gather remaining content from rows
  rows.forEach((row) => {
    if (row.parentNode === block) {
      [...row.children].forEach((col) => {
        // Move inner content to the content wrapper
        while (col.firstChild) {
          content.appendChild(col.firstChild);
        }
      });
      row.remove();
    }
  });

  // Style headline
  const headline = content.querySelector('h1, h2, h3');
  if (headline) {
    headline.classList.add('hero-headline');
  }

  // Style subhead (first p that is not inside a link wrapper)
  const paragraphs = content.querySelectorAll('p');
  paragraphs.forEach((p, index) => {
    const hasOnlyLink = p.children.length === 1 && p.querySelector('a');
    if (!hasOnlyLink && index === 0) {
      p.classList.add('hero-subhead');
    }
  });

  // Convert links to CTA buttons
  const links = content.querySelectorAll('a');
  links.forEach((link, index) => {
    link.classList.add('hero-cta');
    if (index === 0) {
      link.classList.add('hero-cta-primary');
    } else {
      link.classList.add('hero-cta-secondary');
    }
  });

  if (isSmall) {
    block.classList.add('hero-small');
  }

  // Clear block and rebuild
  block.textContent = '';
  block.appendChild(bgContainer);
  block.appendChild(overlay);
  block.appendChild(content);
}

/**
 * Split hero: side-by-side image + text.
 */
function decorateSplit(block, rows) {
  const imageCol = document.createElement('div');
  imageCol.classList.add('hero-split-image');

  const textCol = document.createElement('div');
  textCol.classList.add('hero-split-text');

  rows.forEach((row) => {
    if (row.parentNode === block) {
      const cols = [...row.children];
      cols.forEach((col) => {
        const pic = col.querySelector('picture');
        if (pic) {
          imageCol.appendChild(col);
        } else {
          // Move text content
          while (col.firstChild) {
            textCol.appendChild(col.firstChild);
          }
        }
      });
      row.remove();
    }
  });

  // Style headline
  const headline = textCol.querySelector('h1, h2, h3');
  if (headline) {
    headline.classList.add('hero-headline');
  }

  // Style subhead
  const paragraphs = textCol.querySelectorAll('p');
  paragraphs.forEach((p, index) => {
    const hasOnlyLink = p.children.length === 1 && p.querySelector('a');
    if (!hasOnlyLink && index === 0) {
      p.classList.add('hero-subhead');
    }
  });

  // Convert links to CTA buttons
  const links = textCol.querySelectorAll('a');
  links.forEach((link, index) => {
    link.classList.add('hero-cta');
    if (index === 0) {
      link.classList.add('hero-cta-primary');
    } else {
      link.classList.add('hero-cta-secondary');
    }
  });

  // Clear and rebuild
  block.textContent = '';
  block.appendChild(imageCol);
  block.appendChild(textCol);
}
