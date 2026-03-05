/**
 * Back to Top Block
 * Floating button that appears after scrolling 300px,
 * smooth-scrolls to the top of the page on click.
 *
 * Offset bottom position accounts for ISI tray presence.
 */

const SCROLL_THRESHOLD = 300;

export default async function decorate(block) {
  // Create the button
  const btn = document.createElement('button');
  btn.className = 'back-to-top-btn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = '<span class="back-to-top-arrow" aria-hidden="true">&uarr;</span>';

  // Replace block content with the button
  block.textContent = '';
  block.appendChild(btn);

  // Scroll handler with throttling
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scrolled = window.scrollY || document.documentElement.scrollTop;
      if (scrolled > SCROLL_THRESHOLD) {
        btn.classList.add('back-to-top-btn--visible');
      } else {
        btn.classList.remove('back-to-top-btn--visible');
      }

      // Adjust bottom offset if ISI tray is visible
      const isiTray = document.querySelector('.isi-tray-wrapper');
      if (isiTray && !isiTray.querySelector('.isi-tray--hidden')) {
        const trayHeight = isiTray.getBoundingClientRect().height;
        btn.style.bottom = `${trayHeight + 20}px`;
      } else {
        btn.style.bottom = '';
      }

      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // Initial check
  onScroll();

  // Click handler
  btn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  });
}
