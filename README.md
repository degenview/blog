# DegenView blog

Source of the DegenView blog, built with [Astro](https://astro.build). It uses the design system of
[degenview.app](https://degenview.app) ([degenview/web](https://github.com/degenview/web)).

## Run it

```bash
npm ci
```

```bash
npm run dev
```

Open http://localhost:4321.

## Add a post

```bash
npm run new -- "My post title" "guides, pine script"
```

That creates `src/content/blog/my-post-title.md`. Edit it and save: it is listed, tagged and searchable.
You can also add the file by hand:

```markdown
---
title: "My post title"
description: "One sentence for the card and search results."
date: 2026-12-08
tags: ["guides", "pine script"]   # at least one
draft: false                      # true: visible in `npm run dev` only
---

Markdown here.
```

- The file name is the URL: `my-post-title.md` → `/posts/my-post-title/`.
- Images: put them in `src/assets/blog/` and link them relatively,
  `![What it shows](../../assets/blog/picture.webp)`.
- Tags need no setup; each gets its own page under `/tags/`.
- A missing or mistyped field fails the build with the file's name.

## Search

The home page searches titles, tags, descriptions and full text (`/` focuses the box). The index is
`/search.json`, generated at build time. Searches can be linked: `/?q=debugger`.

## Build

```bash
npm run build
```

The static site lands in `dist/`.

## Deploy

Every push to `main` builds the site and publishes it to GitHub Pages at
[blog.degenview.app](https://blog.degenview.app) (`.github/workflows/deploy.yml`). Posts with
`draft: true` are left out. The address is set in `site` in `astro.config.mjs`, in
`public/robots.txt` and in the repository's Pages settings.

## Design

`src/styles/global.css` is an unchanged copy of the marketing site's; blog-only styles live in
`src/styles/blog.css`. Copy `global.css` and `src/scripts/` over again to pick up design changes.
