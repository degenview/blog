import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

export interface Tag {
  /** Name as first written in a post. */
  name: string;
  slug: string;
  posts: Post[];
}

/** Published posts, newest first. Drafts show up in `npm run dev` only. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

/** `Pine Script` and `pine-script` are the same tag. */
export function tagSlug(name: string): string {
  return name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
}

/** Every tag with its posts, most used first. */
export function collectTags(posts: Post[]): Tag[] {
  const tags = new Map<string, Tag>();
  for (const post of posts) {
    for (const name of post.data.tags) {
      const slug = tagSlug(name);
      const tag = tags.get(slug) ?? { name, slug, posts: [] };
      if (!tag.posts.includes(post)) tag.posts.push(post);
      tags.set(slug, tag);
    }
  }
  return [...tags.values()].sort((a, b) => b.posts.length - a.posts.length || a.name.localeCompare(b.name));
}

/** Markdown reduced to its words, for the search index and the reading time. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^\s*(```.*|#{1,6}|>|[-*+]|\d+\.)/gm, ' ')
    .replace(/[*`|]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function readingMinutes(post: Post): number {
  return Math.max(1, Math.round(plainText(post.body ?? '').split(' ').length / 200));
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
}

/** Stable feature hue (1-6, see global.css) per tag, so a tag keeps its colour everywhere. */
export function tagHue(name: string): string {
  const sum = [...tagSlug(name)].reduce((n, c) => n + c.charCodeAt(0), 0);
  return `hue-${(sum % 6) + 1}`;
}
