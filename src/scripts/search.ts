/**
 * Full-text search over the posts listed on the page. Every word must match somewhere; a hit in the title counts for
 * more than one in the tags, the description or the body, and the best match is listed first. The query is kept in
 * `?q=`, so a search can be linked to. `/` focuses the box.
 */
interface Entry {
  id: string;
  title: string;
  tags: string;
  description: string;
  body: string;
}

const form = document.querySelector<HTMLFormElement>('[data-search]');
const input = form?.querySelector<HTMLInputElement>('input');
const list = document.querySelector<HTMLElement>('[data-post-list]');

if (form && input && list) {
  const cards = [...list.querySelectorAll<HTMLElement>('[data-post]')];
  const original = [...cards];
  const count = form.querySelector<HTMLElement>('[data-search-count]');
  const empty = document.querySelector<HTMLElement>('[data-search-empty]');
  let index: Promise<Entry[]> | undefined;

  const load = () =>
    (index ??= fetch('/search.json')
      .then((r) => {
        if (!r.ok) throw new Error(`search index: ${r.status}`);
        return r.json() as Promise<Entry[]>;
      })
      .catch((err) => {
        index = undefined; // try again on the next keystroke
        throw err;
      }));

  const score = (e: Entry, terms: string[]) => {
    let total = 0;
    for (const t of terms) {
      const s = (e.title.includes(t) ? 8 : 0) + (e.tags.includes(t) ? 4 : 0) + (e.description.includes(t) ? 2 : 0) + (e.body.includes(t) ? 1 : 0);
      if (!s) return 0;
      total += s;
    }
    return total;
  };

  const run = async () => {
    const q = input.value.trim();
    const url = new URL(location.href);
    if (q) url.searchParams.set('q', q);
    else url.searchParams.delete('q');
    history.replaceState(null, '', url);

    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    let scores: Map<string, number> | undefined;
    if (terms.length) {
      try {
        scores = new Map((await load()).map((e) => [e.id, score(e, terms)]));
      } catch {
        if (count) count.textContent = 'Search is unavailable right now';
        return;
      }
      if (q !== input.value.trim()) return; // a newer keystroke is on its way
    }

    const rank = (c: HTMLElement) => scores?.get(c.dataset.post!) ?? 0;
    const sorted = scores ? [...original].sort((a, b) => rank(b) - rank(a)) : original;
    let shown = 0;
    for (const card of sorted) {
      card.hidden = !!scores && rank(card) === 0;
      if (!card.hidden) shown++;
      card.classList.add('is-in');
      list.append(card);
    }
    list.toggleAttribute('data-searching', !!scores);
    empty?.classList.toggle('hidden', shown > 0);
    if (count) count.textContent = scores ? `${shown} ${shown === 1 ? 'article' : 'articles'} found` : '';
  };

  form.hidden = false;
  form.addEventListener('submit', (e) => e.preventDefault());
  input.addEventListener('focus', () => void load().catch(() => {}), { once: true });
  input.addEventListener('input', () => void run());
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && input.value) {
      input.value = '';
      void run();
    }
  });
  addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || document.activeElement === input) return;
    e.preventDefault();
    input.focus();
  });

  const initial = new URL(location.href).searchParams.get('q');
  if (initial) {
    input.value = initial;
    void run();
  }
}
