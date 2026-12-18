import { useEffect } from 'react';

const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Scrolls to a section, stopping below the sticky bars (each section's CSS scroll margin). */
function scrollToSection(target, { immediate = false } = {}) {
  const lenis = window.__tempyLenis;

  if (!lenis) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: immediate || reducedMotion ? 'auto' : 'smooth', block: 'start' });
    return;
  }

  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  const distance = target.getBoundingClientRect().top - margin;

  // A page position, not the element: Lenis would add its own last known position, which can be
  // out of date when the page has only just moved.
  lenis.scrollTo(window.scrollY + distance, {
    immediate,
    // Longer trips take a little longer, between 0.6 and 1.5 seconds.
    duration: Math.min(0.6 + Math.abs(distance) / 9000, 1.5),
    easing: easeInOut,
  });
}

/**
 * Makes every "#section" link on the landing page glide to its section, and opens the page at the
 * right section when the address already has one (for example /#pricing).
 */
export function useSectionLinks(enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;

    const initial = document.getElementById(window.location.hash.slice(1));
    if (initial) scrollToSection(initial, { immediate: true });

    const handleClick = (event) => {
      // Leave "open in a new tab" clicks to the browser.
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const link = event.target.closest?.('.tempy-landing-root a[href^="#"]');
      const href = link?.getAttribute('href');
      const target = href && document.getElementById(href.slice(1));
      if (!target) return;

      event.preventDefault();
      if (window.location.hash !== href) {
        window.history.pushState(window.history.state, '', href);
      }

      // Keyboard users carry on from the section they moved to.
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });

      scrollToSection(target);
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [enabled]);
}
