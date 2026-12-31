// Test helpers: read built HTML and pick parts out of it. Used by tests/*.test.mjs.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// readPage("") -> dist/index.html, readPage("posts/") -> dist/posts/index.html
// `dir` is dist (the real site) or dist-fixtures (built from tests/fixtures/posts).
export function readPage(path, dir = 'dist') {
  const file = path === '' || path.endsWith('/')
    ? join(dir, path, 'index.html')
    : join(dir, path);
  if (!existsSync(file)) throw new Error(`Missing build output: ${file}`);
  return readFileSync(file, 'utf8');
}

// The part of html from `start` up to the next `end`. Throws if either is missing.
export function between(html, start, end) {
  const from = html.indexOf(start);
  const to = html.indexOf(end, from);
  if (from === -1 || to === -1) throw new Error(`Not found: ${start} ... ${end}`);
  return html.slice(from, to);
}

// The visible text, with every run of spaces as one space.
export function textOf(html) {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

// Every link as "href text", e.g. "/posts/categories/ai/ AI 2".
export function linksIn(html) {
  return [...html.matchAll(/<a\b[^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, href, inner]) =>
    `${href} ${inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}`);
}
