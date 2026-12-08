#!/usr/bin/env node
// npm run new -- "Post title" "tag one, tag two"
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const [title, tags = 'news'] = process.argv.slice(2);
const slug = (title ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
if (!slug) {
  console.error('Usage: npm run new -- "Post title" "tag one, tag two"');
  process.exit(1);
}

const now = new Date();
const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const list = tags.split(',').map((t) => t.trim()).filter(Boolean);
const file = new URL(`../src/content/blog/${slug}.md`, import.meta.url);
const post = `---
title: ${JSON.stringify(title)}
description: "One sentence shown on the card and in search results."
date: ${date}
tags: ${JSON.stringify(list.length ? list : ['news'])}
draft: false
---

Write here.
`;

try {
  await writeFile(file, post, { flag: 'wx' }); // never overwrite an existing post
} catch (err) {
  if (err.code !== 'EEXIST') throw err;
  console.error(`Already exists: ${fileURLToPath(file)}`);
  process.exit(1);
}
console.log(`Created ${fileURLToPath(file)}`);
