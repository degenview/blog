/**
 * Cursor spotlight for `.card` (styles in global.css): keeps `--mx` / `--my`, the pointer position inside the card
 * under it, up to date. One passive listener for the page, one write per frame, and nothing at all on touch devices.
 */
export function initSpotlight(): void {
  if (!matchMedia('(hover: hover)').matches) return;
  let frame = 0;
  let card: HTMLElement | null = null;
  let x = 0;
  let y = 0;
  document.addEventListener(
    'pointermove',
    (e) => {
      card = e.target instanceof Element ? e.target.closest<HTMLElement>('.card') : null;
      x = e.clientX;
      y = e.clientY;
      if (!card || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!card) return;
        const box = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${x - box.left}px`);
        card.style.setProperty('--my', `${y - box.top}px`);
      });
    },
    { passive: true },
  );
}
