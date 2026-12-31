// Tests for demos embedded in posts: an <iframe> in the Markdown that shows a file from src/content/posts/demos/.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { readPage } from './helpers.mjs';

const DEMOS = 'src/content/posts/demos';

// Reads the Markdown, not dist/, so drafts are checked too: a wrong path would only show as an empty window.
test('every demo a post points to exists', () => {
  for (const file of globSync('src/content/posts/**/*.md')) {
    const text = readFileSync(file, 'utf8');
    for (const [, name] of text.matchAll(/\/demos\/([\w./-]+)/g)) {
      assert.ok(existsSync(join(DEMOS, name)), `${file} points to /demos/${name}, but ${DEMOS}/${name} is missing`);
    }
    for (const [tag] of text.matchAll(/<iframe\b[^>]*>/g)) {
      assert.match(tag, /\btitle="[^"]+"/, `${file}: an iframe needs a title, screen readers read it out`);
    }
  }
});

test('demos are served unchanged at /demos/', () => {
  for (const file of globSync(`${DEMOS}/*.html`)) {
    assert.equal(readPage(`demos/${basename(file)}`), readFileSync(file, 'utf8'));
  }
});

test('the stylesheet has the demo window styles', () => {
  const href = readPage('').match(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/)[1];
  assert.match(readFileSync(join('dist', href), 'utf8'), /\.demo-frame\s*\{/);
});
