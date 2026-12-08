// Search index, built once and fetched by the home page only when someone starts to search.
import type { APIRoute } from 'astro';
import { getPosts, plainText } from '../lib/posts';

export const GET: APIRoute = async () =>
  Response.json(
    (await getPosts()).map((p) => ({
      id: p.id,
      title: p.data.title.toLowerCase(),
      tags: p.data.tags.join(' ').toLowerCase(),
      description: p.data.description.toLowerCase(),
      body: plainText(p.body ?? '').toLowerCase(),
    })),
  );
