/**
 * Endless decorative animations run only while their element is on screen: `.is-live` is set while it intersects the
 * viewport and the CSS keeps the animation paused without it. An animation that is off screen still costs a style
 * pass per frame (the `.beam` angle) or keeps a large layer moving (the hero rim), for nothing anyone can see.
 * Without JavaScript the elements simply show their still state.
 */
const LIVE = '.beam, .hero-shot-frame';

export function initLive(): void {
  const els = document.querySelectorAll(LIVE);
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-live'));
    return;
  }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting)));
  els.forEach((el) => io.observe(el));
}
