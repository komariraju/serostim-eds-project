/**
 * Cards Block
 *
 * Each authored row becomes a card with image, title, description, and link.
 *
 * Variants:
 *   - default:  equal-size card grid (1 col mobile, 2 tablet, 3 desktop)
 *   - cards featured:  first card spans full width
 */
export default async function decorate(block) {
  const isFeatured = block.classList.contains('featured');
  const rows = [...block.children];

  // Create a card list wrapper
  const cardList = document.createElement('ul');
  cardList.classList.add('cards-list');

  rows.forEach((row, index) => {
    const card = document.createElement('li');
    card.classList.add('cards-card');

    if (isFeatured && index === 0) {
      card.classList.add('cards-card-featured');
    }

    const cols = [...row.children];

    cols.forEach((col) => {
      const picture = col.querySelector('picture');

      if (picture) {
        // Image column
        const imageWrapper = document.createElement('div');
        imageWrapper.classList.add('cards-card-image');
        imageWrapper.appendChild(picture);
        card.appendChild(imageWrapper);
      } else {
        // Text column
        const body = document.createElement('div');
        body.classList.add('cards-card-body');

        while (col.firstChild) {
          body.appendChild(col.firstChild);
        }

        // Style the first heading as the card title
        const title = body.querySelector('h1, h2, h3, h4, h5, h6');
        if (title) {
          title.classList.add('cards-card-title');
        }

        // Style links as card CTAs
        const links = body.querySelectorAll('a');
        links.forEach((link) => {
          link.classList.add('cards-card-link');
        });

        card.appendChild(body);
      }
    });

    cardList.appendChild(card);
  });

  // Replace block content
  block.textContent = '';
  block.appendChild(cardList);
}
